const express = require('express');
const multer = require('multer');
const Report = require('../models/Report');
const User = require('../models/User');
const { ROLES, STATUS, STATUS_VALUES, PRIORITIES, validateReport, canAssign, canStart, canResolve, canClose, scopedFilter } = require('../domain/rules');
const { HttpError, asyncRoute, assertId } = require('../utils/http');
const { requireAuth, only } = require('../middleware/auth');
const { persistImages, deleteImages, LIMIT } = require('../services/files');
const { loadReport, changeStatus } = require('../services/reports');
const { notify } = require('../services/notify');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: LIMIT, files: 3, fields: 12 } });
const fillPeople = (query) => query.populate('author', 'name email role').populate('assignedTo', 'name email role');
router.use(requireAuth);

router.get('/stats', asyncRoute(async (req, res) => {
  const filter = scopedFilter(req.user);
  const stats = await Report.aggregate([
    { $match: filter },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  const counts = Object.fromEntries(STATUS_VALUES.map(status => [status, 0]));
  for (const value of stats) counts[value._id] = value.count;
  const total = Object.values(counts).reduce((acc, n) => acc + n, 0);
  res.json({ total, counts });
}));

router.get('/', asyncRoute(async (req, res) => {
  const filter = { ...scopedFilter(req.user) };
  if (req.query.status) {
    if (!STATUS_VALUES.includes(req.query.status)) throw new HttpError(400, 'Estado inválido.');
    filter.status = req.query.status;
  }
  if (req.query.priority) {
    if (!PRIORITIES.includes(req.query.priority)) throw new HttpError(400, 'Prioridad inválida.');
    filter.priority = req.query.priority;
  }
  if (req.query.search) {
    const search = String(req.query.search).trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { location: { $regex: search, $options: 'i' } }];
  }
  const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 1000);
  const limit = 12;
  const [reports, total] = await Promise.all([
    fillPeople(Report.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)).lean(),
    Report.countDocuments(filter)
  ]);
  res.json({ reports, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
}));

router.post('/', only(ROLES.REQUESTER), upload.array('photos', 3), asyncRoute(async (req, res) => {
  const errors = validateReport(req.body || {});
  if (errors.length) throw new HttpError(400, 'Revisa el reporte.', errors);
  let photos = [];
  try {
    photos = await persistImages(req.files || []);
    const report = await Report.create({
      title: req.body.title.trim(), description: req.body.description.trim(),
      location: req.body.location.trim(), category: req.body.category, priority: req.body.priority,
      author: req.user._id, photos,
      statusHistory: [{ from: null, to: STATUS.PENDING, actor: req.user._id, note: 'Reporte creado' }]
    });
    res.status(201).json({ message: 'Reporte registrado.', report });
  } catch (error) {
    await deleteImages(photos);
    throw error;
  }
}));

router.get('/:id', asyncRoute(async (req, res) => {
  const report = await loadReport(req.params.id, req.user);
  await report.populate([{ path: 'author', select: 'name email role' }, { path: 'assignedTo', select: 'name email role' }, { path: 'statusHistory.actor', select: 'name' }]);
  res.json({ report });
}));

router.patch('/:id/assign', only(ROLES.ADMIN), asyncRoute(async (req, res) => {
  const report = await loadReport(req.params.id, req.user);
  if (!canAssign(req.user, report)) throw new HttpError(409, 'Solo se asignan reportes pendientes o asignados.');
  assertId(req.body?.technicianId);
  const technician = await User.findOne({ _id: req.body.technicianId, role: ROLES.TECH, active: true });
  if (!technician) throw new HttpError(400, 'Selecciona un responsable de mantenimiento activo.');
  const oldStatus = report.status;
  const oldAssigned = report.assignedTo ? String(report.assignedTo) : null;
  if (oldAssigned === String(technician._id)) throw new HttpError(409, 'El responsable seleccionado ya está asignado.');
  report.assignedTo = technician._id;
  if (oldStatus === STATUS.PENDING) changeStatus(report, STATUS.ASSIGNED, req.user, `Asignado a ${technician.name}`);
  else report.statusHistory.push({ from: report.status, to: report.status, actor: req.user._id, note: `Reasignado a ${technician.name}` });
  await report.save();
  await notify(report.author, report._id, 'asignacion', `El reporte "${report.title}" fue asignado a ${technician.name}.`);
  res.json({ message: 'Responsable asignado.', report });
}));

router.patch('/:id/status', asyncRoute(async (req, res) => {
  const report = await loadReport(req.params.id, req.user);
  const next = req.body?.status;
  if (next === STATUS.PROGRESS && canStart(req.user, report)) {
    changeStatus(report, STATUS.PROGRESS, req.user, 'Trabajo iniciado');
  } else if (next === STATUS.CLOSED && canClose(req.user, report)) {
    changeStatus(report, STATUS.CLOSED, req.user, 'Mantenimiento cerrado');
    report.closedAt = new Date();
  } else {
    throw new HttpError(403, 'No puedes efectuar esta transición de estado.');
  }
  await report.save();
  await notify(report.author, report._id, next === STATUS.CLOSED ? 'cierre' : 'estado', `El reporte "${report.title}" ahora está ${next}.`);
  res.json({ message: 'Estado actualizado.', report });
}));

router.post('/:id/resolve', only(ROLES.TECH), upload.array('photos', 3), asyncRoute(async (req, res) => {
  const report = await loadReport(req.params.id, req.user);
  if (!canResolve(req.user, report)) throw new HttpError(403, 'Solo puedes resolver reportes tuyos en proceso.');
  if (typeof req.body?.description !== 'string' || req.body.description.trim().length < 10 || req.body.description.trim().length > 2000) {
    throw new HttpError(400, 'Describe la solución con al menos 10 caracteres (máximo 2000).');
  }
  if (!req.files?.length) throw new HttpError(400, 'Adjunta al menos una fotografía de la solución.');
  let photos = [];
  try {
    photos = await persistImages(req.files);
    report.solution = { description: req.body.description.trim(), photos, resolvedAt: new Date() };
    changeStatus(report, STATUS.RESOLVED, req.user, 'Solución registrada con evidencia');
    await report.save();
    await notify(report.author, report._id, 'estado', `El reporte "${report.title}" fue resuelto y tiene evidencia disponible.`);
    res.json({ message: 'Solución registrada.', report });
  } catch (error) {
    await deleteImages(photos);
    throw error;
  }
}));
module.exports = router;
