const ROLES = Object.freeze({ REQUESTER: 'solicitante', ADMIN: 'administrador', TECH: 'responsable' });
const STATUS = Object.freeze({ PENDING: 'Pendiente', ASSIGNED: 'Asignado', PROGRESS: 'En proceso', RESOLVED: 'Resuelto', CLOSED: 'Cerrado' });
const CATEGORIES = Object.freeze(['Electricidad', 'Plomería', 'Climatización', 'Mobiliario', 'Limpieza', 'Otro']);
const PRIORITIES = Object.freeze(['Baja', 'Media', 'Alta', 'Crítica']);
const STATUS_VALUES = Object.freeze(Object.values(STATUS));

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function validEmail(email) {
  const normalized = normalizeEmail(email);

  if (!normalized || normalized.length > 254 || /\s/.test(normalized)) {
    return false;
  }

  const atIndex = normalized.indexOf('@');

  if (atIndex <= 0 || atIndex !== normalized.lastIndexOf('@')) {
    return false;
  }

  const dotIndex = normalized.lastIndexOf('.');

  return dotIndex > atIndex + 1 && dotIndex < normalized.length - 1;
}

function textInRange(value, min, max) {
  return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
}
function validPassword(value) {
  return typeof value === 'string' && value.length >= 10 && value.length <= 128 && /[A-Za-z]/.test(value) && /\d/.test(value);
}
function validateUser(body) {
  const errors = [];
  if (!textInRange(body.name, 2, 80)) errors.push('Nombre: entre 2 y 80 caracteres.');
  if (!validEmail(body.email)) errors.push('Correo electrónico inválido.');
  if (!validPassword(body.password)) errors.push('Contraseña: 10-128 caracteres, al menos una letra y un número.');
  return errors;
}
function validateReport(body) {
  const errors = [];
  if (!textInRange(body.title, 5, 120)) errors.push('Título: entre 5 y 120 caracteres.');
  if (!textInRange(body.description, 10, 2000)) errors.push('Descripción: entre 10 y 2000 caracteres.');
  if (!textInRange(body.location, 3, 200)) errors.push('Ubicación: entre 3 y 200 caracteres.');
  if (!CATEGORIES.includes(body.category)) errors.push('Selecciona una categoría válida.');
  if (!PRIORITIES.includes(body.priority)) errors.push('Selecciona una prioridad válida.');
  return errors;
}
function canSeeReport(user, report) {
  if (!user || !report) return false;
  if (user.role === ROLES.ADMIN) return true;
  const userId = String(user._id || user.id);
  if (user.role === ROLES.REQUESTER) return String(report.author?._id || report.author) === userId;
  if (user.role === ROLES.TECH) return String(report.assignedTo?._id || report.assignedTo) === userId;
  return false;
}
function canStart(user, report) {
  return user?.role === ROLES.TECH && canSeeReport(user, report) && report.status === STATUS.ASSIGNED;
}
function canResolve(user, report) {
  return user?.role === ROLES.TECH && canSeeReport(user, report) && report.status === STATUS.PROGRESS;
}
function canClose(user, report) {
  return user?.role === ROLES.ADMIN && report.status === STATUS.RESOLVED;
}
function canAssign(user, report) {
  return user?.role === ROLES.ADMIN && [STATUS.PENDING, STATUS.ASSIGNED].includes(report.status);
}
function scopedFilter(user) {
  if (user.role === ROLES.REQUESTER) return { author: user._id };
  if (user.role === ROLES.TECH) return { assignedTo: user._id };
  return {};
}
function transitionAllowed(current, next) {
  return (current === STATUS.PENDING && next === STATUS.ASSIGNED)
    || (current === STATUS.ASSIGNED && next === STATUS.PROGRESS)
    || (current === STATUS.PROGRESS && next === STATUS.RESOLVED)
    || (current === STATUS.RESOLVED && next === STATUS.CLOSED);
}
module.exports = {
  ROLES, STATUS, STATUS_VALUES, CATEGORIES, PRIORITIES, normalizeEmail, validEmail,
  validPassword, textInRange, validateUser, validateReport, canSeeReport,
  canStart, canResolve, canClose, canAssign, scopedFilter, transitionAllowed
};
