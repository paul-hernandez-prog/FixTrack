const Notification = require('../models/Notification');
async function notify(user, report, type, message) {
  try {
    return await Notification.create({ user, report, type, message });
  } catch (err) {
    // Un fallo al notificar no debe convertir una actualización ya guardada en error del cliente.
    console.error('No se pudo guardar la notificación:', err.message);
    return null;
  }
}
module.exports = { notify };
