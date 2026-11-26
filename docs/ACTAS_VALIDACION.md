
# Actas de validación - FixTrack

**Proyecto:** FixTrack - Sistema de Reportes y Mantenimiento

**Materia:** Calidad de Software

**Integrantes:**
- Ignacio Cázares Bocanegra
- Jesús Paul Hernández de la Torre

## 1. Aprobación de requisitos

### Objetivo

Revisar que los 11 requisitos funcionales y los 8 no funcionales correspondan al alcance del sistema y puedan verificarse mediante pruebas.

### Decisiones implementadas

| Aspecto | Decisión |
|---|---|
| Registro | Los solicitantes pueden registrarse directamente. |
| Administración | El administrador crea responsables de mantenimiento. |
| Asignación | Solo el administrador asigna reportes. |
| Estados | Pendiente, Asignado, En proceso, Resuelto y Cerrado. |
| Cierre | El administrador cierra los reportes resueltos. |
| Notificaciones | Se muestran dentro de la aplicación. |
| Fotografías | Se almacenan en el servidor con acceso protegido. |

### Resultados de la verificación técnica

**Fecha:** 25 de noviembre de 2026.

**Requisitos revisados:** RF-01 a RF-11 y RNF-01 a RNF-08.

**Resultados obtenidos:**

- Los 11 requisitos funcionales cuentan con pruebas automatizadas y evidencia del funcionamiento principal.
- Se aprobaron 49 pruebas automatizadas: 9 offline, 27 unitarias y 13 de integración.
- El rendimiento P95 fue de 68.7 ms y 31.9 ms en las dos operaciones evaluadas.
- La disponibilidad observada fue del 100 % durante una prueba local de 3 minutos.
- Un participante completó una prueba de usabilidad sin ayuda en 3 minutos.
- Se comprobaron restricciones de acceso, protección CSRF y almacenamiento de contraseñas mediante bcrypt.
- Se restauraron correctamente 11 documentos de MongoDB y 48 archivos de fotografías.
- La cobertura de líneas del módulo rules.js alcanzó el 100 %.

**Observaciones:**

Las mediciones de disponibilidad y usabilidad se realizaron en periodos y muestras limitadas. Se recomienda ampliar estas evaluaciones.

**Resultado:** Verificación técnica favorable de las funcionalidades evaluadas.

**Aprobación formal de requisitos:** Pendiente de confirmación.

## 2. Inspección del diseño

### Objetivo

Verificar que la arquitectura y las decisiones técnicas correspondan a los requisitos de FixTrack.

### Elementos por revisar

| Elemento | Verificación requerida |
|---|---|
| Arquitectura C4 | Comparar los diagramas con el sistema implementado. |
| Frontend | Revisar su comunicación con el backend. |
| Backend | Revisar rutas, servicios y validaciones. |
| MongoDB | Verificar modelos y persistencia. |
| Seguridad | Revisar autenticación y permisos. |
| ADR | Revisar las seis decisiones arquitectónicas. |
| Atributos de calidad | Comparar los escenarios con las pruebas disponibles. |
| Mantenibilidad | Revisar organización y calidad del código. |

También deberá completarse la checklist de 26 criterios incluida en el informe de diseño original, registrando cumplimiento, observaciones y acciones correctivas.


### Resultado de la revisión preliminar

**Fecha de actualización:** 25 de noviembre de 2026.

**Criterios considerados:** 26.

Se compararon los criterios de diseño con las evidencias técnicas recopiladas durante el desarrollo de FixTrack.

| Categoría | Criterios | Con evidencia preliminar | Requieren revisión adicional |
|---|---:|---:|---:|
| Adecuación funcional | 4 | 4 | 0 |
| Seguridad | 4 | 4 | 0 |
| Confiabilidad | 4 | 2 | 2 |
| Rendimiento | 3 | 2 | 1 |
| Usabilidad | 3 | 2 | 1 |
| Mantenibilidad | 4 | 4 | 0 |
| Arquitectura y trazabilidad | 4 | 1 | 3 |
| **Total** | **26** | **19** | **7** |

Los 19 criterios con evidencia preliminar no equivalen a 19 aprobaciones formales.

### Aspectos pendientes

- CONF-01: Comprobar errores controlados de almacenamiento.
- CONF-03: Evaluar fallos entre reportes, fotografías y notificaciones.
- REN-03: Ampliar las pruebas de rendimiento bajo mayor carga.
- USA-03: Ampliar la evaluación de usabilidad.
- ARQ-01: Confirmar la coherencia de los tres diagramas C4.
- ARQ-02: Confirmar la consistencia de los seis ADR.
- ARQ-03: Revisar la relación entre los escenarios de calidad y los componentes.

### Conclusión

La evidencia disponible respalda las principales decisiones de diseño de FixTrack.

Se comprobaron funcionalidades, restricciones de seguridad, pruebas automatizadas, recuperación de información y resultados de rendimiento local.

La inspección formal de los 26 criterios todavía requiere registrar la evaluación definitiva y la aprobación correspondiente.

## 3. Aceptación del sistema (UAT)

### Objetivo

Comprobar que FixTrack satisface las necesidades principales de sus usuarios mediante una validación funcional.

### Casos de aceptación

| Caso | Resultado esperado |
|---|---|
| Registro | Crear una cuenta de solicitante. |
| Inicio de sesión | Acceder con credenciales válidas. |
| Creación | Registrar un reporte con sus datos. |
| Asignación | Asignar un responsable. |
| Seguimiento | Consultar el estado del reporte. |
| Resolución | Registrar una solución con evidencia. |
| Cierre | Cerrar un reporte resuelto. |
| Notificaciones | Consultar cambios importantes. |
| Seguridad | Impedir acciones sin autorización. |

El flujo principal fue probado durante el desarrollo. La aceptación formal por parte de un representante todavía está pendiente.

### Registro de aceptación

- Fecha de registro: 25 de noviembre de 2026.
- Participantes: 1 evaluador.
- Preguntas de evaluación: 4.
- Respuestas afirmativas: 4.
- Respuestas negativas: 0.
- Observaciones: Ninguna.
- Resultado general: Evaluación favorable.

El participante confirmó que FixTrack permite registrar
y consultar reportes, que el proceso de mantenimiento
es comprensible y que el sistema cumple su objetivo.

También consideró adecuado el funcionamiento mostrado
para una entrega académica.

La evaluación obtuvo cuatro respuestas positivas de
cuatro posibles.

Esta validación corresponde a una evaluación académica
con un participante. La aprobación formal firmada por
un cliente o representante autorizado sigue pendiente.


### Aprobación

**Nombre del representante:** Pendiente.

**Firma o confirmación:** Pendiente.

**Fecha:** Pendiente.

El sistema solo se considerará aceptado formalmente cuando se realice la revisión y se registre su resultado.
