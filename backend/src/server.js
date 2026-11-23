const mongoose = require('mongoose');
const { config, validateConfig } = require('./config/env');
const { createApp } = require('./app');
async function main() {
  validateConfig();
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB conectado.');
  const server = createApp().listen(config.port, () => {
    console.log(`FixTrack disponible en http://localhost:${config.port}`);
  });
  const shutdown = async () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
main().catch(err => { console.error('No se pudo iniciar FixTrack:', err.message); process.exit(1); });
