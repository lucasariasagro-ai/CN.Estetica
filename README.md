# CN Estética

App web (PWA) para **Camila Nuñez – Cosmetología & Estética**.

- Ficha por clienta (datos, alergias, notas)
- Historial de tratamientos
- Avisos de nuevo turno (1, 2, 3 o 4 semanas) con notificación
- Agenda de turnos con recordatorio, exportable al calendario del celular (.ics)
- Botón de WhatsApp directo
- Copia de seguridad (exportar / importar)

HTML + CSS + JS puro. Los datos se guardan en el dispositivo (localStorage).

## Publicar con GitHub Pages

1. Crear un repositorio nuevo (ej. `cn-estetica`).
2. Subir todos los archivos a la raíz del repo.
3. En **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, carpeta `/ (root)`.
4. Abrir `https://TU-USUARIO.github.io/cn-estetica/`.

## Instalar en el celular

- **Android (Chrome):** menú ⋮ → *Instalar app* / *Agregar a pantalla de inicio*.
- **iPhone (Safari):** compartir → *Agregar a inicio*. Las notificaciones en iPhone solo funcionan con la app instalada (iOS 16.4+).

Luego entrar a ⚙ → **Activar** notificaciones.

## Sobre las notificaciones

Al ser una app sin servidor, las notificaciones se disparan mientras la app está abierta o en segundo plano. Si el celular cierra la app, pueden no llegar. Para recordatorios garantizados, usá el botón 📅 de cada turno: lo agrega al calendario del teléfono con alarma.

Para notificaciones push reales con la app cerrada hace falta un backend (por ejemplo Firebase Cloud Messaging).

## Teléfonos

Cargar sin 0 ni 15 (ej. `2984123456`). Se arma el enlace de WhatsApp con +54 9.
