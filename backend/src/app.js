const path = require('node:path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const helmet = require('helmet');
const { config } = require('./config/env');
const { ensureCsrf, requireCsrf } = require('./middleware/auth');
const { HttpError } = require('./utils/http');

function createApp({ sessionStore } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // En producción detrás de proxy HTTPS, configurar de forma explícita en infraestructura.
  app.use(helmet({ contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'], fontSrc: ["'self'"], connectSrc: ["'self'"],
      objectSrc: ["'none'"], frameAncestors: ["'none'"], upgradeInsecureRequests: null
    }
  }}));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(express.static(config.frontendDir, {
    index: 'index.html',
    extensions: ['html']
  }));
  app.use(session({
    name: 'fixtrack.sid',
    secret: config.sessionSecret,
    resave: false, saveUninitialized: false,
    store: sessionStore || MongoStore.create({ mongoUrl: config.mongoUri, collectionName: 'sessions', ttl: 60 * 60 * 12 }),
    cookie: { httpOnly: true, sameSite: 'strict', secure: config.environment === 'production', maxAge: 12 * 60 * 60 * 1000 }
  }));
  app.use('/api', ensureCsrf, requireCsrf);
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'FixTrack' }));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/users', require('./routes/users'));
  app.use('/api/reports', require('./routes/reports'));
  app.use('/api/notifications', require('./routes/notifications'));
  app.use('/api/files', require('./routes/files'));
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Ruta API no encontrada.')));
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(config.frontendDir, 'index.html')));
  app.use((err, _req, res, _next) => {
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Cada fotografía puede pesar como máximo 5 MB.' });
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FIELD_COUNT') return res.status(400).json({ error: 'Adjunta un máximo de 3 imágenes en el campo photos.' });
    if (err.code === 11000) return res.status(409).json({ error: 'Ya existe un registro con esos datos.' });
    if (err.name === 'VersionError') return res.status(409).json({ error: 'El reporte fue modificado por otro usuario. Recarga y vuelve a intentar.' });
    if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: 'Los datos proporcionados no son válidos.' });
    if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message, details: err.details });
    console.error('Error interno:', err);
    return res.status(500).json({ error: 'Ocurrió un error interno. Intenta nuevamente.' });
  });
  return app;
}
module.exports = { createApp };
