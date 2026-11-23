# Arquitectura de FixTrack · etapa 3

## 3.1 Modelo C4 (representación simplificada)

### Contexto
```mermaid
flowchart TB
  S[Solicitante] <--> F[FixTrack]
  A[Administrador] <--> F
  M[Responsable de mantenimiento] <--> F
```

### Contenedores
```mermaid
flowchart LR
  U[Usuarios en navegador] <--> W[Frontend: HTML/CSS/JS]
  W <-->|HTTP JSON, cookies, imágenes| API[Backend: Node.js + Express]
  API <--> M[(MongoDB)]
  API <--> F[(Archivos persistentes privados)]
```

### Componentes backend
```mermaid
flowchart TB
  C[Rutas / controladores REST] --> A[Autenticación y permisos]
  C --> R[Servicio de reportes y transiciones]
  C --> U[Usuarios]
  C --> N[Notificaciones]
  C --> F[Almacenamiento de evidencias]
  R --> DB[(MongoDB)]
  U --> DB
  N --> DB
  F --> FS[(Archivos)]
```

## 3.2 Decisiones arquitectónicas resumidas

| ADR | Decisión | Motivo |
|---|---|---|
| ADR-01 | Cliente-servidor y monolito modular | Fácil desarrollo, mantenimiento y pruebas. |
| ADR-02 | API REST JSON | Permite separar frontend de backend y probar endpoints. |
| ADR-03 | MongoDB + archivos privados persistentes | Documentos flexibles con fotos separadas. |
| ADR-04 | Sesiones seguras, bcrypt y RBAC | Protección de datos y acciones según rol. |
| ADR-05 | Máquina de estados + notificaciones internas | Evita estados inconsistentes, informa los cambios. |
| ADR-06 | ESLint + Jest + Supertest + GitHub Actions | Análisis estático y pruebas repetibles. |

## 3.3 Escenarios de atributos de calidad

| Escenario | Situación | Respuesta/medida esperada | Estado |
|---|---|---|---|
| EAC-01 | Varios usuarios consultan y registran reportes | P95 <2 s en carga representativa | Por medir |
| EAC-02 | Se solicita acceso en periodo operativo | Disponibilidad >=99% | Por medir |
| EAC-03 | Un usuario nuevo crea un reporte | >=90% completa sin ayuda | Por medir |
| EAC-04 | Solicitante intenta asignar responsable | Bloqueo en backend, 100% casos de permisos | Implementado, por verificar |
| EAC-05 | Falla almacenamiento durante operación | Datos previos sin pérdidas | Por probar con fallos controlados |
| EAC-06 | Faltan campos requeridos | 100% campos validados | Implementado, por verificar |
| EAC-07 | Se cambia servicio crítico | >=80% cobertura unitaria del dominio crítico | Por medir |
| EAC-08 | Se registra contraseña | Hash seguro, no texto plano | Implementado, por verificar |
| EAC-09 | Se realizan RF-01 a RF-11 | >=95% casos funcionales aprobados | Por ejecutar |
| EAC-10 | Se integra código | 0 hallazgos clasificados críticos | Por ejecutar lint |

## 3.4 Inspección de diseño (estado real)

Se preparó un checklist de **26 puntos** en la conversación previa que debe aplicarse formalmente y documentar los resultados reales. Aspectos por validar: permisos de cada rol, transiciones, almacenamiento de fotos, notificaciones, entorno y carga de las pruebas, componentes críticos y definición de hallazgos críticos. Esta implementación adoptó las reglas documentadas en README como **decisiones para poder ejecutar el código**, no como aprobaciones de stakeholders.
