
# Arquitectura de FixTrack - Etapa 3

## 3.1. Diseño arquitectónico

FixTrack utiliza una arquitectura cliente-servidor con separación entre la interfaz, la lógica del negocio y el almacenamiento de información.

Tecnologías utilizadas:

- Frontend: HTML, CSS y JavaScript.
- Backend: Node.js y Express.
- Base de datos: MongoDB.
- Almacenamiento de fotografías: archivos privados en el servidor.
- Control de versiones: Git y GitHub.
- Pruebas automatizadas: Jest y GitHub Actions.

### Diagrama de contexto

```mermaid
flowchart TB
    S[Solicitante] <--> F[FixTrack]
    A[Administrador] <--> F
    M[Responsable de mantenimiento] <--> F
```

### Diagrama de contenedores

```mermaid
flowchart LR
    U[Usuario] --> W[Frontend HTML CSS JS]
    W --> API[Backend Node.js Express]
    API --> DB[(MongoDB)]
    API --> FS[(Fotografías privadas)]
```

### Diagrama de componentes

```mermaid
flowchart TB
    R[Rutas REST] --> A[Autenticación y permisos]
    R --> S[Servicio de reportes]
    R --> U[Gestión de usuarios]
    R --> N[Notificaciones]
    R --> F[Gestión de fotografías]
    S --> DB[(MongoDB)]
    U --> DB
    N --> DB
    F --> FS[(Archivos)]
```

## 3.2. Decisiones arquitectónicas

| ADR | Decisión | Justificación |
|---|---|---|
| ADR-01 | Arquitectura cliente-servidor y monolito modular | Facilita el desarrollo y mantenimiento. |
| ADR-02 | API REST | Permite separar frontend y backend. |
| ADR-03 | MongoDB y archivos privados | Facilita la persistencia de reportes y fotografías. |
| ADR-04 | Autenticación, bcrypt y RBAC | Protege las cuentas y controla los permisos. |
| ADR-05 | Máquina de estados y notificaciones | Controla el seguimiento de los reportes. |
| ADR-06 | Jest, ESLint y GitHub Actions | Automatiza las verificaciones de calidad. |

## 3.3. Escenarios de atributos de calidad

| ID | Atributo | Evidencia obtenida | Estado |
|---|---|---|---|
| EAC-01 | Rendimiento | P95 de 68.7 ms y 31.9 ms | Cumple en prueba local |
| EAC-02 | Disponibilidad | 100 % durante 3 minutos | Observación local favorable |
| EAC-03 | Usabilidad | 1 participante completó la tarea en 3 minutos sin ayuda | Evaluación limitada |
| EAC-04 | Seguridad | Permisos por rol y accesos no autorizados verificados | Verificado en pruebas |
| EAC-05 | Confiabilidad | Restauración de 11 documentos y 48 fotografías | Recuperación verificada; faltan fallos controlados |
| EAC-06 | Calidad funcional | Validación de campos mediante pruebas | Verificado en pruebas |
| EAC-07 | Mantenibilidad | 100 % de cobertura de líneas en rules.js | Cumple en componente crítico |
| EAC-08 | Seguridad | 3 contraseñas con hash bcrypt y ninguna en texto plano | Verificado |
| EAC-09 | Adecuación funcional | 49 pruebas automatizadas aprobadas y flujo completo | Verificado en el alcance probado |
| EAC-10 | Calidad del código | ESLint sin errores ni advertencias | Verificado |

Las mediciones corresponden al entorno local y a los componentes evaluados. No representan resultados de producción.

## 3.4. Revisión del diseño

Se reunió evidencia técnica para revisar la correspondencia entre la arquitectura, los requisitos y el sistema implementado.

La revisión toma como referencia el checklist original de 26 criterios basado en ISO/IEC 25010.

### Checklist de inspección

Los estados siguientes indican si existe evidencia suficiente para realizar la revisión. No equivalen todavía a una aprobación formal de cada criterio.

