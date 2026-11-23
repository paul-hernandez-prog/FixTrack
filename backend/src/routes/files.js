const express = require('express');
const path = require('node:path');
const Report = require('../models/Report');
const { requireAuth } = require('../middleware/auth');
const { canSeeReport } = require('../domain/rules');
const { config } = require('../config/env');
const { HttpError, asyncRoute } = require('../utils/http');
const router = express.Router();
router.use(requireAuth);
router.get('/:name', asyncRoute(async (req, res) => {
  const name = req.params.name;
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name)) throw new HttpError(400, 'Nombre de archivo inválido.');
  const report = await Report.findOne({ $or: [{ 'photos.name': name }, { 'solution.photos.name': name }] });
  if (!report || !canSeeReport(req.user, report)) throw new HttpError(404, 'Archivo no disponible.');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(path.join(config.uploadsDir, name));
}));
module.exports = router;
