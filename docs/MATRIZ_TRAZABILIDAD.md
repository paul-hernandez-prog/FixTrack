# Matriz RTM y criterios de aceptación de FixTrack

**Estado de la implementación:** Código incluido. **Estado de verificación:** No se presume aprobado hasta ejecutar cada caso en una instalación real.

| ID | Descripción | Implementación | Prueba prevista | Criterio de aceptación |
|---|---|---|---|---|
| RF-01 | Registrar usuarios y asignar roles | `routes/auth.js`, `routes/users.js` | CP-01 | Registro y rol permitido; autorregistro limitado a solicitante. |
| RF-02 | Crear reporte | `routes/reports.js` POST | CP-02 | Reporte persistido en estado Pendiente. |
| RF-03 | Título, descripción, ubicación, categoría y prioridad | `domain/rules.js`, `models/Report.js` | CP-03 | Cinco campos persistidos y validados. |
| RF-04 | Adjuntar fotografías | `services/files.js` | CP-04 | Fotografías del reporte almacenadas y accesibles con autorización. |
| RF-05 | Administrador consulta reportes | `routes/reports.js` GET | CP-05 | Administrador puede ver todos los reportes. |
| RF-06 | Asignar responsable | `routes/reports.js` PATCH /assign | CP-06 | Solo admin asigna usuario con rol responsable. |
| RF-07 | Responsable modifica estado | `routes/reports.js`, `domain/rules.js` | CP-07 | Solo técnico asignado inicia o resuelve; flujo válido. |
| RF-08 | Consultar estado y avance | GET /reports/:id | CP-08 | Estado, historial y solución visibles para usuarios autorizados. |
| RF-09 | Adjuntar descripción y evidencia de solución | POST /reports/:id/resolve | CP-09 | Descripción no vacía y al menos una imagen al resolver. |
| RF-10 | Notificar al solicitante | `services/notify.js`, `routes/notifications.js` | CP-10 | Al asignar o cambiar estado, se genera notificación interna consultable. |
| RF-11 | Cerrar reportes | PATCH /reports/:id/status | CP-11 | Solo administrador cierra un reporte Resuelto. |
| RNF-01 | Rendimiento | Arquitectura API/MongoDB | CP-12 | P95 de operaciones principales < 2 s; **por medir**. |
| RNF-02 | Disponibilidad | Servidor y MongoDB | CP-13 | >=99% en período definido; **por medir**. |
| RNF-03 | Usabilidad | `frontend/` | CP-14 | >=90% de usuarios crean reporte sin ayuda; **por medir**. |
| RNF-04 | Autorización por rol | `middleware/auth.js`, `domain/rules.js` | CP-15 | 100% de pruebas de autorización aprobadas; ejecutar suite. |
| RNF-05 | No perder datos previos durante errores | validación, excepciones y persistencia | CP-16 | Cero pérdidas ante errores controlados; **por medir**. |
| RNF-06 | Validar todos los campos obligatorios | `domain/rules.js` | CP-17 | 100% de campos obligatorios validados; ejecutar suite. |
| RNF-07 | Cobertura unitaria crítica >=80% | `tests/unit/`, `jest.config.cjs` | CP-18 | Cobertura >=80% de funciones del dominio designadas críticas; comprobar reporte Jest. |
| RNF-08 | Contraseñas no en texto plano | `bcryptjs`, `models/User.js` | CP-19 | 0 contraseñas almacenadas en texto plano; comprobar muestras de BD. |

## Estados RTM

- **Implementado en código:** la función está escrita.
- **Verificado:** pruebas ejecutadas y evidencia real registrada.
- **Pendiente de medición:** meta definida, resultado no comprobado.

La matriz anterior **no** afirma que la totalidad de las pruebas se hayan ejecutado. Las rutas y módulos indican dónde se implementa o pretende atender cada requisito.
