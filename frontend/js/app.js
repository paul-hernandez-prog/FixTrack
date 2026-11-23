/* FixTrack | Aplicación web sin frameworks. Todas las mutaciones pasan por la API. */
'use strict';
const $ = (selector) => document.querySelector(selector);
const state = {
  me: null, csrf: '', authMode: 'login', view: 'dashboard', modal: null,
  reports: [], total: 0, pages: 1, page: 1, stats: null,
  notifications: [], unread: 0, users: [],
  filters: { status: '', priority: '', search: '' }, busy: false
};
const ROLES = { solicitante: 'Solicitante', administrador: 'Administrador', responsable: 'Responsable' };
const STATUS = ['Pendiente', 'Asignado', 'En proceso', 'Resuelto', 'Cerrado'];
const CATEGORIES = ['Electricidad', 'Plomería', 'Climatización', 'Mobiliario', 'Limpieza', 'Otro'];
const PRIORITIES = ['Baja', 'Media', 'Alta', 'Crítica'];
const escapeHtml = (value = '') => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const date = (value) => value ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : 'Sin fecha';
const fullDate = (value) => value ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value)) : '';
const initials = (name) => String(name || 'F').trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();
const shortId = (id) => String(id || '').slice(-6).toUpperCase();
const statusClass = (status) => ({ Pendiente: 'pending', Asignado: 'assigned', 'En proceso': 'progress', Resuelto: 'resolved', Cerrado: 'closed' }[status] || '');
const statusTag = (status) => `<span class="tag ${statusClass(status)}">${escapeHtml(status)}</span>`;
const options = (values, selected = '', placeholder = 'Seleccionar') => `<option value="">${escapeHtml(placeholder)}</option>${values.map(value => `<option value="${escapeHtml(value)}" ${selected === value ? 'selected' : ''}>${escapeHtml(value)}</option>`).join('')}`;
const photoUrl = (name) => `/api/files/${encodeURIComponent(name)}`;

