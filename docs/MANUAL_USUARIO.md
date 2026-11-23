# Manual de usuario · FixTrack

## Acceso

Abre `http://localhost:3000` con el servidor encendido. Inicia sesión con correo y contraseña. Un usuario nuevo que será solicitante puede presionar **Regístrate aquí**. Los usuarios técnicos y administradores se crean desde la sección **Usuarios** de un administrador.

## Solicitante

1. En el **Panel principal**, selecciona **Nuevo reporte**.
2. Completa título, descripción, ubicación, categoría y prioridad. Puedes adjuntar hasta tres fotos JPG, PNG o WebP de 5 MB cada una.
3. Selecciona **Registrar reporte**. El estado inicial es **Pendiente**.
4. En **Reportes** consulta el avance y abre un reporte para ver su historial, fotografías y solución.
5. En **Notificaciones** consulta asignaciones y cambios de estado; puedes marcar avisos como leídos.

## Administrador

1. Accede a **Usuarios** y crea por lo menos un **Responsable de mantenimiento**.
2. En **Reportes** abre un reporte Pendiente y elige **Asignar responsable**.
3. La asignación cambia su estado a **Asignado** y notifica al solicitante.
4. Una vez que el técnico lo marque **Resuelto** con evidencia, el administrador puede **Cerrar reporte**.
5. Puede filtrar reportes por estado, prioridad y buscar por título o ubicación.

## Responsable de mantenimiento

1. En **Reportes**, únicamente verás los reportes asignados a tu cuenta.
2. Abre un reporte **Asignado** y presiona **Iniciar trabajo**. Cambiará a **En proceso**.
3. Cuando termines, escribe la descripción de la solución y adjunta al menos una foto.
4. Presiona **Marcar como resuelto**. El solicitante recibirá una notificación. El cierre final corresponde al administrador.

## Estados

`Pendiente → Asignado → En proceso → Resuelto → Cerrado`

Un reporte asignado puede ser reasignado por un administrador antes de comenzar el trabajo. No se permiten saltos de estados ni modificaciones por usuarios sin permiso.

## Problemas frecuentes

- **La página no carga:** comprueba que `npm run dev` sigue ejecutándose y abre `localhost:3000`.
- **Error de MongoDB:** abre Docker Desktop y ejecuta `docker compose up -d` desde la carpeta raíz.
- **No aparece un reporte:** comprueba que has entrado con el rol y cuenta adecuados; cada solicitante solo ve sus propios reportes y cada responsable los asignados.
- **Archivo rechazado:** usa JPG, PNG o WebP válido, máximo 5 MB por foto y 3 fotos por operación.
- **Permisos insuficientes:** consulta al administrador; las acciones están restringidas según el rol.
- **Token de seguridad inválido:** recarga la página y vuelve a iniciar sesión si es necesario.
