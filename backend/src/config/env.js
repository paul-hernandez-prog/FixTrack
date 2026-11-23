const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} en backend/.env`);
  return value;
};

const config = {
  port: Number(process.env.PORT || 3000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fixtrack',
  sessionSecret: process.env.SESSION_SECRET,
  environment: process.env.NODE_ENV || 'development',
  uploadsDir: path.resolve(__dirname, '../../storage/uploads'),
  frontendDir: path.resolve(__dirname, '../../../frontend')
};

function validateConfig() {
  if (config.environment === 'production' || config.environment === 'test') required('SESSION_SECRET');
  if (!config.sessionSecret || config.sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET debe tener al menos 32 caracteres. Configúralo en backend/.env.');
  }
  if (!Number.isSafeInteger(config.port) || config.port <= 0 || config.port > 65535) {
    throw new Error('PORT debe ser un puerto válido.');
  }
}
module.exports = { config, validateConfig };
