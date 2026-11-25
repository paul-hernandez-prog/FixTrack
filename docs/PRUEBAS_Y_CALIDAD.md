Plan de pruebas y evaluación de calidad - FixTrack
Entorno y evidencia (23/11/2026)
- Node.js 24.13.1, npm 11.8.0, aplicación Node/Express en localhost:3000, MongoDB 8 en Docker local.
- Suite offline: 9/9 aprobadas; Jest unitario: 27/27 aprobadas en tres suites; integración API + fixtrack_test: 13/13 aprobadas.
- rules.js: 100% de sentencias, funciones y líneas; 98.66% de ramas. Métrica de dominio crítico, no cobertura total.
- ESLint: en la ejecución inicial hubo 0 errores y 6 advertencias en archivos generados bajo coverage. El 25/11/2026 se actualizó backend/eslint.config.mjs, y la nueva ejecución de npm run lint terminó con 0 errores y 0 advertencias, según captura de terminal.
- npm run check:syntax: sintaxis verificada.
- GitHub Actions ci.yml: ejecución por push con job pruebas, estado Success, duración 39 s. No se cuenta aún con evidencia de PR revisado.
- SonarQube: análisis anterior documentado con Quality Gate Passed, 0 problemas abiertos tras correcciones y cobertura general 68.4%; no se repitió en la computadora usada para esta etapa.
- Prueba funcional: registro, tres roles, creación, asignación, inicio, resolución con foto y cierre del reporte #A55B04; cuatro notificaciones observadas.
Matriz CP-01 a CP-19
Ver MATRIZ_TRAZABILIDAD.md. Casos CP-01 a CP-03 y CP-05 a CP-11 verificados dentro de su alcance. CP-04 y CP-19 parciales; CP-12, CP-13, CP-14 y CP-16 pendientes de la verificación específica; CP-15, CP-17 y CP-18 verificados en el alcance probado. No se reporta 100% de cobertura de la totalidad de requisitos o seguridad.
Registro de hallazgos (severidad y prioridad)
ID	Tipo	Descripción	Severidad	Prioridad	Estado
OBS-P01	Observación no reproducida	La primera ejecución completa de integración falló; nueva ejecución posterior 13/13 aprobada. Causa no aislada.	Sin defecto confirmado	Baja	Vigilar
OBS-P02	Deuda de tooling resuelta	Se excluyeron los archivos generados en coverage y se reejecutó ESLint con 0 errores y 0 advertencias el 25/11/2026.	Menor	Baja	Cerrada
OBS-P03	Ausencia de medición	P95, disponibilidad, usabilidad y recuperación carecen de ejecución formal.	Riesgo de calidad	Alta	Por medir
OBS-P04	Evidencia incompleta	Inspección formal del diseño, aceptación UAT y respaldo recuperado sin registro firmado.	Riesgo documental	Alta	Por validar


Resultados contra metas
Métrica	Meta	Resultado
Pruebas offline, unitarias, integración	Sin fallos	49/49 ejecuciones aprobadas en tres grupos
ESLint sobre código fuente	0 errores críticos	0 errores y 0 advertencias (ejecución del 25/11/2026)
Cobertura del módulo crítico rules.js	>=80%	100% líneas, 98.66% ramas
Cobertura global de SonarQube	Indicador de seguimiento (diferente de RNF-07)	68.4% en análisis anterior; sin repetición
P95 de operaciones principales	<2 s	Por medir; proponer misma carga y entorno para reproducibilidad
Disponibilidad	>=99% en ventana definida	Por medir (3 minutos no prueban disponibilidad histórica)
Éxito de usuarios sin ayuda	>=90%	Por realizar con participantes reales
Confiabilidad RNF-05	0 pérdidas de información persistida	Por prueba de fallos controlados
Autorización por rol	100% de casos previstos ejecutados aprobados	Suites de autorización aprobadas; no auditoría exhaustiva


Métricas de proceso
- Lead time: medir duración entre apertura y cierre de una tarea (Issue o PR) con evidencia de fechas. No hay datos históricos homogéneos; no inventar un número.
- Defect escape rate: no calculable sin liberación a producción y un denominador de defectos clasificados. No escribir 0% sin datos.
- Densidad de defectos: requiere número de defectos confirmados y KLOC auditadas, y fecha/versión del código; no calcular sobre observaciones documentales.
- Mantenibilidad: SonarQube anterior calificó A y 0 hallazgos abiertos; no equivale a un índice numérico de mantenibilidad calculado.
Checklist interna inspirada en ISO 9001 (no certificación)
Ítem	Evidencia	Estado
Requisitos y casos enlazados	RTM RF/RNF ↔ CP	Documentado
Revisión técnica del diseño	C4, 6 ADR, escenarios de calidad	Documentado; acta formal pendiente
Cambios en repositorio	GitHub y ejecución CI	Comprobado; revisión por PR pendiente
Pruebas unitarias/integración	Capturas del 23/11/2026	Comprobado
Gestión de hallazgos	Registro OBS-P01..P04	Documentado; Issues aún no creados
RNF medidos	P95/disponibilidad/usabilidad/recuperación	Pendiente
Aceptación formal	Acta UAT	Pendiente


Criterio de salida de CI
El workflow ci.yml contiene sintaxis, ESLint, pruebas offline, unitarias e integración. Un error en uno de los comandos detiene el job. El umbral >=80% aplica a la medición configurada de Jest. Para afirmar que también se aplicó como gate en un Pull Request, hay que crear y revisar uno y conservar la captura.
Evidencia adicional del 25/11/2026
- Captura en VS Code donde npm run lint finaliza sin advertencias y npm run check:syntax muestra «Sintaxis JavaScript verificada». Esta verificación es posterior a la ejecución inicial con 6 advertencias.
- La corrección de ESLint no cambia la cobertura ni demuestra que se hayan realizado pruebas de rendimiento, disponibilidad, recuperación, usabilidad o UAT.
Próximas ejecuciones
Ver PLAN_EVIDENCIAS_PENDIENTES.md. No firmar ni afirmar resultados no ejecutados.