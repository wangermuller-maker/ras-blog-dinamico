# QA-RAS-21 — Difusión por redes sociales

## Instagram — QA-RAS-21.01

- 17/12/2026: al pulsar Instagram en Chrome/Windows, se abrió el selector genérico de compartición del sistema en lugar de Instagram. Instagram no estaba entre las aplicaciones disponibles.
- Corrección: el botón Instagram abre directamente `https://www.instagram.com/` y prepara el texto y enlace en el portapapeles dentro de la acción del usuario. Mensaje de confirmación con opción de volver a copiar; cuadro seleccionable si falla el portapapeles. No publica, envía ni adjunta automáticamente imágenes en Instagram.
- La opción genérica «Compartir…» conserva el selector nativo cuando está disponible.
- Prueba pendiente: acceder desde un informe publicado, confirmar apertura de Instagram, copiar/pegar en un chat propio si la interfaz lo admite o revisar un borrador sin publicarlo, comprobar el enlace/imagen según la modalidad y decidir mejoras posteriores. Evitar difusión a terceros durante QA.
