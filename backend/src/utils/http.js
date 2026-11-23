const mongoose = require('mongoose');
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    if (details) this.details = details;
  }
}
const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const assertId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Identificador inválido.');
};
const nonEmpty = (value) => typeof value === 'string' && Boolean(value.trim());
const publicUser = (user) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role });
module.exports = { HttpError, asyncRoute, assertId, nonEmpty, publicUser };
