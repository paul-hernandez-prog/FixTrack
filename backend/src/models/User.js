const mongoose = require('mongoose');
const { ROLES } = require('../domain/rules');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.REQUESTER, required: true },
  active: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });
userSchema.set('toJSON', { transform: (_doc, ret) => { delete ret.passwordHash; return ret; } });
module.exports = mongoose.model('User', userSchema);
