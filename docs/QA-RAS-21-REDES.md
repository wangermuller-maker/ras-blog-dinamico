# QA-RAS-21 — Difusión por redes sociales

## Instagram — QA-RAS-21.01

- 17/12/2026: al pulsar Instagram en Chrome/Windows, se abrió el selector genérico de compartición del sistema en lugar de Instagram. Instagram no estaba entre las aplicaciones disponibles.
- Corrección: el botón Instagram abre directamente `https://www.instagram.com/` y prepara el texto y enlace en el portapapeles dentro de la acción del usuario. Mensaje de confirmación con opción de volver a copiar; cuadro seleccionable si falla el portapapeles. No publica, envía ni adjunta automáticamente imágenes en Instagram.
- La opción genérica «Compartir…» conserva el selector nativo cuando está disponible.
- Prueba pendiente: acceder desde un informe publicado, confirmar apertura de Instagram, copiar/pegar en un chat propio si la interfaz lo admite o revisar un borrador sin publicarlo, comprobar el enlace/imagen según la modalidad y decidir mejoras posteriores. Evitar difusión a terceros durante QA.

## QA-RAS-21.02 — Vista previa en mensaje privado

- 17/12/2026: Walther confirmó que Instagram abrió su cuenta, permitió el chat consigo mismo y recibió el texto y enlace de RAS. La vista previa del informe 15/12 volvió a mostrar una parte de los textos superior/inferior recortados, a pesar de que esta vez el recurso OG era la portada íntegra (1199 × 675), validada en WhatsApp.
- Se preparó un enlace específico de Instagram para el caso piloto 15/12. La vista previa suministra una transformación proporcional bajo demanda del mismo archivo maestro a 1200 × 630 usando wsrv.nl con `fit=contain`, fondo azul y sin recorte. No se almacena una segunda imagen en el repositorio; wsrv puede mantener una caché externa. La URL normal de WhatsApp conserva la portada validada.
- La nueva variante de enlace está versionada de forma independiente; apunta al mismo informe. Pendiente de comprobar que el servicio receptor renderiza la imagen sin recortar. Una vez aprobada, extender el patrón al inventario histórico y a las nuevas publicaciones conforme al pendiente N.º 19/21.
