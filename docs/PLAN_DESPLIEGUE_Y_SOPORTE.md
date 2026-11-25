
# Plan de Despliegue y Soporte - FixTrack

## 1. Estado del proyecto

Desarrollamos FixTrack utilizando Node.js, Express y MongoDB.

La aplicación se ejecutó correctamente en un entorno local y comprobamos sus principales funcionalidades.

También configuramos GitHub Actions para ejecutar automáticamente las pruebas del sistema.

El proyecto todavía no cuenta con un despliegue público ni con un acuerdo formal de servicio.

## 2. Procedimiento de instalación

Para ejecutar FixTrack necesitamos:

- Node.js 22 o superior.
- Docker Desktop.
- npm.
- El código fuente del proyecto.

Desde la carpeta principal ejecutamos:

```bash
docker compose up -d
cd backend
npm ci
npm start
```

Antes de iniciar, debemos configurar el archivo `.env` a partir de `.env.example`, incluyendo una clave `SESSION_SECRET` segura.

La aplicación queda disponible en:

http://localhost:3000

## 3. Verificación del funcionamiento

Después de iniciar el sistema debemos comprobar:

1. Que MongoDB esté funcionando.
2. Que la aplicación permita iniciar sesión.
3. Que los usuarios puedan consultar sus reportes.
4. Que los permisos correspondan a cada rol.
5. Que las pruebas automatizadas terminen correctamente.

Durante nuestras pruebas comprobamos el funcionamiento del flujo de creación, asignación, resolución y cierre de reportes.

## 4. Estrategia de despliegue

Para una futura publicación del sistema proponemos utilizar una estrategia blue-green.

Esta estrategia consiste en mantener dos versiones de la aplicación:

- Versión actual: sistema que utilizan los usuarios.
- Versión nueva: sistema actualizado que se verifica antes de publicarse.

Primero se prueba la nueva versión y después se cambia el tráfico hacia ella.

Esta estrategia está propuesta, pero todavía no se ha implementado.

## 5. Plan de rollback

En caso de detectar problemas después de una actualización, el procedimiento propuesto será:

1. Identificar el error y registrar la incidencia.
2. Detener el despliegue de la nueva versión.
3. Regresar a la versión anterior del código.
4. Comprobar que MongoDB conserve los datos.
5. Ejecutar pruebas de funcionamiento.
6. Documentar el incidente y su solución.

Antes de realizar cambios importantes deberán prepararse respaldos de la base de datos y de las fotografías almacenadas.

La restauración de esos respaldos deberá comprobarse en un entorno de pruebas.

## 6. Documentación técnica

El proyecto cuenta con documentación sobre:

- Instalación y configuración.
- Arquitectura del sistema.
- Requisitos funcionales y no funcionales.
- API del backend.
- Manual de usuario.
- Pruebas y calidad del software.

Estos documentos se mantienen en la carpeta `docs`.

## 7. Procedimiento de soporte

Cuando se detecte un problema en FixTrack, se propone seguir este procedimiento:

1. Registrar el problema en GitHub Issues.
2. Indicar su gravedad y prioridad.
3. Asignar un responsable.
4. Reproducir y corregir el error.
5. Ejecutar las pruebas correspondientes.
6. Revisar los cambios mediante GitHub.
7. Documentar la solución.

## 8. Acuerdo de nivel de servicio (SLA)

Para una futura operación proponemos clasificar los problemas de la siguiente manera:

| Prioridad | Ejemplo | Objetivo de primera respuesta |
|---|---|---|
| Crítica | Sistema completamente inaccesible | 4 horas hábiles |
| Alta | Funcionalidad principal no disponible | 1 día hábil |
| Media | Problema que permite continuar trabajando | 2 días hábiles |
| Baja | Mejora visual o inconveniente menor | 5 días hábiles |

Estos tiempos son propuestas para un posible servicio de soporte y no constituyen un SLA firmado.

## 9. Entrega del sistema

Para una entrega formal deberán proporcionarse:

- Código fuente actualizado.
- Documentación técnica.
- Manual de usuario.
- Resultados de las pruebas.
- Instrucciones de instalación.
- Registro de problemas conocidos.
- Acta de aceptación del sistema.

La aceptación formal deberá registrarse con una persona responsable de validar el proyecto.
