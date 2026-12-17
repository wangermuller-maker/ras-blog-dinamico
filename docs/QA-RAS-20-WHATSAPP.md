# QA-RAS-20 — Compartir por WhatsApp

- Prueba 16/12/2026 realizada por Walther: selección del destinatario, texto editable, título, resumen, enlace y vista previa del 06/12 correctos según capturas.
- Incidencia 15/12: la publicación usaba `social-card.png` (1200 × 630), una copia ya recortada de `portada-crispr.png` (1199 × 675). Se sustituyó la referencia Open Graph y Twitter por la portada maestra sin recortar, y se incrementó `social_version` para identificar una nueva URL de difusión.
- No se generó ninguna imagen nueva. Tras la aprobación del usuario, se retiró la copia recortada de la versión activa (permanece recuperable en el historial Git).
- Criterio para nuevas publicaciones: usar una sola portada maestra raster con zona segura para texto y márgenes; publicar la URL pública de esa imagen y sus dimensiones reales en los metadatos sociales. Si un canal exige otra relación de aspecto, ajustar proporcionalmente dentro del lienzo, sin cortar ni deformar contenidos, mediante una transformación bajo demanda o una variante temporal. No utilizar recorte de relleno en portadas con texto. Las vistas previas dependen de la plataforma receptora; probar WhatsApp en conversación propia usando URL versionada.
- Estado: **APROBADO Y CERRADO el 17/12/2026**, por validación del usuario en ambos escenarios.

## Caso adicional QA-RAS-20.02 — WhatsApp Web con sesión abierta

Cuando el sitio receptor mantiene una pestaña abierta, el selector automático de destinatarios puede no aparecer. Se conserva el botón WhatsApp que abre el enlace de compartir y se agrega **Copiar para WhatsApp**, que prepara texto y enlace sin abrir ni cerrar la sesión. El primer botón también intenta copiar el mensaje como alternativa. Si el permiso del portapapeles falla, se ofrece un cuadro de texto seleccionable. El usuario conserva el control de la elección del destinatario, edición y envío. Validado por Walther el 17/12/2026 desde una sesión ya abierta y también desde sesión cerrada: mensaje y portada íntegra conformes; captura de la publicación con URL versionada v=2.
