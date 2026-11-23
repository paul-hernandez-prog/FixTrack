# FixTrack
### Sistema de Reportes y Mantenimiento | Proyecto de Calidad de Software

Aplicación web desarrollada con **HTML, CSS y JavaScript**, **Node.js + Express** y **MongoDB**, siguiendo el alcance de la propuesta académica original de FixTrack y los diagramas C4, seis ADR y escenarios de calidad definidos durante la planificación.

**Requisitos funcionales:** RF-01 a RF-11. **Requisitos no funcionales:** RNF-01 a RNF-08. **Estado:** código fuente desarrollado; la ejecución integrada, los criterios de disponibilidad/rendimiento y la aprobación del diseño necesitan validación local.

## 1. Requisitos previos

- macOS, Windows o Linux.
- Node.js **22 o superior** y npm.
- **Docker Desktop** para arrancar MongoDB con Compose, o MongoDB local escuchando en `127.0.0.1:27017`.
- Acceso a npm para instalar las dependencias la primera vez.

## 2. Instalación rápida en Mac (Terminal)

Abre Terminal dentro de la carpeta `FixTrack` descomprimida:

```bash
# Desde la carpeta FixTrack:
docker compose up -d
cd backend
cp .env.example .env
npm install
```

**Antes de iniciar el servidor:** abre `backend/.env` y reemplaza `SESSION_SECRET` con un valor aleatorio de al menos 32 caracteres. Puedes generar uno con:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copia el resultado completo a la variable `SESSION_SECRET` (sin comillas). Los archivos `.env` no deben subirse al repositorio.

Crea un primer administrador (cambia correo, contraseña y nombre por los que desees):

```bash
npm run seed:admin -- admin@ejemplo.com 'ClaveLarga2026!' 'Administrador'
```

> El comando **no** convierte usuarios existentes en administradores ni sobrescribe sus contraseñas. Este administrador se usará para crear responsables de mantenimiento desde la interfaz.

Inicia la aplicación:

```bash
npm run dev
```

Abre **http://localhost:3000**. No abras `frontend/index.html` directamente: la app debe servirse desde Express para que las sesiones y la API funcionen.

Si tienes MongoDB instalado y funcionando en local, puedes omitir `docker compose up -d`.

## 3. Prueba completa por roles

1. **Administrador:** entra con la cuenta creada por el comando `seed:admin`.
2. En la opción **Usuarios**, crea un usuario con rol `Responsable de mantenimiento`.
3. Cierra sesión y selecciona **Regístrate aquí** para crear una cuenta de `Solicitante`.
4. **Solicitante:** crea un reporte con título, descripción, ubicación, categoría, prioridad y una foto JPG/PNG/WebP opcional. Comprueba que aparece en estado `Pendiente`.
5. **Administrador:** inicia sesión, abre el reporte y asigna al responsable creado. El estado cambia a `Asignado`.
6. **Responsable:** inicia sesión, abre el reporte asignado y usa **Iniciar trabajo**. Estado: `En proceso`.
7. **Responsable:** añade una descripción de la solución y al menos una fotografía. Estado: `Resuelto`.
8. **Administrador:** entra de nuevo y usa **Cerrar reporte**. Estado: `Cerrado`.
9. **Solicitante:** vuelve a entrar y comprueba el estado final, el historial, las fotos y las notificaciones.

Verifica además que un solicitante **no** puede administrar usuarios/asignar reportes, y un responsable **no** puede abrir reportes que no tenga asignados. Las restricciones están validadas en el backend, no solamente ocultas en la interfaz.

## 4. Comandos de calidad

Desde `FixTrack/backend` tras instalar npm:

```bash
npm run check:syntax       # Revisión de sintaxis JS
npm run lint               # ESLint
npm run test:unit          # Jest: reglas del dominio
npm run test:coverage      # Jest: cobertura del dominio (umbral >=80%)
npm test                   # Tests; integración se omite si no se habilita
```

Una prueba de humo de las reglas del dominio se puede ejecutar **sin npm ni MongoDB**, siempre que tengas Node.js:

```bash
npm run test:offline # después de instalar npm, o directamente:
node --test tests/offline-rules.node.cjs tests/offline-ui.node.cjs
```

### Integración con MongoDB (solo BD de pruebas)

Con MongoDB encendido, desde la carpeta `backend`, en una Terminal nueva:

```bash
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/fixtrack_test RUN_INTEGRATION=1 npm run test:integration
```

Este comando usa una base **distinta de la de la aplicación**. Nunca lo apuntes a datos reales. Prueba el flujo registro → asignación → resolución → cierre, las restricciones de rol, fotos y notificaciones.

La carpeta `.github/workflows/quality.yml` automatiza lint, sintaxis y pruebas en GitHub Actions con un MongoDB de servicio. **No implica que la cobertura total del proyecto haya sido medida o aprobada**.

