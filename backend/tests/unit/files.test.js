/* global jest, beforeEach */

/* Pruebas unitarias del servicio de evidencias fotográficas */

jest.mock('node:fs/promises', () => ({
  mkdir: jest.fn(),
  writeFile: jest.fn(),
  unlink: jest.fn()
}));

// Simulamos el sistema de archivos para no modificar fotografías reales.
jest.mock('node:fs/promises', () => ({
  mkdir: jest.fn(),
  writeFile: jest.fn(),
  unlink: jest.fn()
}));

jest.mock('../../src/config/env', () => ({
  config: { uploadsDir: '/fixtrack-test-uploads' }
}));

const fs = require('node:fs/promises');
const {
  inspectImage,
  persistImages,
  deleteImages,
  LIMIT
} = require('../../src/services/files');

const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpg = Buffer.from([255, 216, 255, 224]);
const webp = Buffer.from('RIFF0000WEBP', 'ascii');

const makeFile = (buffer, mimetype, originalname = 'foto.png') => ({
  buffer,
  mimetype,
  originalname,
  size: buffer.length
});

beforeEach(() => {
  jest.resetAllMocks();
  fs.mkdir.mockResolvedValue(undefined);
  fs.writeFile.mockResolvedValue(undefined);
  fs.unlink.mockResolvedValue(undefined);
});

describe('Validación de fotografías (RNF-06)', () => {
  test('identifica formatos JPG, PNG y WebP', () => {
    expect(inspectImage(jpg)).toEqual({
      ext: 'jpg',
      mime: 'image/jpeg'
    });

    expect(inspectImage(png)).toEqual({
      ext: 'png',
      mime: 'image/png'
    });

    expect(inspectImage(webp)).toEqual({
      ext: 'webp',
      mime: 'image/webp'
    });
  });

  test('rechaza datos que no corresponden a imágenes', () => {
    expect(inspectImage(null)).toBeNull();
    expect(inspectImage(Buffer.from('archivo falso'))).toBeNull();
  });

  test('guarda metadatos de imágenes válidas', async () => {
    const result = await persistImages([
      makeFile(png, 'image/png', '../foto.png'),
      makeFile(webp, 'image/webp', 'evidencia.webp')
    ]);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual(expect.objectContaining({
      originalName: 'foto.png',
      mimeType: 'image/png'
    }));
    expect(result[1].mimeType).toBe('image/webp');
    expect(fs.writeFile).toHaveBeenCalledTimes(2);
  });

  test('rechaza más de tres fotografías', async () => {
    const files = Array.from(
      { length: 4 },
      () => makeFile(png, 'image/png')
    );

    await expect(persistImages(files))
      .rejects.toThrow('Máximo 3 fotografías');

    expect(fs.writeFile).not.toHaveBeenCalled();
  });

  test('rechaza fotografías mayores a 5 MB', async () => {
    const oversized = {
      ...makeFile(png, 'image/png'),
      size: LIMIT + 1
    };

    await expect(persistImages([oversized]))
      .rejects.toThrow('5 MB');

    expect(fs.writeFile).not.toHaveBeenCalled();
  });

  test('rechaza formatos falsos y MIME incorrecto', async () => {
    await expect(
      persistImages([makeFile(png, 'image/jpeg')])
    ).rejects.toThrow('Solo se permiten imágenes');

    await expect(
      persistImages([makeFile(Buffer.from('texto'), 'image/png')])
    ).rejects.toThrow('Solo se permiten imágenes');
  });
});

describe('Persistencia y limpieza de evidencias (RNF-05)', () => {
  test('elimina fotografías guardadas si falla una escritura', async () => {
    fs.writeFile
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Fallo simulado'));

    await expect(persistImages([
      makeFile(png, 'image/png'),
      makeFile(jpg, 'image/jpeg')
    ])).rejects.toThrow('Fallo simulado');

    expect(fs.writeFile).toHaveBeenCalledTimes(2);
    expect(fs.unlink).toHaveBeenCalledTimes(1);
  });

  test('solo intenta eliminar archivos con nombres permitidos', async () => {
    const validName = '11111111-1111-4111-8111-111111111111.png';

    fs.unlink.mockRejectedValueOnce(new Error('Archivo inexistente'));

    await expect(deleteImages([
      { name: validName },
      { name: '../archivo.png' }
    ])).resolves.toBeUndefined();

    expect(fs.unlink).toHaveBeenCalledTimes(1);
  });

  test('permite procesar listas vacías', async () => {
    await expect(persistImages()).resolves.toEqual([]);
    await expect(deleteImages()).resolves.toBeUndefined();

    expect(fs.writeFile).not.toHaveBeenCalled();
  });
});
