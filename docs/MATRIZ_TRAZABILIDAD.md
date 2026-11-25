Matriz de trazabilidad de FixTrack - corte 25/11/2026
RF-01 a RF-11 y RNF-01 a RNF-08 corresponden a la propuesta académica. Esta matriz sustituye los estados iniciales "Pendiente" del reporte de planificación, pero no implica aprobación formal de un cliente. Las 49 pruebas corresponden a ejecuciones en tres grupos (9 offline + 27 unitarias + 13 integración), no a 49 requisitos diferentes. Evidencia manual: reporte #A55B04 (Fuga de gas), con tres roles, historial y notificaciones.
ID	Caso	Estado verificable	Evidencia o límite
RF-01	CP-01	Verificado en escenario	Solicitante, administrador y técnico; registro y creación de roles; integración
RF-02	CP-02	Verificado	Reporte creado en Pendiente; integración
RF-03	CP-03	Verificado en casos ejecutados	Campos del reporte y validación; integración
RF-04	CP-04	Parcial	Prueba integrada con foto; falta probar manualmente acceso a archivo original por usuarios no autorizados
RF-05	CP-05	Verificado	Vista del administrador
RF-06	CP-06	Verificado	Asignación de Técnico Prueba y registro en historial
RF-07	CP-07	Verificado	Transiciones del técnico, limitación por rol
RF-08	CP-08	Verificado	Consulta de historial y estado final por solicitante
RF-09	CP-09	Verificado	Solución y foto visible en reporte
RF-10	CP-10	Verificado	Cuatro notificaciones internas (asignación, inicio, resolución y cierre)
RF-11	CP-11	Verificado	Cierre por administrador tras Resuelto
RNF-01	CP-12	Por medir	Meta P95 menor a 2 segundos en operaciones principales; sin resultado medido
RNF-02	CP-13	Por medir	Meta >=99% en un periodo documentado; sin serie de monitoreo válida
RNF-03	CP-14	Por validar con usuarios	Meta >=90% de participantes que crean reporte sin ayuda; sin muestra real
RNF-04	CP-15	Verificado en casos ejecutados	Escenarios automáticos de autorización aprobados; sin auditoría exhaustiva de seguridad
RNF-05	CP-16	Por ejecutar	Error controlado y conservación de registros ya persistidos; respaldo/restauración aparte
RNF-06	CP-17	Verificado en casos ejecutados	Pruebas de validación de campos; no equivale a prueba exhaustiva de cada entrada
RNF-07	CP-18	Verificado para dominio crítico definido	rules.js: 100% líneas y 98.66% ramas; no equivale a cobertura total del backend
RNF-08	CP-19	Parcial	Uso de bcrypt en código; falta evidencia directa de passwordHash de un usuario de prueba en MongoDB


Decisiones observadas en la implementación
- OBS-01: autorregistro crea solicitantes; solo administrador crea técnicos y administradores.
- OBS-02: el administrador cierra reportes resueltos.
- OBS-03: estados Pendiente → Asignado → En proceso → Resuelto → Cerrado.
- OBS-04: notificaciones internas por cambios y cierre; se consultan desde la interfaz.
- OBS-05: JPG/PNG/WebP; hasta 3 imágenes de máximo 5 MB por operación.
- OBS-06: el solicitante selecciona prioridad al crear; no hay edición general de reportes.
- OBS-07: pendiente definir entorno, carga y endpoints para el P95 (propuesta en PLAN_EVIDENCIAS_PENDIENTES.md).
- OBS-08: pendiente acordar ventana y frecuencia de monitoreo para disponibilidad.
- OBS-09: inicialmente Jest mide reglas de dominio (src/domain/**/*.js) como componente crítico; cobertura global distinta.
Validación de requisitos: pendiente firma/revisión real del equipo y representante académico o usuario. Usar ACTAS_PARA_VALIDACION.md; no registrar aprobación retroactiva.