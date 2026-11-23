/* Renderizado de interfaz simulado sin npm, solo comprueba estructura, no navegador real */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../frontend/js/app.js'), 'utf8');
async function renderFor(user) {
  const app = { innerHTML: '' };
  const document = {
    querySelector(selector) { if (selector === '#app') return app; return { append() {} }; },
    addEventListener() {}
  };
  const responses = {
    '/api/auth/me': { user, csrfToken: 'token-simulado' },
    '/api/reports?page=1': { reports: [], total: 0, page: 1, pages: 1 },
    '/api/reports/stats': { total: 0, counts: {} },
    '/api/notifications': { notifications: [], unread: 0 },
    '/api/users': { users: [] }
  };
  const context = {
    document, console, Intl, Date, URLSearchParams, setTimeout,
    fetch: async (url) => {
      if (!Object.prototype.hasOwnProperty.call(responses, url)) throw new Error(`Sin mock para ${url}`);
      return { ok: true, status: 200, json: async () => responses[url] };
    },
    requestAnimationFrame() {}
  };
  vm.runInNewContext(source, context, { filename: 'frontend/js/app.js' });
  for (let i = 0; i < 15 && !app.innerHTML; i++) await new Promise(resolve => setTimeout(resolve, 10));
  return app.innerHTML;
}

test('vista de acceso se renderiza sin sesión', async () => {
  const output = await renderFor(null);
  assert.match(output, /Inicia sesión/);
  assert.match(output, /Regístrate aquí/);
  assert.doesNotMatch(output, /Reportes de mantenimiento/);
});
test('solicitante ve botón de nuevo reporte y no administra usuarios', async () => {
  const output = await renderFor({ id: '1', name: 'Ana García', email: 'ana@test.local', role: 'solicitante' });
  assert.match(output, /Nuevo reporte/);
  assert.doesNotMatch(output, /data-view="users"/);
});
test('administrador ve administración y no botón de nuevo reporte', async () => {
  const output = await renderFor({ id: '1', name: 'Admin Test', email: 'admin@test.local', role: 'administrador' });
  assert.match(output, /data-view="users"/);
  assert.doesNotMatch(output, /data-action="new-report"/);
});
test('no interpola HTML inyectado en nombres de usuario', async () => {
  const output = await renderFor({ id: '1', name: '<script>alert(1)</script>', email: 'a@test.local', role: 'responsable' });
  assert.doesNotMatch(output, /<script>alert\(1\)<\/script>/);
  assert.match(output, /&lt;script&gt;/);
});
