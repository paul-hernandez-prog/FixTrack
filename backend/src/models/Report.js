const mongoose = require('mongoose');
const { CATEGORIES, PRIORITIES, STATUS_VALUES, STATUS } = require('../domain/rules');
const fileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }
}, { _id: false });
const historySchema = new mongoose.Schema({
  from: { type: String, default: null },
  to: { type: String, required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  note: { type: String, default: '', maxlength: 300 },
  at: { type: Date, default: Date.now }
}, { _id: false });
const reportSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, required: true, enum: CATEGORIES },
  priority: { type: String, required: true, enum: PRIORITIES },
  status: { type: String, required: true, enum: STATUS_VALUES, default: STATUS.PENDING },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  photos: { type: [fileSchema], default: [] },
  solution: {
    description: { type: String, default: '', maxlength: 2000 },
    photos: { type: [fileSchema], default: [] },
    resolvedAt: { type: Date, default: null }
  },
  statusHistory: { type: [historySchema], default: [] },
  closedAt: { type: Date, default: null }
}, { timestamps: true, optimisticConcurrency: true });
reportSchema.index({ author: 1, createdAt: -1 });
reportSchema.index({ assignedTo: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model('Report', reportSchema);
