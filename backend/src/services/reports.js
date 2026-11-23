const Report = require('../models/Report');
const { HttpError, assertId } = require('../utils/http');
const { canSeeReport, transitionAllowed } = require('../domain/rules');
async function loadReport(id, user) {
  assertId(id);
  const report = await Report.findById(id);
  if (!report) throw new HttpError(404, 'Reporte no encontrado.');
  if (!canSeeReport(user, report)) throw new HttpError(403, 'No puedes consultar este reporte.');
  return report;
}
function changeStatus(report, status, actor, note = '') {
  if (!transitionAllowed(report.status, status)) throw new HttpError(409, 'Transición de estado no permitida.');
  report.statusHistory.push({ from: report.status, to: status, actor: actor._id, note });
  report.status = status;
}
module.exports = { loadReport, changeStatus };
