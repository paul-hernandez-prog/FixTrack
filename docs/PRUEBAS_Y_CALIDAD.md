# Plan de pruebas y evidencia de calidad

La implementación incluye pruebas unitarias, pruebas de integración preparadas, ESLint y CI. **No afirmar que los RNF han sido satisfechos antes de medirlos.**

## Entorno propuesto
- Node.js 22, Express 5, MongoDB local/Docker.
- Jest para unitarias, Supertest para API, ESLint y GitHub Actions.
- JMeter para rendimiento, monitoreo de salud/operación para disponibilidad, prueba guiada con usuarios para usabilidad.
- BD de pruebas: `fixtrack_test` separada de `fixtrack`.

## Pruebas funcionales (ejecutar y adjuntar evidencia)

| Caso | Acción | Resultado esperado | Estado |
|---|---|---|---|
| CP-01 | Registrar solicitante, crear responsable como admin | Roles correctos, hash, sin privilegios extra | Por ejecutar |
| CP-02 | Solicitante crea reporte válido | Queda Pendiente y disponible | Por ejecutar |
| CP-03 | Introducir campos obligatorios inválidos | Error 400; no se crea reporte | Por ejecutar |
| CP-04 | Adjuntar foto válida; abrir desde usuario ajeno | Propietario ve imagen; ajeno recibe 404 | Por ejecutar |
| CP-05 | Administrador consulta reportes | Puede ver reportes de todos | Por ejecutar |
| CP-06 | Admin asigna a responsable | Queda Asignado, responsable visible | Por ejecutar |
| CP-07 | Técnico asignado inicia trabajo | Queda En proceso; otros no pueden | Por ejecutar |
| CP-08 | Consultar historial y estado | Historial en orden y estado correcto | Por ejecutar |
| CP-09 | Resolver con foto y descripción | Queda Resuelto con evidencia | Por ejecutar |
| CP-10 | Generar asignación y cambios | Solicitante recibe notificación interna | Por ejecutar |
| CP-11 | Cerrar como admin desde Resuelto | Queda Cerrado; otros rechazados | Por ejecutar |
| CP-12 | JMeter en registro/listado/API | P95 <2s | Por medir |
| CP-13 | Monitorear durante periodo aprobado | >=99% disponibilidad | Por medir |
| CP-14 | Usuarios crean reporte sin ayuda | >=90% éxito | Por medir |
| CP-15 | Intentar acciones ajenas por rol | 100% denegaciones correctas | Por ejecutar |
| CP-16 | Simular fallos controlados | 0 pérdidas de datos previos | Por ejecutar |
| CP-17 | Validar campos requeridos | 100% campos rechazados si incorrectos | Por ejecutar |
| CP-18 | Jest cobertura dominio crítico | >=80% cobertura | Por medir |
| CP-19 | Revisar passwords almacenadas | Sin texto plano | Por ejecutar |

## Comandos de evidencia

```bash
cd backend
npm run check:syntax
npm run lint
npm run test:coverage
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/fixtrack_test RUN_INTEGRATION=1 npm run test:integration
```

Guardar: captura de terminal, resultado de cada caso, evidencia de permisos y estados, screenshot de `backend/coverage/index.html`, resultados JMeter, mediciones de disponibilidad y acta de aceptación si la hubo.

## Métricas y fórmulas

- **Aprobación funcional (%)** = pruebas aprobadas / pruebas ejecutadas × 100; objetivo >=95%.
- **P95** = percentil 95 de tiempos de respuesta; objetivo <2 segundos.
- **Disponibilidad (%)** = tiempo disponible / periodo total ×100; objetivo >=99%.
- **Usabilidad (%)** = usuarios que completan reporte sin ayuda / participantes ×100; objetivo >=90%.
- **Autorización (%)** = pruebas de permisos aprobadas / ejecutadas ×100; objetivo 100%.
- **Cobertura (%)** = líneas/ramas/funciones cubiertas sobre código crítico; objetivo >=80%.
- **Densidad de defectos** = defectos confirmados / (líneas de código / 1000). Valor objetivo si se acuerda con la profesora.

## Registro de defectos (completar después de pruebas)

| ID | Caso | Descripción | Severidad | Prioridad | Reproducción | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| Pendiente | Pendiente | No se han asentado defectos reales | Pendiente | Pendiente | Pendiente | No evaluado | Pendiente |

## Checklist de inspección de diseño

Se redactó en el apartado 3.4 de la documentación académica previa. No marcar "Cumple" sin revisión real por integrantes y evidencia. Las decisiones de registro, permisos de cierre, carga, infraestructura, imágenes y notificaciones deberán aprobarse antes de considerarse definitivo el diseño.

## Pruebas de usabilidad sugeridas

Se entrega el mismo escenario a por lo menos diez participantes representativos (o tamaño acordado con la profesora): «Crea un reporte de fuga de agua en el baño del edificio A con prioridad Alta». Registrar si completó sin ayuda (sí/no), errores cometidos y tiempo. No inventar respuestas.

## Pruebas de rendimiento sugeridas

Con JMeter sobre entorno autorizado: 1, 5 y 10 usuarios concurrentes, medir `GET /api/reports`, `GET /api/reports/stats` y creación de reporte con cuentas de prueba y token CSRF, registrando percentiles, tasa de errores y throughput. El volumen debe acordarse antes de usar P95 como criterio concluyente. No dirigir pruebas de carga a sistemas externos sin autorización.