## 5. Estructura

```text
FixTrack/
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   ├── js/app.js
│   └── assets/favicon.svg
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js, server.js
│   │   ├── config/          # Entorno y rutas
│   │   ├── domain/          # Validaciones, permisos y estados
│   │   ├── middleware/      # Autenticación y CSRF
│   │   ├── models/          # MongoDB: User, Report, Notification
│   │   ├── routes/          # API REST
│   │   ├── services/        # Reglas de reportes, archivos, notificaciones
│   │   └── utils/
│   ├── tests/unit, tests/integration, tests/offline-rules.node.cjs
│   ├── scripts/seed-admin.js
│   └── storage/uploads/   # Archivos locales protegidos por la API
├── .github/workflows/quality.yml
├── docs/                  # Requisitos, diseño, API, calidad y pruebas
└── docker-compose.yml
```

## 6. Reglas implementadas

- **Roles:** `solicitante`, `administrador`, `responsable`.
- **Auto-registro:** siempre crea un solicitante. Administradores y responsables solo pueden crearlos los administradores.
- **Reportes:** un solicitante crea y consulta los suyos; un responsable solo consulta los asignados; el administrador ve todos.
- **Estados:** `Pendiente → Asignado → En proceso → Resuelto → Cerrado`.
- **Asignación/reasignación:** solo admin; solo reportes pendientes o asignados.
- **Inicio y solución:** solo responsable asignado. Para resolver exige descripción y evidencia fotográfica.
- **Cierre:** solo admin, desde estado resuelto.
- **Fotografías:** JPG/PNG/WebP validados por firma; máximo 3 de 5 MB por operación. Los archivos privados requieren sesión y permiso sobre el reporte.
- **Notificaciones:** internas, asociadas al solicitante; por asignación, cambio de estado y cierre. Se consultan y marcan como leídas.
- **Seguridad:** hash bcrypt, cookie de sesión HTTP-only y SameSite=Strict, token CSRF para mutaciones, permisos comprobados en backend, rate limit en login/registro, cabeceras Helmet, validación de entrada.

## 7. Alcance y pendientes de validación

Esta implementación **NO** incluye inventarios, proveedores, facturación, compras, GPS, mantenimiento preventivo, chat, WhatsApp ni SMS.

**Decisiones tomadas para hacer ejecutable el proyecto, aún sujetas a aprobación académica:** los solicitantes se registran directamente; administrador crea el resto; administrador cierra reportes; notificaciones dentro de la aplicación; fotografías locales y persistentes. Se puede sustituir la estrategia de archivos por almacenamiento externo si se despliega en más de un servidor.

**Limitaciones conocidas (no ocultar en el reporte):**
- No se han medido todavía disponibilidad >=99%, P95 <2s ni >=90% de éxito con usuarios reales.
- No se ha ejecutado en este entorno la instalación npm ni la integración con MongoDB (requieren acceso al registro npm y a un servidor MongoDB). Verifica localmente con los comandos anteriores.
- Los archivos y MongoDB se guardan por separado: existe un manejo básico de errores y limpieza de archivos, pero un fallo o caída entre operaciones puede dejar archivos huérfanos. Para producción convendría un proceso de reconciliación/almacenamiento transaccional.
- Las notificaciones se guardan en modo *best effort*. Un fallo al crearlas no revierte una actualización ya guardada; se registrará el error en el servidor. Para entrega a producción se recomienda una cola transaccional (*outbox*).
- No se implementaron recuperación de contraseña, correo saliente ni despliegue de alta disponibilidad; no aparecen entre los 11 RF originales.
- La configuración con sesión segura sobre HTTPS requiere configuración de proxy confiable si se despliega detrás de un reverse proxy. No publiques directamente el servidor de desarrollo.
- El umbral de 80% en Jest se aplica a las **reglas del dominio** declaradas críticas inicialmente; no supone 80% de cobertura del backend entero.
- Si MongoDB inicia sobre un puerto diferente, actualiza `MONGODB_URI` en `.env`.

## 8. Documentación y evaluación

Lee `docs/MATRIZ_TRAZABILIDAD.md`, `docs/ARQUITECTURA.md`, `docs/PRUEBAS_Y_CALIDAD.md`, `docs/API.md` y `docs/MANUAL_USUARIO.md`.

Los documentos originales del proyecto se conservan como referencia en `docs/referencias/`. Los informes de aprobación de requisitos e inspección formal del diseño deben reflejar reuniones, decisiones, firmas y evidencia **reales**, no generadas automáticamente.

---

**Proyecto académico FixTrack.** Antes de entregar, ejecuta las pruebas locales, registra capturas y documenta los resultados reales en el reporte de calidad.
