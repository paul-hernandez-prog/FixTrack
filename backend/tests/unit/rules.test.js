const {
  ROLES, STATUS, CATEGORIES, PRIORITIES, normalizeEmail, validEmail,
  validPassword, textInRange, validateUser, validateReport, canSeeReport,
  canStart, canResolve, canClose, canAssign, scopedFilter, transitionAllowed
} = require('../../src/domain/rules');

describe('Validación de datos (RF-01, RF-03, RNF-06)', () => {
  const validReport = { title: 'Fuga de agua', description: 'Hay una fuga en el lavabo de la planta baja.', location: 'Edificio C, baño 1', category: CATEGORIES[0], priority: PRIORITIES[2] };
  test('normaliza correos y rechaza valores inválidos', () => {
    expect(normalizeEmail('  ALGUIEN@ITESO.MX  ')).toBe('alguien@iteso.mx');
    expect(normalizeEmail(null)).toBe('');
    expect(validEmail('contacto@example.com')).toBe(true);
    expect(validEmail('correo_sin_arroba')).toBe(false);
    expect(validEmail(null)).toBe(false);
    expect(validEmail(`${'a'.repeat(254)}@example.com`)).toBe(false);
  });
  test('contraseña segura y límites de texto', () => {
    expect(validPassword('ClaveMuyLarga2026')).toBe(true);
    expect(validPassword('solo letras')).toBe(false);
    expect(validPassword('1234567890123')).toBe(false);
    expect(validPassword('Aa2')).toBe(false);
    expect(validPassword(null)).toBe(false);
    expect(validPassword(`A1${'x'.repeat(127)}`)).toBe(false);
    expect(textInRange(' Hola ', 2, 20)).toBe(true);
    expect(textInRange(' X ', 2, 20)).toBe(false);
    expect(textInRange(null, 2, 20)).toBe(false);
    expect(textInRange('abcdef', 2, 4)).toBe(false);
  });
  test('usuario válido sin errores', () => {
    expect(validateUser({ name: 'Jose Perez', email: 'jose@ejemplo.com', password: 'Clave123456' })).toEqual([]);
  });
  test('detecta los tres errores del usuario', () => {
    expect(validateUser({ name: '', email: 'invalido', password: '' })).toHaveLength(3);
  });
  test('reporte válido sin errores', () => expect(validateReport(validReport)).toEqual([]));
  test('detecta campos vacíos y enumeraciones inválidas', () => {
    expect(validateReport({})).toHaveLength(5);
    expect(validateReport({ ...validReport, title: 'x', description: 'x', location: 'x', category: 'Otro tipo', priority: 'URGENTE' })).toHaveLength(5);
  });
});

describe('Autorización y privacidad (RNF-04)', () => {
  const report = { author: 'u-01', assignedTo: 'u-02', status: STATUS.ASSIGNED };
  const author = { _id: 'u-01', role: ROLES.REQUESTER };
  const tech = { _id: 'u-02', role: ROLES.TECH };
  const otherTech = { _id: 'u-03', role: ROLES.TECH };
  const admin = { _id: 'u-04', role: ROLES.ADMIN };
  test('admin ve todos, solicitante solo los propios', () => {
    expect(canSeeReport(admin, report)).toBe(true);
    expect(canSeeReport(author, report)).toBe(true);
    expect(canSeeReport({ ...author, _id: 'u-05' }, report)).toBe(false);
    expect(canSeeReport(null, report)).toBe(false);
    expect(canSeeReport(author, null)).toBe(false);
    expect(canSeeReport({ ...author, role: 'desconocido' }, report)).toBe(false);
  });
  test('técnico ve solo lo asignado, incluido cuando el reporte tiene documentos populados', () => {
    expect(canSeeReport(tech, report)).toBe(true);
    expect(canSeeReport(otherTech, report)).toBe(false);
    expect(canSeeReport(tech, { author: { _id: 'u-01' }, assignedTo: { _id: 'u-02' } })).toBe(true);
  });
  test('solo el técnico asignado puede iniciar y resolver', () => {
    expect(canStart(tech, report)).toBe(true);
    expect(canStart(otherTech, report)).toBe(false);
    expect(canStart(author, report)).toBe(false);
    expect(canStart(tech, { ...report, status: STATUS.PROGRESS })).toBe(false);
    expect(canResolve(tech, { ...report, status: STATUS.PROGRESS })).toBe(true);
    expect(canResolve(tech, report)).toBe(false);
    expect(canResolve(otherTech, { ...report, status: STATUS.PROGRESS })).toBe(false);
  });
  test('solo admin asigna pendientes/asignados y cierra resueltos', () => {
    expect(canAssign(admin, { ...report, status: STATUS.PENDING })).toBe(true);
    expect(canAssign(admin, report)).toBe(true);
    expect(canAssign(admin, { ...report, status: STATUS.PROGRESS })).toBe(false);
    expect(canAssign(tech, report)).toBe(false);
    expect(canClose(admin, { ...report, status: STATUS.RESOLVED })).toBe(true);
    expect(canClose(tech, { ...report, status: STATUS.RESOLVED })).toBe(false);
    expect(canClose(admin, report)).toBe(false);
  });
  test('filtros de ámbito distinguen los tres roles', () => {
    expect(scopedFilter(author)).toEqual({ author: author._id });
    expect(scopedFilter(tech)).toEqual({ assignedTo: tech._id });
    expect(scopedFilter(admin)).toEqual({});
  });
});

describe('Máquina de estados (RF-06, RF-07, RF-11)', () => {
  test('acepta las cuatro transiciones normales', () => {
    expect(transitionAllowed(STATUS.PENDING, STATUS.ASSIGNED)).toBe(true);
    expect(transitionAllowed(STATUS.ASSIGNED, STATUS.PROGRESS)).toBe(true);
    expect(transitionAllowed(STATUS.PROGRESS, STATUS.RESOLVED)).toBe(true);
    expect(transitionAllowed(STATUS.RESOLVED, STATUS.CLOSED)).toBe(true);
  });
  test('rechaza saltos, retrocesos y estados iguales', () => {
    expect(transitionAllowed(STATUS.PENDING, STATUS.RESOLVED)).toBe(false);
    expect(transitionAllowed(STATUS.PROGRESS, STATUS.ASSIGNED)).toBe(false);
    expect(transitionAllowed(STATUS.CLOSED, STATUS.CLOSED)).toBe(false);
  });
});
