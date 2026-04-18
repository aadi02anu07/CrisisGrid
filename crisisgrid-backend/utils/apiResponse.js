/**
 * Unified API response helpers.
 * Every response out of the system follows the same envelope:
 * { success, data?, message?, meta? }
 */

const send = (res, statusCode, payload) => {
  res.status(statusCode).json(payload);
};

const success = (res, data, statusCode = 200, meta = null) => {
  const payload = { success: true, data };
  if (meta) payload.meta = meta;
  send(res, statusCode, payload);
};

const created = (res, data) => success(res, data, 201);

const error = (res, message, statusCode = 500, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  send(res, statusCode, payload);
};

const notFound = (res, message = "Resource not found") =>
  error(res, message, 404);

const badRequest = (res, message = "Bad request", errors = null) =>
  error(res, message, 400, errors);

module.exports = { success, created, error, notFound, badRequest };
