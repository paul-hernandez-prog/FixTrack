const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { validateUser, normalizeEmail, ROLES } = require('../domain/rules');
const User = require('../models/User');
const { HttpError, asyncRoute, publicUser } = require('../utils/http');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Demasiados intentos. Vuelve a intentar en 15 minutos.' } });

router.get('/me', asyncRoute(async (req, res) => {
  const user = req.session?.userId ? await User.findById(req.session.userId) : null;
  res.json({ user: user?.active ? publicUser(user) : null, csrfToken: req.session.csrf });
}));
router.post('/register', limiter, asyncRoute(async (req, res) => {
  const errors = validateUser(req.body || {});
  if (errors.length) throw new HttpError(400, 'Revisa los datos del registro.', errors);
  const email = normalizeEmail(req.body.email);
  if (await User.exists({ email })) throw new HttpError(409, 'Ya existe una cuenta con ese correo.');
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({ name: req.body.name.trim(), email, passwordHash, role: ROLES.REQUESTER });
  res.status(201).json({ message: 'Cuenta creada. Inicia sesión.', user: publicUser(user) });
}));
router.post('/login', limiter, asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== 'string') throw new HttpError(400, 'Ingresa correo y contraseña.');
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Credenciales incorrectas.');
  }
  await new Promise((resolve, reject) => req.session.regenerate(err => err ? reject(err) : resolve()));
  req.session.userId = String(user._id);
  req.session.csrf = require('node:crypto').randomBytes(32).toString('hex');
  await new Promise((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()));
  res.json({ user: publicUser(user), csrfToken: req.session.csrf });
}));
router.post('/logout', requireAuth, asyncRoute(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy(err => err ? reject(err) : resolve()));
  res.clearCookie('fixtrack.sid', { path: '/' });
  res.json({ message: 'Sesión cerrada.' });
}));
module.exports = router;