function notify(message, error = false) {
  const node = document.createElement('div');
  node.className = `toast ${error ? 'error' : ''}`;
  node.textContent = message;
  $('#toast-root').append(node);
  setTimeout(() => node.remove(), 4500);
}
async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { 'X-CSRF-Token': state.csrf };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`/api${path}`, {
    method, credentials: 'same-origin', headers,
    body: form || (body !== undefined ? JSON.stringify(body) : undefined)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && state.me) {
      state.me = null; state.modal = null;
      await refreshSession(); render();
    }
    const details = result.details?.length ? ` ${result.details.join(' ')}` : '';
    throw new Error((result.error || `Error HTTP ${response.status}.`) + details);
  }
  return result;
}
async function refreshSession() {
  const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
  if (!response.ok) throw new Error('No se pudo consultar la sesión. Comprueba que el servidor está activo.');
  const data = await response.json();
  state.csrf = data.csrfToken;
  state.me = data.user;
}
async function loadData() {
  if (!state.me) return;
  const params = new URLSearchParams({ page: state.page });
  if (state.filters.status) params.set('status', state.filters.status);
  if (state.filters.priority) params.set('priority', state.filters.priority);
  if (state.filters.search) params.set('search', state.filters.search);
  const [reports, stats, notifications, users] = await Promise.all([
    api(`/reports?${params}`), api('/reports/stats'), api('/notifications'),
    state.me.role === 'administrador' ? api('/users') : Promise.resolve({ users: [] })
  ]);
  Object.assign(state, {
    reports: reports.reports, total: reports.total, pages: reports.pages,
    stats, notifications: notifications.notifications, unread: notifications.unread, users: users.users
  });
}
const brand = `<div class="brand"><span class="brand-icon" aria-hidden="true">F</span><span>fixtrack<span style="color:#56d9bd">.</span></span></div>`;
function authView() {
  const register = state.authMode === 'register';
  return `<main class="auth-layout"><section class="auth-showcase">${brand}
    <div class="auth-pitch"><div class="eyebrow">GESTIÓN DE MANTENIMIENTO, SIMPLIFICADA</div>
      <h1>Todo en orden.<br><span>Todo resuelto.</span></h1>
      <p>De los reportes pendientes a los problemas solucionados. Un solo espacio para que cada solicitud tenga seguimiento.</p>
      <div class="showcase-steps"><span>01 · Reporta</span><span>02 · Asigna</span><span>03 · Resuelve</span></div>
    </div><p class="auth-footer">FIXTRACK / Sistema de Reportes y Mantenimiento</p></section>
    <section class="auth-side"><div class="auth-card"><div class="mini-heading">BIENVENIDO A FIXTRACK</div>
      <h2>${register ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
      <p class="sub">${register ? 'Regístrate como solicitante para comenzar a reportar.' : 'Accede a tu espacio de gestión y da seguimiento a tus reportes.'}</p>
      <form id="auth-form" class="stack">
        ${register ? `<div class="field"><label for="auth-name">Nombre completo</label><input id="auth-name" name="name" autocomplete="name" required minlength="2" maxlength="80" placeholder="Tu nombre" /></div>` : ''}
        <div class="field"><label for="auth-email">Correo electrónico</label><input id="auth-email" type="email" name="email" autocomplete="email" required placeholder="nombre@ejemplo.com" /></div>
        <div class="field"><label for="auth-password">Contraseña</label><input id="auth-password" type="password" name="password" minlength="${register ? 10 : 1}" required autocomplete="${register ? 'new-password' : 'current-password'}" placeholder="${register ? 'Mínimo 10 caracteres' : 'Tu contraseña'}" />${register ? `<div class="help">Mínimo 10 caracteres, al menos una letra y un número.</div>` : ''}</div>
        <button class="button primary block" type="submit">${register ? 'Crear cuenta de solicitante' : 'Entrar a mi espacio'} <span aria-hidden="true">→</span></button>
      </form><div class="auth-switch">${register ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'} <button class="text-btn" type="button" data-action="switch-auth">${register ? 'Inicia sesión' : 'Regístrate aquí'}</button></div>
      <p class="help" style="text-align:center;margin-top:30px">La creación de administradores y responsables la realiza un administrador.</p>
    </div></section></main>`;
}
function navItem(view, icon, label) {
  return `<button type="button" class="nav-item ${state.view === view ? 'active' : ''}" data-view="${view}" ${state.view === view ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${icon}</span>${label}</button>`;
}
function pageTitle() {
  return { dashboard: 'Panel principal', reports: 'Reportes', notifications: 'Notificaciones', users: 'Usuarios' }[state.view] || 'Panel principal';
}
function shell() {
  return `<div class="shell"><aside class="sidebar">${brand}<div class="sidebar-label">MENÚ PRINCIPAL</div><nav class="nav" aria-label="Navegación">
    ${navItem('dashboard', '▦', 'Panel principal')}${navItem('reports', '▤', 'Reportes')}${navItem('notifications', '♧', 'Notificaciones')}
    ${state.me.role === 'administrador' ? navItem('users', '♙', 'Usuarios') : ''}
    <button class="nav-item logout-mobile" type="button" data-action="logout" style="display:none" title="Cerrar sesión"><span class="nav-icon">↪</span>Salir</button>
    </nav><div class="side-spacer"></div>
    <div class="side-help"><strong>Una cosa menos por resolver.</strong><p>Organiza cada solicitud, sigue su progreso y conserva la evidencia.</p></div>
    <div class="side-profile"><span class="avatar">${escapeHtml(initials(state.me.name))}</span><div><strong>${escapeHtml(state.me.name)}</strong><span>${escapeHtml(ROLES[state.me.role])}</span></div><button type="button" class="logout-btn" data-action="logout" title="Cerrar sesión" aria-label="Cerrar sesión">↪</button></div>
    </aside><div class="main-area"><header class="topbar"><div class="breadcrumb">Espacio de trabajo &nbsp; / &nbsp; <strong>${pageTitle()}</strong></div>
    <div class="topbar-right"><span class="top-date">${date(new Date())}</span><button type="button" class="notif-toggle" data-view="notifications" aria-label="Ver notificaciones">♧${state.unread ? `<span class="count">${state.unread > 99 ? '99+' : state.unread}</span>` : ''}</button><span class="avatar">${escapeHtml(initials(state.me.name))}</span></div>
    </header><main class="content">${state.view === 'dashboard' ? dashboardView() : state.view === 'reports' ? reportsView() : state.view === 'notifications' ? notificationsView() : usersView()}</main></div></div>${modalView()}`;
}
function heading(kicker, title, description, action = '') {
  return `<div class="page-heading"><div><div class="kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}
function newButton() { return state.me.role === 'solicitante' ? '<button class="button primary" data-action="new-report">＋ Nuevo reporte</button>' : ''; }
function card(report) {
  return `<button class="report-card" data-action="open-report" data-id="${escapeHtml(report._id)}"><div class="report-heading"><div><span class="id">REPORTE #${shortId(report._id)}</span><strong>${escapeHtml(report.title)}</strong></div>${statusTag(report.status)}</div>
  <div class="report-meta"><span>⌖ ${escapeHtml(report.location)}</span><span>▦ ${escapeHtml(report.category)}</span><span>◷ ${date(report.createdAt)}</span><span class="priority ${report.priority === 'Crítica' ? 'critical' : report.priority === 'Alta' ? 'high' : ''}">● ${escapeHtml(report.priority)}</span></div></button>`;
}
const empty = (title, message, icon = '▤') => `<div class="empty"><div class="empty-symbol">${icon}</div><h3>${title}</h3><p>${message}</p></div>`;
function dashboardView() {
  const stats = state.stats || { total: 0, counts: {} };
  const resolved = (stats.counts.Resuelto || 0) + (stats.counts.Cerrado || 0);
  const counts = [
    { label: 'Reportes totales', value: stats.total, icon: '▤', theme: '', foot: 'En tu espacio' },
    { label: 'Pendientes', value: stats.counts.Pendiente || 0, icon: '◷', theme: 'gold', foot: 'Sin asignación' },
    { label: 'En proceso', value: (stats.counts.Asignado || 0) + (stats.counts['En proceso'] || 0), icon: '◌', theme: 'blue', foot: 'Asignados y en atención' },
    { label: 'Resueltos', value: resolved, icon: '✓', theme: 'gray', foot: 'Incluye cerrados' }
  ];
  return `${heading('VISTA GENERAL', `Hola, ${escapeHtml(state.me.name.split(' ')[0])} 👋`, 'Esto es lo que está ocurriendo con los reportes de mantenimiento.', newButton())}
    <div class="metrics">${counts.map(x => `<div class="metric"><div class="metric-top"><span class="metric-label">${x.label}</span><span class="metric-icon ${x.theme}">${x.icon}</span></div><div class="metric-value">${x.value}</div><div class="metric-foot">${x.foot}</div></div>`).join('')}</div>
    <div class="overview-layout"><section class="panel"><div class="panel-header"><div><h2>Reportes recientes</h2><p>Últimas solicitudes de tu espacio</p></div><button class="button outline small" data-view="reports">Ver todos →</button></div><div class="panel-body"><div class="report-list">${state.reports.length ? state.reports.slice(0, 5).map(card).join('') : empty('Todo está al día', 'Todavía no hay reportes visibles para tu rol.')}</div></div></section>
    <section class="panel"><div class="panel-header"><div><h2>Cómo funciona</h2><p>De la solicitud a la solución</p></div></div><div class="panel-body"><div class="quick-guide">
      <div class="guide-step"><span class="step-num">1</span><div><strong>Registra</strong><p>El solicitante describe el problema y añade fotografías.</p></div></div>
      <div class="guide-step"><span class="step-num">2</span><div><strong>Asigna</strong><p>El administrador asigna un responsable.</p></div></div>
      <div class="guide-step"><span class="step-num">3</span><div><strong>Resuelve</strong><p>El responsable documenta la solución y su evidencia.</p></div></div>
      <div class="guide-step"><span class="step-num">4</span><div><strong>Cierra</strong><p>El administrador cierra el reporte resuelto.</p></div></div>
    </div></div></section></div>`;
}
function reportsView() {
  return `${heading('GESTIÓN DE REPORTES', 'Reportes de mantenimiento', 'Consulta el seguimiento, revisa evidencias y gestiona los reportes de tu rol.', newButton())}
    <section class="panel"><div class="panel-body"><form id="search-form" class="filters"><input aria-label="Buscar reporte" type="search" name="search" maxlength="80" placeholder="Buscar por título o ubicación..." value="${escapeHtml(state.filters.search)}" />
      <select aria-label="Filtrar por estado" name="status">${options(STATUS, state.filters.status, 'Todos los estados')}</select>
      <select aria-label="Filtrar por prioridad" name="priority">${options(PRIORITIES, state.filters.priority, 'Todas las prioridades')}</select>
      <button class="button dark" type="submit">Buscar</button></form>
      <div class="report-list">${state.reports.length ? state.reports.map(card).join('') : empty('No encontramos reportes', 'Intenta ajustar tus filtros o crea un nuevo reporte.')}</div>
      ${state.pages > 1 ? `<div class="pagination"><button class="button outline small" data-action="previous-page" ${state.page <= 1 ? 'disabled' : ''}>Anterior</button><span>Página ${state.page} de ${state.pages} · ${state.total} reportes</span><button class="button outline small" data-action="next-page" ${state.page >= state.pages ? 'disabled' : ''}>Siguiente</button></div>` : ''}
    </div></section>`;
}
function notificationsView() {
  return `${heading('ACTUALIZACIONES', 'Notificaciones', 'Entérate de las asignaciones, cambios de estado y cierres de tus reportes.', state.unread ? '<button class="button outline" data-action="read-all">Marcar todas como leídas</button>' : '')}
  <section class="panel">${state.notifications.length ? state.notifications.map(n => `<div class="notice ${n.read ? 'read' : 'unread'}"><span class="notice-dot"></span><div style="flex:1;min-width:0"><strong>${escapeHtml({ asignacion: 'Asignación de reporte', estado: 'Actualización de estado', cierre: 'Reporte cerrado' }[n.type] || 'Notificación')}</strong><p>${escapeHtml(n.message)}</p><span class="time">${fullDate(n.createdAt)}</span></div>${n.read ? '' : `<button class="button outline small" data-action="mark-read" data-id="${escapeHtml(n._id)}">Leída</button>`}</div>`).join('') : empty('Sin notificaciones', 'Las actualizaciones importantes aparecerán aquí.', '♧')}</section>`;
}
function usersView() {
  if (state.me.role !== 'administrador') return empty('Sin acceso', 'Esta sección es solo para administradores.');
  return `${heading('ADMINISTRACIÓN', 'Usuarios del sistema', 'Crea responsables de mantenimiento y gestiona quién puede acceder a FixTrack.', '<button class="button primary" data-action="new-user">＋ Crear usuario</button>')}
    <section class="panel"><div class="panel-header"><div><h2>Usuarios registrados</h2><p>Hasta 200 cuentas más recientes</p></div><span class="role-chip">${state.users.length} usuarios</span></div>
    <div class="table-wrap"><table class="users-table"><thead><tr><th>Usuario</th><th>Correo</th><th>Rol</th></tr></thead><tbody>${state.users.map(u => `<tr><td><strong>${escapeHtml(u.name)}</strong></td><td>${escapeHtml(u.email)}</td><td><span class="role-chip">${escapeHtml(ROLES[u.role])}</span></td></tr>`).join('')}</tbody></table></div></section>
    <div class="helper-card"><h3>Seguridad por diseño</h3><p>Los solicitantes se registran por cuenta propia. Solo los administradores pueden crear responsables y otros administradores. Las contraseñas se almacenan con hash y no se muestran.</p></div>`;
}
function dialog(title, subtitle, content) {
  return `<div class="modal-backdrop" data-action="close-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}"><div class="modal-head"><div><h2>${title}</h2><p>${subtitle}</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-body">${content}</div></div></div>`;
}
function newReportModal() {
  return dialog('Nuevo reporte', 'Describe el problema para que el equipo pueda atenderlo.', `<form id="new-report-form"><div class="form-grid">
    <div class="field full"><label for="report-title">Título del problema *</label><input name="title" id="report-title" minlength="5" maxlength="120" placeholder="Ej. Fuga de agua en el baño" required /></div>
    <div class="field full"><label for="report-description">Descripción *</label><textarea name="description" id="report-description" minlength="10" maxlength="2000" placeholder="Describe lo que sucede y cualquier detalle útil..." required></textarea></div>
    <div class="field full"><label for="report-location">Ubicación *</label><input name="location" id="report-location" minlength="3" maxlength="200" placeholder="Ej. Edificio B, segundo piso" required /></div>
    <div class="field"><label for="report-category">Categoría *</label><select id="report-category" name="category" required>${options(CATEGORIES)}</select></div>
    <div class="field"><label for="report-priority">Prioridad *</label><select id="report-priority" name="priority" required>${options(PRIORITIES)}</select></div>
    <div class="field full"><label for="report-photos">Fotografías del problema (opcional)</label><div class="upload-box"><input id="report-photos" type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple /><div class="help">JPG, PNG o WebP. Máximo 3 archivos de 5 MB cada uno.</div></div></div>
  </div><div class="modal-foot"><button class="button outline" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Registrar reporte →</button></div></form>`);
}
function newUserModal() {
  return dialog('Crear usuario', 'Asigna un rol al nuevo integrante del sistema.', `<form id="new-user-form" class="stack">
    <div class="field"><label for="user-name">Nombre completo *</label><input id="user-name" name="name" minlength="2" maxlength="80" required /></div>
    <div class="field"><label for="user-email">Correo electrónico *</label><input id="user-email" type="email" name="email" required /></div>
    <div class="field"><label for="user-role">Rol *</label><select id="user-role" name="role" required><option value="responsable">Responsable de mantenimiento</option><option value="solicitante">Solicitante</option><option value="administrador">Administrador</option></select></div>
    <div class="field"><label for="user-password">Contraseña inicial *</label><input id="user-password" type="password" name="password" minlength="10" autocomplete="new-password" required /><div class="help">Al menos 10 caracteres, una letra y un número. Comunícala al usuario por un medio seguro.</div></div>
    <div class="modal-foot"><button class="button outline" type="button" data-action="close-modal">Cancelar</button><button class="button primary" type="submit">Crear usuario</button></div></form>`);
}
function gallery(files = []) {
  return files.length ? `<div class="gallery">${files.map(f => `<a href="${photoUrl(f.name)}" target="_blank" rel="noopener" title="${escapeHtml(f.originalName)}"><img src="${photoUrl(f.name)}" alt="Evidencia: ${escapeHtml(f.originalName)}" loading="lazy" /></a>`).join('')}</div>` : `<p class="help">No se adjuntaron fotografías.</p>`;
}
function reportDetailModal(report) {
  const me = state.me;
  const canAssign = me.role === 'administrador' && ['Pendiente', 'Asignado'].includes(report.status);
  const canStart = me.role === 'responsable' && String(report.assignedTo?._id) === me.id && report.status === 'Asignado';
  const canResolve = me.role === 'responsable' && String(report.assignedTo?._id) === me.id && report.status === 'En proceso';
  const canClose = me.role === 'administrador' && report.status === 'Resuelto';
  const technicians = state.users.filter(u => u.role === 'responsable');
  const assignedName = report.assignedTo?.name || 'Sin asignar';
  return dialog(`Reporte #${shortId(report._id)}`, `${escapeHtml(report.title)}`, `<div class="status-row">${statusTag(report.status)}<span class="priority ${report.priority === 'Crítica' ? 'critical' : ''}">● Prioridad ${escapeHtml(report.priority)}</span></div>
    <div class="details-grid">
      <div><div class="detail-label">Solicitante</div><div class="detail-value">${escapeHtml(report.author?.name || 'No disponible')}</div></div>
      <div><div class="detail-label">Responsable</div><div class="detail-value">${escapeHtml(assignedName)}</div></div>
      <div><div class="detail-label">Ubicación</div><div class="detail-value">${escapeHtml(report.location)}</div></div>
      <div><div class="detail-label">Categoría</div><div class="detail-value">${escapeHtml(report.category)}</div></div>
      <div><div class="detail-label">Creado</div><div class="detail-value">${date(report.createdAt)}</div></div>
      <div><div class="detail-label">Última actualización</div><div class="detail-value">${date(report.updatedAt)}</div></div>
    </div>
    <div class="section-label">Descripción del problema</div><div class="description">${escapeHtml(report.description)}</div>
    <div class="section-label">Fotografías del reporte</div>${gallery(report.photos)}
    ${report.solution?.description ? `<div class="section-label">Solución realizada</div><div class="description">${escapeHtml(report.solution.description)}</div><div class="section-label">Evidencia de solución</div>${gallery(report.solution.photos)}` : ''}
    <div class="section-label">Historial de seguimiento</div><div class="timeline">${[...(report.statusHistory || [])].reverse().map(h => `<div class="timeline-item"><strong>${escapeHtml(h.to)}</strong><p>${escapeHtml(h.note || '')}${h.actor?.name ? ` · ${escapeHtml(h.actor.name)}` : ''}</p><small>${fullDate(h.at)}</small></div>`).join('')}</div>
    ${(canAssign || canStart || canResolve || canClose) ? `<div class="section-label">Acciones disponibles</div><div class="actions-row">
      ${canStart ? `<button class="button primary" data-action="start-report" data-id="${escapeHtml(report._id)}">▶ Iniciar trabajo</button>` : ''}
      ${canClose ? `<button class="button primary" data-action="close-report" data-id="${escapeHtml(report._id)}">✓ Cerrar reporte</button>` : ''}
    </div>${canAssign ? `<form id="assign-form" class="inline-form"><div class="field"><label for="assign-tech">${report.assignedTo ? 'Reasignar responsable' : 'Asignar responsable'}</label><select id="assign-tech" name="technicianId" required><option value="">Seleccionar responsable</option>${technicians.map(t => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`).join('')}</select></div><button class="button dark small" ${technicians.length ? '' : 'disabled'}>Confirmar asignación</button>${technicians.length ? '' : '<p class="help">Primero crea un usuario con rol Responsable de mantenimiento.</p>'}</form>` : ''}
    ${canResolve ? `<form id="resolve-form" class="inline-form"><div class="field"><label for="resolve-description">Descripción de la solución *</label><textarea id="resolve-description" name="description" required minlength="10" maxlength="2000" placeholder="Explica qué acciones realizaste..."></textarea></div><div class="field"><label for="resolve-photos">Evidencia fotográfica *</label><input id="resolve-photos" type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required /><p class="help">Entre 1 y 3 imágenes, máximo 5 MB cada una.</p></div><button class="button primary" type="submit">Marcar como resuelto</button></form>` : ''}` : ''}
    <div class="modal-foot"><button class="button outline" data-action="close-modal">Cerrar ventana</button></div>`);
}
function modalView() {
  if (!state.modal) return '';
  if (state.modal.kind === 'new') return newReportModal();
  if (state.modal.kind === 'user') return newUserModal();
  if (state.modal.kind === 'detail') return reportDetailModal(state.modal.report);
  return '';
}
function render() {
  $('#app').innerHTML = state.me ? shell() : authView();
  if (state.modal) requestAnimationFrame(() => $('.modal-close')?.focus());
}
async function actionClick(el) {
  const action = el.dataset.action;
  if (action === 'switch-auth') { state.authMode = state.authMode === 'login' ? 'register' : 'login'; return render(); }
  if (action === 'logout') { await api('/auth/logout', { method: 'POST' }); state.me = null; state.modal = null; state.view = 'dashboard'; await refreshSession(); return render(); }
  if (action === 'new-report') { state.modal = { kind: 'new' }; return render(); }
  if (action === 'new-user') { state.modal = { kind: 'user' }; return render(); }
  if (action === 'close-modal') { state.modal = null; return render(); }
  if (action === 'close-backdrop') { state.modal = null; return render(); }
  if (action === 'open-report') {
    const data = await api(`/reports/${encodeURIComponent(el.dataset.id)}`);
    state.modal = { kind: 'detail', report: data.report }; return render();
  }
  if (action === 'start-report' || action === 'close-report') {
    const next = action === 'start-report' ? 'En proceso' : 'Cerrado';
    await api(`/reports/${encodeURIComponent(el.dataset.id)}/status`, { method: 'PATCH', body: { status: next } });
    notify(`Reporte actualizado: ${next}.`); await loadData();
    const data = await api(`/reports/${encodeURIComponent(el.dataset.id)}`);
    state.modal = { kind: 'detail', report: data.report }; return render();
  }
  if (action === 'mark-read') { await api(`/notifications/${encodeURIComponent(el.dataset.id)}/read`, { method: 'PATCH' }); await loadData(); return render(); }
  if (action === 'read-all') { await api('/notifications/read-all', { method: 'PATCH' }); await loadData(); return render(); }
  if (action === 'previous-page' && state.page > 1) { state.page--; await loadData(); return render(); }
  if (action === 'next-page' && state.page < state.pages) { state.page++; await loadData(); return render(); }
}
async function handleSubmit(form) {
  if (form.id === 'auth-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    if (state.authMode === 'register') {
      await api('/auth/register', { method: 'POST', body: data });
      state.authMode = 'login'; notify('Cuenta creada correctamente. Ya puedes iniciar sesión.'); render();
    } else {
      const result = await api('/auth/login', { method: 'POST', body: data });
      state.me = result.user; state.csrf = result.csrfToken; state.view = 'dashboard';
      await loadData(); render(); notify(`Bienvenido a FixTrack, ${state.me.name.split(' ')[0]}.`);
    }
    return;
  }
  if (form.id === 'search-form') {
    const fields = Object.fromEntries(new FormData(form).entries());
    state.filters = { status: fields.status || '', priority: fields.priority || '', search: (fields.search || '').trim() };
    state.page = 1; await loadData(); render(); return;
  }
  if (form.id === 'new-report-form') {
    const data = new FormData(form);
    const photos = data.getAll('photos').filter(file => file?.size);
    if (photos.length > 3) throw new Error('Adjunta como máximo 3 fotografías.');
    data.delete('photos'); photos.forEach(file => data.append('photos', file));
    await api('/reports', { method: 'POST', form: data });
    state.modal = null; state.view = 'reports'; state.page = 1; state.filters = { status: '', priority: '', search: '' };
    await loadData(); render(); notify('Reporte registrado correctamente.'); return;
  }
  if (form.id === 'new-user-form') {
    const data = Object.fromEntries(new FormData(form).entries());
    await api('/users', { method: 'POST', body: data });
    state.modal = null; await loadData(); render(); notify('Usuario creado correctamente.'); return;
  }
  if (form.id === 'assign-form') {
    const id = state.modal.report._id;
    const technicianId = new FormData(form).get('technicianId');
    await api(`/reports/${id}/assign`, { method: 'PATCH', body: { technicianId } });
    await loadData(); const result = await api(`/reports/${id}`);
    state.modal = { kind: 'detail', report: result.report }; render(); notify('Responsable asignado.'); return;
  }
  if (form.id === 'resolve-form') {
    const id = state.modal.report._id;
    const data = new FormData(form);
    const photos = data.getAll('photos').filter(file => file?.size);
    if (!photos.length || photos.length > 3) throw new Error('Adjunta entre 1 y 3 fotografías de la solución.');
    data.delete('photos'); photos.forEach(file => data.append('photos', file));
    await api(`/reports/${id}/resolve`, { method: 'POST', form: data });
    await loadData(); const result = await api(`/reports/${id}`);
    state.modal = { kind: 'detail', report: result.report }; render(); notify('Reporte resuelto con evidencia.');
  }
}
function bindEvents() {
  document.addEventListener('click', async event => {
    const viewButton = event.target.closest('[data-view]');
    if (viewButton && state.me) {
      state.view = viewButton.dataset.view; state.modal = null; state.page = 1;
      state.filters = { status: '', priority: '', search: '' };
      try { await loadData(); render(); } catch (error) { notify(error.message, true); }
      return;
    }
    const action = event.target.closest('[data-action]');
    if (!action) return;
    if (action.dataset.action === 'close-backdrop' && event.target !== action) return;
    if (state.busy) return;
    state.busy = true;
    try { await actionClick(action); } catch (error) { notify(error.message, true); }
    finally { state.busy = false; }
  });
  document.addEventListener('submit', async event => {
    const form = event.target;
    if (!form.matches('#auth-form,#search-form,#new-report-form,#new-user-form,#assign-form,#resolve-form')) return;
    event.preventDefault();
    if (state.busy) return;
    state.busy = true;
    const submit = form.querySelector('[type="submit"],button:not([type="button"])');
    if (submit) submit.disabled = true;
    try { await handleSubmit(form); }
    catch (error) { notify(error.message, true); if (submit?.isConnected) submit.disabled = false; }
    finally { state.busy = false; }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.modal) { state.modal = null; render(); }
  });
}
async function start() {
  bindEvents();
  try { await refreshSession(); if (state.me) await loadData(); render(); }
  catch (error) { $('#app').innerHTML = `<div class="loading-screen"><div class="empty-symbol">!</div><h2>FixTrack no pudo iniciarse</h2><p>${escapeHtml(error.message)}</p><button class="button primary" onclick="location.reload()">Reintentar</button></div>`; }
}
void start();
