/* Pruebas de humo ejecutables sin npm ni MongoDB: node --test tests/offline-rules.node.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  ROLES, STATUS, validateUser, validateReport, canSeeReport, canStart,
  canResolve, canClose, canAssign, transitionAllowed, scopedFilter
} = require('../src/domain/rules');
const data = { title: 'Fuga de agua', description: 'Hay una fuga en la tubería del baño.', location: 'Edificio A', category: 'Plomería', priority: 'Alta' };
test('RF-01: registro válido y contraseñas débiles rechazadas', () => {
  assert.deepEqual(validateUser({ name: 'Ana Gómez', email: 'ana@ejemplo.com', password: 'UnaClave123456' }), []);
  assert.equal(validateUser({ name: 'A', email: 'mal', password: 'abc' }).length, 3);
});
test('RF-03 / RNF-06: todos los campos requeridos', () => {
  assert.deepEqual(validateReport(data), []);
  assert.equal(validateReport({ ...data, location: '', priority: 'Sin prioridad' }).length, 2);
});
test('RNF-04: cada usuario consulta solo reportes autorizados', () => {
  const report = { author: 'a', assignedTo: 'b', status: STATUS.ASSIGNED };
  assert.equal(canSeeReport({ _id: 'a', role: ROLES.REQUESTER }, report), true);
  assert.equal(canSeeReport({ _id: 'x', role: ROLES.REQUESTER }, report), false);
  assert.equal(canSeeReport({ _id: 'b', role: ROLES.TECH }, report), true);
  assert.equal(canSeeReport({ _id: 'z', role: ROLES.TECH }, report), false);
  assert.equal(canSeeReport({ _id: 'admin', role: ROLES.ADMIN }, report), true);
  assert.deepEqual(scopedFilter({ _id: 'x', role: ROLES.REQUESTER }), { author: 'x' });
});
test('RF-06, RF-07, RF-11: permisos de asignar, iniciar, resolver, cerrar', () => {
  const r = { author: 'a', assignedTo: 'b', status: STATUS.ASSIGNED };
  const admin = { _id: 'd', role: ROLES.ADMIN };
  const tech = { _id: 'b', role: ROLES.TECH };
  assert.equal(canAssign(admin, r), true);
  assert.equal(canStart(tech, r), true);
  assert.equal(canResolve(tech, { ...r, status: STATUS.PROGRESS }), true);
  assert.equal(canClose(admin, { ...r, status: STATUS.RESOLVED }), true);
  assert.equal(canClose(tech, { ...r, status: STATUS.RESOLVED }), false);
});
test('RF-07: máquina de estados impide saltos', () => {
  const route = Object.values(STATUS);
  for (let i = 0; i < route.length - 1; i++) assert.equal(transitionAllowed(route[i], route[i + 1]), true);
  assert.equal(transitionAllowed(STATUS.PENDING, STATUS.CLOSED), false);
  assert.equal(transitionAllowed(STATUS.CLOSED, STATUS.PENDING), false);
});
