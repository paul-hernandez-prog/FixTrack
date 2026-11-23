const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { config } = require('../config/env');
const { HttpError } = require('../utils/http');
const LIMIT = 5 * 1024 * 1024;
function inspectImage(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  if (buffer.length >= 4 && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { ext: 'png', mime: 'image/png' };
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  return null;
}
async function persistImages(files = []) {
  if (files.length > 3) throw new HttpError(400, 'Máximo 3 fotografías por operación.');
  const written = [];
  try {
    await fs.mkdir(config.uploadsDir, { recursive: true });
    for (const file of files) {
      if (file.size > LIMIT) throw new HttpError(400, 'Cada fotografía debe pesar como máximo 5 MB.');
      const format = inspectImage(file.buffer);
      if (!format || file.mimetype !== format.mime) throw new HttpError(400, 'Solo se permiten imágenes JPG, PNG o WebP válidas.');
      const name = `${crypto.randomUUID()}.${format.ext}`;
      await fs.writeFile(path.join(config.uploadsDir, name), file.buffer, { flag: 'wx' });
      written.push({ name, originalName: path.basename(file.originalname).slice(0, 160), mimeType: format.mime, size: file.size });
    }
    return written;
  } catch (error) {
    await deleteImages(written);
    throw error;
  }
}
async function deleteImages(files = []) {
  await Promise.all(files.map(async ({ name }) => {
    if (/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name)) {
      await fs.unlink(path.join(config.uploadsDir, name)).catch(() => {});
    }
  }));
}
module.exports = { persistImages, deleteImages, inspectImage, LIMIT };
