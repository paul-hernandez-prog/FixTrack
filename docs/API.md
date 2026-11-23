# API REST de FixTrack

**Base URL local:** `http://localhost:3000/api`

Sesión con cookie `fixtrack.sid` (`HttpOnly`, `SameSite=Strict`). Antes de enviar una mutación solicita `GET /auth/me` y utiliza el `csrfToken` devuelto en la cabecera `X-CSRF-Token`. Después de iniciar sesión utiliza el **nuevo** token de la respuesta `/auth/login`.

Las respuestas erróneas siguen `{ "error": "Mensaje en español" }`, con HTTP 400, 401, 403, 404, 409, 413 o 500. El formulario web ya maneja las cabeceras automáticamente.

## Autenticación

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Comprobación de que Express responde, no garantiza MongoDB. |
| GET | `/auth/me` | Público | Usuario autenticado o null, token CSRF de sesión. |
| POST | `/auth/register` | Público | `{name,email,password}`; crea solo solicitante. |
| POST | `/auth/login` | Público | `{email,password}`; devuelve `{user,csrfToken}`. |
| POST | `/auth/logout` | Autenticado | Destruye la sesión. |

## Usuarios

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/users` | Administrador | Lista 200 usuarios; opcional `?role=responsable`. |
| POST | `/users` | Administrador | Crea usuario `{name,email,password,role}`. |

## Reportes

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/reports/stats` | Autenticado | Conteos por estado para ámbito visible. |
| GET | `/reports` | Autenticado | Lista con `status`, `priority`, `search`, `page`. |
| POST | `/reports` | Solicitante | `multipart/form-data`: `title`, `description`, `location`, `category`, `priority`, `photos` (0 a 3). |
| GET | `/reports/:id` | Autorizado | Detalle, historial, archivos y solución. |
| PATCH | `/reports/:id/assign` | Administrador | `{technicianId}`; pendiente o asignado. |
| PATCH | `/reports/:id/status` | Técnico asignado o administrador | `{status:"En proceso"}` solo técnico asignado; `{status:"Cerrado"}` solo admin para resuelto. |
| POST | `/reports/:id/resolve` | Técnico asignado | `multipart/form-data`: `description`, `photos` (1 a 3), solo en proceso. |
| GET | `/files/:name` | Autorizado | Devuelve foto privada solo con permiso sobre reporte. |

## Notificaciones

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/notifications` | Autenticado | Últimas 50 del usuario y total de no leídas. |
| PATCH | `/notifications/:id/read` | Propietario | Marca una como leída. |
| PATCH | `/notifications/read-all` | Propietario | Marca todas como leídas. |

## Modelo de datos

- `users`: `name`, `email`, `passwordHash` (no se serializa), `role`, `active`, fechas.
- `reports`: datos obligatorios, `author`, `assignedTo`, `status`, `photos`, `solution`, `statusHistory`, `closedAt`, fechas.
- `notifications`: `user`, `report`, `type`, `message`, `read`, fechas.
- `sessions`: sesiones almacenadas por `connect-mongo`.

**Limitaciones documentadas:** sin endpoints para eliminar o editar reportes, sin cambio de contraseña y sin correo electrónico; ninguna de estas capacidades aparece en los 11 RF del documento original.
