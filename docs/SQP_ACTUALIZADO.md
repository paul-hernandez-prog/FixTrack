
# Plan de Calidad de Software (SQP) - FixTrack

**Versión 2.0 - Pendiente de aprobación del equipo**

## 1. Responsables

El proyecto FixTrack es desarrollado por Ignacio Cázares Bocanegra y Jesús Paul Hernández de la Torre.

Ambos integrantes participan en la implementación, revisión de código, pruebas y documentación del sistema.

## 2. Control de calidad del código

Para mantener la calidad del código establecimos las siguientes actividades:

- Utilizar ESLint para detectar problemas en JavaScript.
- Verificar la sintaxis antes de integrar cambios.
- Utilizar Git y GitHub para controlar versiones.
- Revisar los cambios mediante Pull Requests.
- Ejecutar pruebas automáticas con GitHub Actions.
- Registrar defectos y mejoras en GitHub Issues.

## 3. Pruebas de software

Implementamos diferentes niveles de pruebas:

| Tipo de prueba | Resultado |
|---|---|
| Offline | 9 de 9 aprobadas |
| Unitarias | 27 de 27 aprobadas |
| Integración | 13 de 13 aprobadas |
| Funcionales | Flujo principal verificado |
| ESLint | 0 errores y 0 advertencias |
| Sintaxis JavaScript | Correcta |
| GitHub Actions | Ejecución aprobada |

La cobertura de líneas de rules.js alcanzó el 100 % y la cobertura de ramas el 98.66 %.

Estos resultados corresponden al componente evaluado y no representan la cobertura total del backend.

## 4. Gestión de defectos

Los defectos identificados deberán registrarse con:

- Descripción del problema.
- Severidad y prioridad.
- Pasos para reproducirlo.
- Resultado esperado y observado.
- Responsable de corregirlo.
- Estado de la corrección.

Utilizaremos GitHub Issues para dar seguimiento a los problemas y mejoras.

## 5. Metas de calidad

| Atributo | Meta |
|---|---|
| Rendimiento | P95 menor a 2 segundos |
| Disponibilidad | Al menos 99 % |
| Usabilidad | Al menos 90 % de éxito sin ayuda |
| Seguridad | 100 % de pruebas de autorización aprobadas |
| Confiabilidad | Sin pérdida de información almacenada |
| Mantenibilidad | Cobertura mínima del 80 % en componentes críticos |
| Calidad funcional | Validación de todos los campos obligatorios |

Las metas que todavía no cuentan con mediciones suficientes permanecerán pendientes de validación.

## 6. Integración continua

Configuramos GitHub Actions para ejecutar automáticamente:

- Verificación de sintaxis.
- ESLint.
- Pruebas offline.
- Pruebas unitarias.
- Pruebas de integración con MongoDB.
- Comprobación de cobertura configurada en Jest.

Una ejecución fallida impide considerar aprobado el proceso de integración continua.

## 7. Mejora continua

Para futuras versiones del proyecto consideramos:

- Ampliar la cobertura de pruebas.
- Realizar pruebas de rendimiento.
- Medir la disponibilidad durante un periodo definido.
- Ejecutar pruebas de usabilidad con usuarios.
- Mejorar el proceso de revisión de código.
- Registrar y dar seguimiento a las mejoras en GitHub Issues.

## 8. Validación del plan

Este plan deberá revisarse y aprobarse por los integrantes del equipo.

La aprobación se documentará con su fecha y los acuerdos correspondientes.
