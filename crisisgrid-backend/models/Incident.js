const mongoose = require("mongoose");

const INCIDENT_TYPES = ["accident", "fire", "medical", "flood", "other"];
const SEVERITY_LEVELS = ["low", "medium", "high", "critical"];
const STATUS_OPTIONS = ["active", "resolved"];

const incidentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: INCIDENT_TYPES,
      required: [true, "Incident type is required"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    severity: {
      type: String,
      enum: SEVERITY_LEVELS,
      required: [true, "Severity level is required"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat] — GeoJSON standard
        required: [true, "Location coordinates are required"],
        validate: {
          validator: ([lng, lat]) =>
            lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
          message: "Invalid coordinates",
        },
      },
      // Convenience fields for REST consumers who think in lat/lng
      lat: { type: Number },
      lng: { type: Number },
    },
    status: {
      type: String,
      enum: STATUS_OPTIONS,
      default: "active",
    },
    image: {
      type: String,
      default: null,
      match: [/^https?:\/\/.+/, "Image must be a valid URL"],
    },
    reportedBy: {
      type: String,
      default: "anonymous",
      trim: true,
    },
  },
  {
    timestamps: true, // createdAt + updatedAt auto-managed
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ─────────────────────────────────────────────
// 2dsphere enables $near, $geoWithin, $geoIntersects queries
incidentSchema.index({ location: "2dsphere" });
incidentSchema.index({ status: 1, severity: 1 }); // common filter combo
incidentSchema.index({ createdAt: -1 });           // latest-first fetches

// ── Pre-save: sync lat/lng ↔ GeoJSON coordinates ────────
incidentSchema.pre("save", function (next) {
  if (this.location?.lat != null && this.location?.lng != null) {
    this.location.coordinates = [this.location.lng, this.location.lat];
  } else if (this.location?.coordinates?.length === 2) {
    this.location.lng = this.location.coordinates[0];
    this.location.lat = this.location.coordinates[1];
  }
  next();
});

module.exports = mongoose.model("Incident", incidentSchema);
