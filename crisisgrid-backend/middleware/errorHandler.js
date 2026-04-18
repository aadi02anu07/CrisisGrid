const { error } = require("../utils/apiResponse");

/**
 * 404 — No route matched
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global error handler — catches anything passed to next(err)
 */
const globalErrorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl} →`, err.message);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return error(res, "Validation error", 400, messages);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return error(res, "Duplicate field value", 409);
  }

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    return error(res, "Invalid resource ID", 400);
  }

  // JSON parse error
  if (err.type === "entity.parse.failed") {
    return error(res, "Invalid JSON in request body", 400);
  }

  return error(res, err.message || "Internal server error", err.statusCode || 500);
};

module.exports = { notFoundHandler, globalErrorHandler };
