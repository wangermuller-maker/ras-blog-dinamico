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

## Migración integral histórica a RAS-IA-MODELO-2.0

**Estado:** OBLIGATORIA — EN PROCESO.

**Modelo aprobado:** RAS-IA-MODELO-2.0, 16/12/2026.

**Caso patrón validado por usuario:** Informe Ampliatorio del 02/12/2026, incluyendo:
- 12 secciones uniformes;
- narrativa didáctica y especializada;
- visuales adecuados;
- exposición magistral en audio;
- solicitud externa desde Blog hacia ChatGPT/OpenAI;
- acción “Ampliar otra noticia” reutilizando el Boletín ya cargado;
- acción “Escuchar exposición magistral”.

**Alcance obligatorio:**
1. Reprocesar todos los Informes históricos que todavía usen el modelo anterior de 10 secciones.
2. No considerar homologado un Informe histórico hasta que cumpla RAS-IA-MODELO-2.0 en texto, estructura, visuales, audio y continuidad.
3. Todo nuevo Informe diario debe nacer directamente en modelo 2.0.
4. Todo Informe generado por un usuario desde el Blog hacia su propio ambiente ChatGPT/OpenAI debe usar el mismo modelo 2.0.
5. El número de noticia se especifica una sola vez al inicio de la solicitud externa; las instrucciones posteriores usan “la noticia solicitada”.
6. Al terminar un Informe externo, ofrecer dos acciones: “Ampliar otra noticia” y “Escuchar exposición magistral”.

**Estado histórico al 16/12/2026:**
- 02/12/2026: HOMOLOGADO RAS-IA-MODELO-2.0.
- 01/12/2026 y 03/12/2026–15/12/2026: REQUIEREN REPROCESO A MODELO 2.0.

