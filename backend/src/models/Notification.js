const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true },
  type: { type: String, enum: ['asignacion', 'estado', 'cierre'], required: true },
  message: { type: String, maxlength: 300, required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('Notification', schema);
