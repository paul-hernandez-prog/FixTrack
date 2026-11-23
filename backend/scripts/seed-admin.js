const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { config, validateConfig } = require('../src/config/env');
const { validEmail, validPassword, ROLES, normalizeEmail } = require('../src/domain/rules');
const User = require('../src/models/User');
async function main() {
  validateConfig();
  const [emailInput, password, ...nameParts] = process.argv.slice(2);
  const email = normalizeEmail(emailInput);
  const name = nameParts.join(' ').trim() || 'Administrador FixTrack';
  if (!validEmail(email) || !validPassword(password)) {
    throw new Error('Uso: npm run seed:admin -- correo@ejemplo.com "ClaveSegura123" "Nombre Administrador" (clave >=10 caracteres, letra y número)');
  }
  await mongoose.connect(config.mongoUri);
  if (await User.exists({ email })) throw new Error('Ya existe un usuario con ese correo; no se modificará su rol ni contraseña.');
  await User.create({ name, email, role: ROLES.ADMIN, passwordHash: await bcrypt.hash(password, 12) });
  console.log(`Administrador creado: ${email}`);
}
main().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
