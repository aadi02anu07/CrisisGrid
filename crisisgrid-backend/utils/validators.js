const VALID_TYPES = ["accident", "fire", "medical", "flood", "other"];
const VALID_SEVERITIES = ["low", "medium", "high", "critical"];
const VALID_STATUSES = ["active", "resolved"];

/**
 * Validates the body for POST /api/incidents
 * Returns an array of error strings (empty = valid).
 */
const validateCreateIncident = (body) => {
  const errors = [];
  const { type, description, severity, location } = body;

  if (!type || !VALID_TYPES.includes(type)) {
    errors.push(`'type' must be one of: ${VALID_TYPES.join(", ")}`);
  }

  if (!description || typeof description !== "string" || description.trim().length < 5) {
    errors.push("'description' must be a string with at least 5 characters");
  }

  if (description && description.length > 1000) {
    errors.push("'description' cannot exceed 1000 characters");
  }

  if (!severity || !VALID_SEVERITIES.includes(severity)) {
    errors.push(`'severity' must be one of: ${VALID_SEVERITIES.join(", ")}`);
  }

  if (!location || typeof location !== "object") {
    errors.push("'location' must be an object with 'lat' and 'lng'");
  } else {
    const { lat, lng } = location;
    if (lat == null || isNaN(Number(lat)) || Number(lat) < -90 || Number(lat) > 90) {
      errors.push("'location.lat' must be a number between -90 and 90");
    }
    if (lng == null || isNaN(Number(lng)) || Number(lng) < -180 || Number(lng) > 180) {
      errors.push("'location.lng' must be a number between -180 and 180");
    }
  }

  return errors;
};

/**
 * Validates the body for PATCH /api/incidents/:id
 */
const validateUpdateIncident = (body) => {
  const errors = [];
  const { status, severity, description, image } = body;

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`'status' must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  if (severity !== undefined && !VALID_SEVERITIES.includes(severity)) {
    errors.push(`'severity' must be one of: ${VALID_SEVERITIES.join(", ")}`);
  }

  if (description !== undefined) {
    if (typeof description !== "string" || description.trim().length < 5) {
      errors.push("'description' must have at least 5 characters");
    }
    if (description.length > 1000) {
      errors.push("'description' cannot exceed 1000 characters");
    }
  }

  if (image !== undefined && image !== null) {
    try {
      new URL(image);
    } catch {
      errors.push("'image' must be a valid URL");
    }
  }

  if (Object.keys(body).length === 0) {
    errors.push("Request body cannot be empty");
  }

  return errors;
};

module.exports = { validateCreateIncident, validateUpdateIncident };
