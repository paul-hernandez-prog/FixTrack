/* Requiere MongoDB de PRUEBA. NUNCA apuntar TEST_MONGODB_URI a datos reales. */
const HAS_DB = Boolean(process.env.TEST_MONGODB_URI) && process.env.RUN_INTEGRATION === '1';
const describeIntegration = HAS_DB ? describe : describe.skip;

describeIntegration('Flujo integrado: registro → asignación → resolución → cierre', () => {
  let mongoose, bcrypt, User, createApp, app, agent, session;
  const valid = { title: 'Fuga en el lavabo', description: 'Fuga activa y visible en el lavabo del edificio.', location: 'Edificio A, baño 2', category: 'Plomería', priority: 'Alta' };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR4sAAAAASUVORK5CYII=', 'base64');
  const random = Math.random().toString(16).slice(2);

  const accounts = {
    admin: {
      email: `admin-${random}@test.local`,
      password: 'AdminSegura2026'
    },
    tech: {
      email: `tech-${random}@test.local`,
      password: 'TecnicoSeguro2026'
    },
    tech2: {
      email: `tech2-${random}@test.local`,
      password: 'TecnicoSeguro2026'
    },
    requester: {
      email: `sol-${random}@test.local`,
      password: 'Solicitante2026'
    }
  };

  let admin, tech, requester, techId, reportId;
  beforeAll(async () => {
    if (!/fixtrack_test(?:$|\?|_)/.test(process.env.TEST_MONGODB_URI)) throw new Error('TEST_MONGODB_URI debe apuntar a fixtrack_test (nunca producción).');
    process.env.NODE_ENV = 'test';
    process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
    process.env.SESSION_SECRET = 'TEST_SECRET_1234567890123456789012345';
    mongoose = require('mongoose');
    bcrypt = require('bcryptjs');
    session = require('express-session');
    User = require('../../src/models/User');
    createApp = require('../../src/app').createApp;
    await mongoose.connect(process.env.TEST_MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      runtimeAdapters: {
        os: require('node:os')
      }
    });
    console.log('MongoDB conectado en Jest:', mongoose.connection.name);
    app = createApp({ sessionStore: new session.MemoryStore() });
    agent = require('supertest');
    await User.create({ name: 'Administrador de prueba', email: accounts.admin.email, role: 'administrador', passwordHash: await bcrypt.hash(accounts.admin.password, 12) });
  });
  afterAll(async () => {
    if (!mongoose?.connection?.readyState) return;
    const UserModel = mongoose.model('User');
    await UserModel.deleteMany({ email: { $in: Object.values(accounts).map(a => a.email) } });
    if (reportId) {
      await mongoose.model('Report').deleteMany({ _id: reportId });
      await mongoose.model('Notification').deleteMany({ report: reportId });
    }
    await mongoose.disconnect();
  });
  const createSession = async () => {
    const a = agent.agent(app);
    const csrf = (await a.get('/api/auth/me').expect(200)).body.csrfToken;
    return { a, csrf };
  };
  const login = async (account) => {
    const { a, csrf } = await createSession();
    const res = await a.post('/api/auth/login').set('X-CSRF-Token', csrf).send(account).expect(200);
    return { a, csrf: res.body.csrfToken };
  };
  test('RF-01: autorregistro siempre crea solicitante y exige CSRF', async () => {
    const { a, csrf } = await createSession();
    await a.post('/api/auth/register').send({ name: 'Solicitante', ...accounts.requester, role: 'administrador' }).expect(403);
    const res = await a.post('/api/auth/register').set('X-CSRF-Token', csrf)
      .send({ name: 'Solicitante Test', ...accounts.requester, role: 'administrador' }).expect(201);
    expect(res.body.user.role).toBe('solicitante');
    requester = await login(accounts.requester);
    admin = await login(accounts.admin);
  });
  test('RF-01/RNF-04: admin crea responsable', async () => {
    const res = await admin.a.post('/api/users').set('X-CSRF-Token', admin.csrf)
      .send({ name: 'Técnico Test', ...accounts.tech, role: 'responsable' }).expect(201);
    techId = res.body.user.id;
    expect(res.body.user.role).toBe('responsable');
    expect(techId).toBeTruthy();
    tech = await login(accounts.tech);
  });
  test('RF-02/03/04: solicitante registra reporte con foto', async () => {
    const response = await requester.a.post('/api/reports').set('X-CSRF-Token', requester.csrf)
      .field(valid).attach('photos', png, { filename: 'foto.png', contentType: 'image/png' }).expect(201);
    reportId = response.body.report._id;
    expect(response.body.report.status).toBe('Pendiente');
    expect(response.body.report.photos).toHaveLength(1);
    const imageName = response.body.report.photos[0].name;
    await requester.a.get(`/api/files/${imageName}`).expect(200);
    await tech.a.get(`/api/files/${imageName}`).expect(404);
  });

  test('RF-04: estadísticas, filtros y paginación de reportes', async () => {
    // Consultar reportes pendientes
    const list = await requester.a.get('/api/reports')
      .query({ status: 'Pendiente' })
      .expect(200);

    expect(
      list.body.reports.some(report => String(report._id) === String(reportId))
    ).toBe(true);

    // Consultar estadísticas
    const stats = await requester.a.get('/api/reports/stats')
      .expect(200);

    expect(stats.body.counts.Pendiente).toBeGreaterThanOrEqual(1);

    // Comprobar paginación
    const page = await requester.a.get('/api/reports')
      .query({ page: 2 })
      .expect(200);

    expect(page.body.page).toBe(2);

    // Rechazar filtros inválidos
    await requester.a.get('/api/reports')
      .query({ status: 'EstadoInexistente' })
      .expect(400);

    await requester.a.get('/api/reports')
      .query({ priority: 'PrioridadInexistente' })
      .expect(400);
  });

  test('RNF-06: no se guardan reportes con campos obligatorios incorrectos', async () => {
    const res = await requester.a.post('/api/reports')
      .set('X-CSRF-Token', requester.csrf)
      .field({ ...valid, title: '' })
      .expect(400);

    expect(res.body.report).toBeUndefined();
  });
  test('RNF-04: solicitante no puede asignar ni mirar reportes ajenos', async () => {
    await requester.a.patch(`/api/reports/${reportId}/assign`)
      .set('X-CSRF-Token', requester.csrf)
      .send({ technicianId: techId })
      .expect(403);

    await tech.a.get(`/api/reports/${reportId}`).expect(403);

    const report = await requester.a.get(`/api/reports/${reportId}`).expect(200);

    expect(report.body.report.status).toBe('Pendiente');
  });
  test('RF-05/06/10: admin asigna y avisa al solicitante', async () => {
    await admin.a.patch(`/api/reports/${reportId}/assign`).set('X-CSRF-Token', admin.csrf).send({ technicianId: techId }).expect(200);
    const report = await admin.a.get(`/api/reports/${reportId}`).expect(200);
    expect(report.body.report.status).toBe('Asignado');
    expect(report.body.report.assignedTo._id).toBe(techId);
    const messages = await requester.a.get('/api/notifications').expect(200);
    expect(messages.body.unread).toBeGreaterThan(0);
  });


  test('RF-06/RNF-04: admin reasigna responsable y valida restricciones', async () => {
    // Crear un segundo técnico
    const created = await admin.a.post('/api/users')
      .set('X-CSRF-Token', admin.csrf)
      .send({
        name: 'Segundo Técnico',
        ...accounts.tech2,
        role: 'responsable'
      })
      .expect(201);

    const tech2Id = created.body.user.id;
    expect(tech2Id).toBeTruthy();

    // Consultar historial antes de reasignar
    const before = await admin.a.get(`/api/reports/${reportId}`)
      .expect(200);

    const previousHistory = before.body.report.statusHistory.length;

    // Reasignar al segundo técnico
    await admin.a.patch(`/api/reports/${reportId}/assign`)
      .set('X-CSRF-Token', admin.csrf)
      .send({ technicianId: tech2Id })
      .expect(200);

    const reassigned = await admin.a.get(`/api/reports/${reportId}`)
      .expect(200);

    expect(reassigned.body.report.assignedTo._id).toBe(tech2Id);
    expect(reassigned.body.report.status).toBe('Asignado');
    expect(reassigned.body.report.statusHistory).toHaveLength(previousHistory + 1);

    // Impedir asignar nuevamente al mismo técnico
    await admin.a.patch(`/api/reports/${reportId}/assign`)
      .set('X-CSRF-Token', admin.csrf)
      .send({ technicianId: tech2Id })
      .expect(409);

    // Rechazar un identificador de técnico inexistente
    await admin.a.patch(`/api/reports/${reportId}/assign`)
      .set('X-CSRF-Token', admin.csrf)
      .send({ technicianId: '000000000000000000000000' })
      .expect(400);

    // Regresar el reporte al técnico original
    await admin.a.patch(`/api/reports/${reportId}/assign`)
      .set('X-CSRF-Token', admin.csrf)
      .send({ technicianId: techId })
      .expect(200);

    const restored = await admin.a.get(`/api/reports/${reportId}`)
      .expect(200);

    expect(restored.body.report.assignedTo._id).toBe(techId);
    expect(restored.body.report.status).toBe('Asignado');
    expect(restored.body.report.statusHistory).toHaveLength(previousHistory + 2);
  });

  test('RF-07: solo responsable asignado inicia el trabajo', async () => {
    await requester.a.patch(`/api/reports/${reportId}/status`)
      .set('X-CSRF-Token', requester.csrf)
      .send({ status: 'En proceso' })
      .expect(403);

    await tech.a.patch(`/api/reports/${reportId}/status`)
      .set('X-CSRF-Token', tech.csrf)
      .send({ status: 'En proceso' })
      .expect(200);

    const report = await tech.a.get(`/api/reports/${reportId}`).expect(200);

    expect(report.body.report.status).toBe('En proceso');
  });
  test('RF-09: resolución requiere foto y descripción', async () => {
    await tech.a.post(`/api/reports/${reportId}/resolve`).set('X-CSRF-Token', tech.csrf).field('description', 'Arreglo completo de tubería').expect(400);
    const result = await tech.a.post(`/api/reports/${reportId}/resolve`).set('X-CSRF-Token', tech.csrf)
      .field('description', 'Se reemplazó la sección dañada de tubería.')
      .attach('photos', png, { filename: 'solucion.png', contentType: 'image/png' }).expect(200);
    expect(result.body.report.status).toBe('Resuelto');
    expect(result.body.report.solution.photos).toHaveLength(1);
  });
  test('RF-11: admin cierra un reporte resuelto', async () => {
    await tech.a.patch(`/api/reports/${reportId}/status`).set('X-CSRF-Token', tech.csrf).send({ status: 'Cerrado' }).expect(403);
    const result = await admin.a.patch(`/api/reports/${reportId}/status`).set('X-CSRF-Token', admin.csrf).send({ status: 'Cerrado' }).expect(200);
    expect(result.body.report.closedAt).toBeTruthy();
    const final = await requester.a.get(`/api/reports/${reportId}`).expect(200);
    expect(final.body.report.status).toBe('Cerrado');
    expect(final.body.report.statusHistory.at(-1)).toMatchObject({
      from: 'Resuelto',
      to: 'Cerrado'
    });

  });


  test('RF-10/RNF-04: lectura y privacidad de notificaciones', async () => {
    // Consultar las notificaciones del solicitante
    const initial = await requester.a.get('/api/notifications')
      .expect(200);

    expect(initial.body.notifications.length).toBeGreaterThan(0);
    expect(initial.body.unread).toBeGreaterThan(0);

    // Seleccionar una notificación sin leer
    const notification = initial.body.notifications.find(n => !n.read);
    expect(notification).toBeDefined();

    // Marcar una notificación como leída
    const marked = await requester.a
      .patch(`/api/notifications/${notification._id}/read`)
      .set('X-CSRF-Token', requester.csrf)
      .expect(200);

    expect(marked.body.notification.read).toBe(true);

    // Comprobar que disminuyó la cantidad de no leídas
    const afterOne = await requester.a.get('/api/notifications')
      .expect(200);

    expect(afterOne.body.unread).toBe(initial.body.unread - 1);

    // Un administrador no puede modificar notificaciones ajenas
    await admin.a
      .patch(`/api/notifications/${notification._id}/read`)
      .set('X-CSRF-Token', admin.csrf)
      .expect(404);

    // Rechazar un identificador inválido
    await requester.a
      .patch('/api/notifications/identificador-invalido/read')
      .set('X-CSRF-Token', requester.csrf)
      .expect(400);

    // Marcar todas las notificaciones restantes como leídas
    const all = await requester.a
      .patch('/api/notifications/read-all')
      .set('X-CSRF-Token', requester.csrf)
      .expect(200);

    expect(all.body.modified).toBe(afterOne.body.unread);

    // Verificar que ya no quedan notificaciones sin leer
    const final = await requester.a.get('/api/notifications')
      .expect(200);

    expect(final.body.unread).toBe(0);
    expect(final.body.notifications.every(n => n.read)).toBe(true);
  });


  test('RNF-04/RNF-06: consulta y validaciones de administración de usuarios', async () => {
    // Consultar todos los usuarios como administrador
    const all = await admin.a.get('/api/users').expect(200);

    expect(Array.isArray(all.body.users)).toBe(true);
    expect(
      all.body.users.some(user => user.email === accounts.admin.email)
    ).toBe(true);

    // Filtrar únicamente responsables
    const technicians = await admin.a.get('/api/users')
      .query({ role: 'responsable' })
      .expect(200);

    expect(technicians.body.users.length).toBeGreaterThanOrEqual(2);
    expect(
      technicians.body.users.every(user => user.role === 'responsable')
    ).toBe(true);

    // Rechazar un filtro con rol inválido
    const invalidRole = await admin.a.get('/api/users')
      .query({ role: 'rol-inexistente' })
      .expect(400);

    expect(invalidRole.body).toBeDefined();

    // Impedir que un solicitante consulte usuarios
    await requester.a.get('/api/users').expect(403);

    // Rechazar la creación de usuarios con datos inválidos
    const invalidUser = await admin.a.post('/api/users')
      .set('X-CSRF-Token', admin.csrf)
      .send({
        name: '',
        email: 'correo-invalido',
        password: '123',
        role: 'responsable'
      })
      .expect(400);

    expect(invalidUser.body.user).toBeUndefined();

    // Impedir registrar nuevamente un correo existente
    const duplicate = await admin.a.post('/api/users')
      .set('X-CSRF-Token', admin.csrf)
      .send({
        name: 'Técnico Duplicado',
        ...accounts.tech,
        role: 'responsable'
      })
      .expect(409);

    expect(duplicate.body.user).toBeUndefined();
  });


});
