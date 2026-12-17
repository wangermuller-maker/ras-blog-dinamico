# Pendientes funcionales RAS

Este documento reúne mejoras acordadas pendientes de implementación o validación.

## Complemento ex GPT RAS — audio posterior al Informe generado

**Estado:** PENDIENTE.

**Objetivo:** cuando un usuario genere, mediante el Complemento ex GPT RAS, el Informe Ampliatorio de cualquier noticia de un Boletín Diario que no haya sido publicada en el Blog como Informe Ampliatorio destacado, debe aparecer inmediatamente después del Informe una opción explícita para escuchar una versión sonora resumida y didáctica del contenido recién generado.

### Comportamiento esperado

1. El usuario selecciona una noticia del Boletín y genera su Informe Ampliatorio desde su propia conversación de ChatGPT.
2. Una vez terminado el Informe, se muestra una opción visible, por ejemplo: **“🔊 Generar explicación en audio”**.
3. Al activarla, la explicación debe basarse exclusivamente en el Informe recién generado, sin introducir afirmaciones ajenas al contenido ya verificado.
4. El audio debe sintetizar lo esencial del Informe, no leerlo literalmente.
5. Debe conservar ejemplos ilustrativos cuando ayuden a comprender ideas difíciles.
6. Debe concluir con un CTA breve que anime a seguir explorando los Informes, noticias y contenidos relacionados de Rumbo al Saber.
7. Preferencia técnica: audio generado bajo demanda, sin almacenamiento permanente, igual que RAS-AUDIO-01 salvo que se adopte posteriormente otra tecnología de voz.

### Solicitud modelo a incorporar

> “Dame una explicación magistral en audio que sea muy explícita, clara, breve, muy didáctica y con ejemplos ilustrativos que tengan como finalidad cautivar y asegurar la comprensión del usuario.”

### Criterios de calidad

- clara y explícita;
- breve, sin perder el hilo principal;
- didáctica;
- con ejemplos ilustrativos cuando aporten comprensión;
- narrativa diseñada para escucha, no lectura textual;
- fiel al Informe recién generado;
- sin exagerar nivel de evidencia ni convertir hipótesis en hechos;
- cierre con CTA RAS.

### Relación con RAS-AUDIO-01

Este audio corresponde al tercer escenario de RAS-AUDIO-01:
- FEED: audio de descubrimiento;
- Informe publicado en Blog: audio-resumen;
- **Complemento ex GPT: audio-resumen didáctico posterior al Informe generado por el usuario**.

## Pendiente N.º 25 — Pausa controlada: Índice Universal de Noticias y Conocimiento (RAS-IUNC)

**Estado:** APROBADO COMO ALCANCE FUTURO POR WALTHER el 17/12/2026; PENDIENTE DE IMPLEMENTACIÓN.  
**Prelación:** atender después de concluir la atención del proyecto SCP (Sorteo de Comprobantes de Pago); no iniciar la implementación durante la pausa controlada de RAS.

**Objetivo:** aprovechar integralmente el universo de noticias seleccionadas por RAS, sin discriminar las que no fueron elegidas como Informe Ampliatorio destacado diario.

### Alcance obligatorio

1. **Inventario histórico retroactivo:** incorporar al índice universal la totalidad de los Informes Ampliatorios publicados y todas las noticias de los boletines históricos existentes al momento de reanudar RAS, incluyendo aquellas sin informe publicado. Conservar contenido, fecha, número de noticia, fuente, URL, DOI cuando corresponda y vínculos entre boletín, noticia e informe. No limitar el alcance a las ediciones existentes el 17/12/2026.
2. **Operación futura:** indexar de modo incremental cada noticia nueva y vincular a su informe publicado cuando corresponda, como parte de la producción diaria.
3. **Clasificación múltiple y semántica:** asignar categorías y conceptos clave a cada noticia por su contenido, no por el hecho de haber sido destacada. Distinguir relación directa e indirecta; controlar sinónimos, redundancias y pertinencia.
4. **Identidad única y no duplicidad:** una noticia como unidad de conocimiento (fecha + número + identificador estable), con referencia al contenido existente y a su informe si lo tiene; evitar duplicar almacenamiento o contar el mismo tema dos veces por existir boletín e informe.
5. **Experiencia de consulta:** integrar el índice como base común de categorías, búsqueda semántica por contenido, FEED con filtro Todos/Informes/Noticias, informes/noticias relacionados, Rutas RAS y el futuro Asistente RAS interno. Acceder al boletín original y a la generación del Informe Ampliatorio desde las noticias no ampliadas, sin modificar el criterio de un solo informe diario destacado.
6. **Control de calidad y migración:** inventariar ediciones históricas, cotejar los recuentos con cada boletín, validar totalidad, exactitud y trazabilidad, detectar duplicados y comprobar búsquedas por contenido en escritorio y móvil; conservar el blog estable y sus funciones aprobadas durante la transición.

**Caso de aceptación:** al consultar «superconductividad», recuperar el Informe del 16/12/2026 y las noticias N.º 6 del 02/12 y N.º 5 y N.º 9 del 09/12, aunque estas tres últimas no hayan sido informes destacados. Distinguir investigación directa de aplicaciones relacionadas y facilitar la ampliación individual en el Complemento ex GPT RAS.

**Condición de cierre:** cobertura del 100 % de las noticias de todos los boletines disponibles (históricos y nuevos), vínculos íntegros y verificables, y conformidad funcional de Walther. La operación RAS diaria no se suspende por diferir este desarrollo.

## Historial de tareas concluidas

- **16/12/2026 — Migración estructural inicial a RAS-IA-MODELO-2.0.** Homologó la estructura, pero la revisión del usuario detectó que faltaba reformulación editorial sustantiva, portadas integrales y edición en varias fechas. No se considera cierre del pendiente editorial.

- **16/12/2026 — Reacondicionamiento editorial integral histórico.** 14 ediciones (01 y 03–15/12), con 168 secciones reformuladas individualmente, fuentes directas, tablas, listas, énfasis, desafíos y audios. Conservación exacta de boletines y del informe patrón 02/12. Portadas 06, 07, 08, 09, 10, 13 y también 03, 04, 05 renovadas; capturas antiguas internas sustituidas por seis diagramas originales limpios. Estado: implementación terminada, pendiente de conformidad visual/editorial de Walther en el blog.

- **17/12/2026 — Pendiente N.º 20 (compartir por WhatsApp): APROBADO Y CERRADO.** Walther confirmó la publicación con título, resumen, enlace y portada completa tanto con WhatsApp Web abierto (Copiar para WhatsApp) como cerrado (WhatsApp). Corrección de la portada del 15/12 mediante reutilización de la imagen original. Ver [QA-RAS-20](QA-RAS-20-WHATSAPP.md).
