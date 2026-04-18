const Incident = require("../models/Incident");
const { success, created, error, notFound, badRequest } = require("../utils/apiResponse");
const { validateCreateIncident, validateUpdateIncident } = require("../utils/validators");

// Injected via routes so the controller stays framework-agnostic
let io = null;
const setIO = (socketIO) => { io = socketIO; };

// ─────────────────────────────────────────────
// GET /api/incidents
// Supports: ?type= ?severity= ?status= ?limit= ?page=
// ─────────────────────────────────────────────
const getAllIncidents = async (req, res) => {
  try {
    const { type, severity, status, limit = 100, page = 1 } = req.query;

    const filter = {};
    if (type)     filter.type = type;
    if (severity) filter.severity = severity;
    if (status)   filter.status = status;

    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10)));
    const skip     = (pageNum - 1) * limitNum;

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Incident.countDocuments(filter),
    ]);

    return success(res, incidents, 200, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error("[getAllIncidents]", err.message);
    return error(res, "Failed to fetch incidents");
  }
};

// ─────────────────────────────────────────────
// GET /api/incidents/:id
// ─────────────────────────────────────────────
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id).lean();
    if (!incident) return notFound(res, "Incident not found");
    return success(res, incident);
  } catch (err) {
    if (err.name === "CastError") return notFound(res, "Invalid incident ID");
    console.error("[getIncidentById]", err.message);
    return error(res, "Failed to fetch incident");
  }
};

// ─────────────────────────────────────────────
// POST /api/incidents
// ─────────────────────────────────────────────
const createIncident = async (req, res) => {
  const validationErrors = validateCreateIncident(req.body);
  if (validationErrors.length > 0) {
    return badRequest(res, "Validation failed", validationErrors);
  }

  try {
    const { type, description, severity, location, image, reportedBy } = req.body;

    const incident = await Incident.create({
      type,
      description: description.trim(),
      severity,
      location: {
        type: "Point",
        coordinates: [Number(location.lng), Number(location.lat)],
        lat: Number(location.lat),
        lng: Number(location.lng),
      },
      image: image || null,
      reportedBy: reportedBy || "anonymous",
    });

    // Real-time broadcast — non-blocking
    if (io) {
      io.emit("newIncident", { success: true, data: incident });
    }

    return created(res, incident);
  } catch (err) {
    console.error("[createIncident]", err.message);
    return error(res, "Failed to create incident");
  }
};

// ─────────────────────────────────────────────
// PATCH /api/incidents/:id
// ─────────────────────────────────────────────
const updateIncident = async (req, res) => {
  const validationErrors = validateUpdateIncident(req.body);
  if (validationErrors.length > 0) {
    return badRequest(res, "Validation failed", validationErrors);
  }

  try {
    const allowedFields = ["status", "severity", "description", "image"];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!incident) return notFound(res, "Incident not found");

    // Real-time broadcast
    if (io) {
      io.emit("updateIncident", { success: true, data: incident });
    }

    return success(res, incident);
  } catch (err) {
    if (err.name === "CastError") return notFound(res, "Invalid incident ID");
    console.error("[updateIncident]", err.message);
    return error(res, "Failed to update incident");
  }
};

// ─────────────────────────────────────────────
// GET /api/incidents/nearby?lat=&lng=&radius=km
// Bonus: geospatial proximity query
// ─────────────────────────────────────────────
const getNearbyIncidents = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;

    if (!lat || !lng) {
      return badRequest(res, "Query params 'lat' and 'lng' are required");
    }

    const radiusInMeters = parseFloat(radius) * 1000;

    const incidents = await Incident.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radiusInMeters,
        },
      },
      status: "active",
    }).lean();

    return success(res, incidents, 200, {
      total: incidents.length,
      radiusKm: parseFloat(radius),
    });
  } catch (err) {
    console.error("[getNearbyIncidents]", err.message);
    return error(res, "Failed to fetch nearby incidents");
  }
};

module.exports = {
  getAllIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  getNearbyIncidents,
  setIO,
};
