const crypto = require('node:crypto');
const { HttpError, asyncRoute } = require('../utils/http');
const User = require('../models/User');

const ensureCsrf = (req, _res, next) => {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString('hex');
  next();
};
const requireCsrf = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const supplied = req.get('x-csrf-token');
  const expected = req.session?.csrf;
  if (!supplied || !expected || supplied.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return next(new HttpError(403, 'Token de seguridad inválido. Actualiza la página.'));
  }
  return next();
};
const requireAuth = asyncRoute(async (req, _res, next) => {
  if (!req.session?.userId) throw new HttpError(401, 'Inicia sesión para continuar.');
  const user = await User.findById(req.session.userId);
  if (!user || !user.active) {
    req.session.userId = null;
    throw new HttpError(401, 'Sesión inválida. Inicia sesión nuevamente.');
  }
  req.user = user;
  next();
});
const only = (...roles) => (req, _res, next) => roles.includes(req.user?.role)
  ? next() : next(new HttpError(403, 'No tienes permisos para realizar esta acción.'));
module.exports = { ensureCsrf, requireCsrf, requireAuth, only };