| ID | Criterio resumido | Evidencia o situación |
|---|---|---|
| AF-01 | Arquitectura contempla los 11 RF | Matriz de trazabilidad y componentes |
| AF-02 | Registro, asignación, seguimiento y cierre | Flujo funcional probado |
| AF-03 | Responsabilidades diferenciadas por rol | Pruebas y diagrama de contexto |
| AF-04 | Validaciones y reglas de negocio | Pruebas unitarias y de integración |
| SEG-01 | Autenticación | Registro e inicio de sesión probados |
| SEG-02 | Autorización mediante roles | Pruebas de permisos aprobadas |
| SEG-03 | Protección de contraseñas | 3 hashes bcrypt comprobados |
| SEG-04 | Validación en el backend | Pruebas de API y accesos no autorizados |
| CONF-01 | Manejo de errores de almacenamiento | Falta verificar fallos controlados |
| CONF-02 | Conservación de datos | Respaldo y restauración comprobados |
| CONF-03 | Consistencia entre reportes, archivos y notificaciones | Falta evaluar fallos entre operaciones |
| CONF-04 | Evaluación de disponibilidad | Medición local de 3 minutos; falta ampliar periodo |
| REN-01 | Comunicación entre componentes | Arquitectura cliente-servidor documentada |
| REN-02 | Evaluación de P95 | Dos endpoints medidos |
| REN-03 | Efectos de consultas y almacenamiento | Falta evaluación con mayor carga |
| USA-01 | Interfaces para los tres roles | Interfaz y roles probados |
| USA-02 | Flujo de creación de reportes | Creación funcional comprobada |
| USA-03 | Meta de 90 % de usuarios sin ayuda | Solo un participante evaluado |
| MAN-01 | Separación de capas | Frontend, servicios y persistencia |
| MAN-02 | Responsabilidades de módulos | Arquitectura modular documentada |
| MAN-03 | Pruebas sobre componentes críticos | Jest y cobertura de rules.js |
| MAN-04 | Análisis estático e integración continua | ESLint y GitHub Actions aprobados |
| ARQ-01 | Coherencia de diagramas C4 | Diagramas disponibles para revisión |
| ARQ-02 | Coherencia de los seis ADR | Decisiones documentadas para revisión |
| ARQ-03 | Relación entre escenarios y componentes | Matriz EAC disponible; faltan algunas validaciones |
| ARQ-04 | Respeto del alcance | Funcionalidades y exclusiones documentadas |

**Total:** 26 criterios.

### Observaciones de la revisión preliminar

Se identificaron los siguientes asuntos que requieren atención:

1. Las mediciones de disponibilidad y rendimiento deben ampliarse para representar condiciones de operación más exigentes.
2. La prueba de usabilidad cuenta únicamente con un participante.
3. Deben comprobarse fallos controlados que involucren MongoDB, fotografías y notificaciones.
4. Se recomienda ampliar la cobertura general de pruebas.
5. Debe confirmarse formalmente la coherencia de los diagramas y ADR con el sistema final.

### Resultado

La evidencia recopilada permite comprobar el funcionamiento de las principales decisiones arquitectónicas y realizar una inspección documentada del diseño.

No se declara aprobada la inspección formal de los 26 criterios hasta registrar su evaluación individual, observaciones y aprobación correspondiente.

## 3.5. Conclusión

La arquitectura de FixTrack permitió implementar y verificar las funcionalidades principales del sistema.

Se comprobaron el control de usuarios, la administración de reportes, los cambios de estado, las notificaciones, la protección de contraseñas y las pruebas automatizadas.

También se obtuvieron resultados favorables de rendimiento y recuperación en el entorno local.

Las principales oportunidades de mejora se relacionan con las pruebas de fallos controlados, la ampliación de las mediciones no funcionales y la validación formal del diseño.
