const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { ROLES, validateUser, normalizeEmail } = require('../domain/rules');
const { only, requireAuth } = require('../middleware/auth');
const { HttpError, asyncRoute, publicUser } = require('../utils/http');
const router = express.Router();
router.use(requireAuth, only(ROLES.ADMIN));
router.get('/', asyncRoute(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  if (req.query.role && !Object.values(ROLES).includes(req.query.role)) throw new HttpError(400, 'Rol inválido.');
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ users: users.map(publicUser) });
}));
router.post('/', asyncRoute(async (req, res) => {
  const errors = validateUser(req.body || {});
  if (errors.length) throw new HttpError(400, 'Datos de usuario inválidos.', errors);
  if (!Object.values(ROLES).includes(req.body.role)) throw new HttpError(400, 'Rol inválido.');
  const email = normalizeEmail(req.body.email);
  if (await User.exists({ email })) throw new HttpError(409, 'El correo ya está registrado.');
  const user = await User.create({ name: req.body.name.trim(), email, role: req.body.role, passwordHash: await bcrypt.hash(req.body.password, 12) });
  res.status(201).json({ user: publicUser(user) });
}));
module.exports = router;
