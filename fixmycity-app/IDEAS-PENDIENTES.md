# Ideas pendientes para FixMyCity

**Para:** Rony · **De:** Oscar · **Fecha:** 14 de noviembre de 2026

> **Estado al 2-dic-2026:** de estas ideas, el backend ya tiene hechas la 1, 2, 3, 6, 7, 8 y 9, más las 10 a 16 del final. Quedan como futuro, no como pendiente, la 4 (difuminar rostros y placas) y la 5 (invitaciones para el personal, descartada). Lo que falta es del frontend: ver [`PARA-OSCAR.md`](PARA-OSCAR.md).

Son ideas que se escribieron el 14 de noviembre, antes de empezar; cada una dice abajo cómo quedó. La idea es que el front muestre la información y el backend la entregue, como un rompecabezas: cuando el backend mande el dato, la pantalla ya sabe dónde ponerlo.

---

## Decisiones de la conversación de planificación (21 de noviembre de 2026)

- **Idea #5 descartada tal cual.** Las cuentas de personal municipal las crean los administradores directamente (cambiando el rol a mano, como ya se hace hoy); no se construye un flujo de invitación por correo.
- **Idea #1 (derivar a entidad):** sin panel nuevo. Se maneja con una sección **"Derivaciones"** dentro del panel municipal actual (filtrable por rol más adelante si hace falta). Por ahora **no hay conexión con los servidores de Sedapal/Luz del Sur** — esa "proyección hacia sus propios servidores" queda como escalamiento futuro. El personal confirma/cambia la entidad sugerida y puede dejar una **nota de coordinación** (ej. "se llamó a Sedapal el 20/11"), visible solo en el panel, nunca para el vecino. *(Diseño detallado de campos/ruta: pendiente de retomar.)*
- **Foco de "Integración de IA" de la tesis:** ampliar la clasificación automática que ya existe para que también lea la **foto** (idea #3), no solo el texto. El difuminado de rostros/placas (#4) y la urgencia por cercanía a lugares sensibles (#2, que es geoespacial, no IA) quedan como trabajo futuro/debate de costo, junto con la privacidad: falta decidir qué herramienta usar para difuminar y qué tocar en la API del mapa para pintar por urgencia. *(Pendiente de retomar: elegir modelo/API y presupuesto.)*
- **Duplicados:** se agregó ya la regla simple (ver idea #9 más abajo, **resuelta**). Comparar reportes por similitud de descripción/foto con un modelo real de IA queda para el mismo debate de costos de IA que la idea #3.
- **Plazo:** 2 semanas desde el lunes 23 de noviembre; presentación final el miércoles 2 de diciembre de 2026.

---

## 1. Derivar el reporte a la entidad que corresponde

**Resuelto (backend, 1-dic):** `PATCH /api/reports/:id/entidad` (solo administradores) guarda `entidad_responsable`, `derivado_at` y una nota de coordinación (`nota_derivacion`) que **solo ve el personal**; cada reporte trae además `entidad_sugerida` según el tipo (Sedapal para fugas, Luz del Sur para alumbrado, municipalidad para el resto; se apaga con el switch `ai_entity`). Sin conexión a los servidores de Sedapal/Luz del Sur (escalamiento futuro). Ver `README.md` sección 6. **Falta el front:** bloque "Derivar a…" en el expediente, sección "Derivaciones" en el panel y el aviso "Tu reporte fue derivado a …" para el vecino. *(Texto original de la idea:)*

La municipalidad no atiende todo. Algunos reportes hay que mandarlos a otra entidad:

| Tipo de problema | ¿A quién va? |
|---|---|
| Fuga de agua, desagüe | **Sedapal** |
| Poste de luz apagado, cables | **Luz del Sur** (empresa que atiende Ate; confirmar) |
| Baches, veredas, escaleras, basura | **Municipalidad de Ate** |

**Qué mostraría el front**
- En la bandeja municipal: un bloque "Derivar a…" que sugiere la entidad según el tipo, con un botón para confirmarlo.
- En el seguimiento del vecino: "Tu reporte fue derivado a Sedapal".
- Ya existe la pregunta "¿Por qué mi reporte se derivó a otra entidad?" en Preguntas frecuentes y el interruptor "Sugerir la entidad responsable" en Configuración.

**Qué necesitaría el backend**
- Un campo en el reporte, por ejemplo `entidad_responsable` (`municipalidad` | `sedapal` | `luz_del_sur`) y la fecha en que se derivó.
- Una ruta para que el personal municipal lo cambie, por ejemplo `PATCH /api/reports/:id/entidad`.

---

## 2. Subir la urgencia según el mapa (colegios, hospitales…)

**Resuelto (backend, 1-dic):** al crear un reporte la API consulta OpenStreetMap (Overpass) y guarda `lugares_cercanos` (colegios, hospitales, mercados y paraderos a 100 m o menos). Si hay alguno y `ai_priority` está activo, la urgencia sube un nivel y `urgencia_subida` queda en `true`; `ai_urgency` conserva la sugerencia original. Si Overpass falla, el reporte se crea igual. Ver `api/src/services/nearby-places.service.js`. **Falta el front:** mostrar "Cerca de: colegio a 40 m · urgencia subida" en la bandeja y el detalle. *(Texto original de la idea:)*

Si un bache está frente a un colegio o un hospital, tiene que atenderse con más urgencia. Hoy la urgencia solo sube si el vecino **escribe** "colegio" u "hospital" en la descripción.

**Qué mostraría el front**
- En la bandeja y en el detalle: "Cerca de: colegio a 40 m · urgencia subida".

**Qué necesitaría el backend**
- Con las coordenadas del reporte, buscar lugares sensibles cercanos (colegios, hospitales, paraderos, mercados), por ejemplo con OpenStreetMap.
- Devolverlos en el reporte, por ejemplo `lugares_cercanos: [{ tipo: "colegio", nombre, distancia_m }]`, y usarlos para calcular la urgencia.

---

## 3. Que la IA reconozca qué hay en la foto

**Resuelto (backend, 1-dic) con una opción gratuita:** `POST /api/reports/analizar-foto` (solo vecinos) devuelve `{ categoria, confianza, parece_problema, confiable, alternativas }` usando un modelo CLIP que corre dentro de la API (`api/src/services/vision.service.js`, transformers.js, sin llaves ni costo). Apagado por defecto (`VISION_HABILITADA=true` + `npm run vision:install`) y **no disponible en Vercel**; si no está, responde `disponible: false` y la app sigue con el clasificador de texto. La sugerencia no es una decisión: con confianza baja (`confiable: false`, umbral = `ai_threshold`) se deja a revisión humana. Ver `README.md` sección 6. **Falta el front:** llamarlo al subir la foto y mostrar "La IA ve: bache" / "Esta foto no parece un problema de la vía". *(Texto original de la idea:)*

Que el sistema mire la foto y reconozca el problema (bache, basura, poste…), para confirmar o corregir la categoría.

**Qué mostraría el front**
- Al subir la foto: "La IA ve: bache".
- Si la foto no parece un problema de la vía: "Esta foto no parece un problema de la vía. ¿Seguro que quieres enviarla?".

**Qué necesitaría el backend**
- Un modelo de reconocimiento de imágenes que reciba la foto y devuelva, por ejemplo, `{ categoria, confianza }`.

---

## 4. Privacidad: difuminar rostros, placas y números de casa

Como hace Google Maps: si alguien sube una foto con personas, placas de autos o el número de una casa, eso no debería verse en público. También sirve contra fotos de broma a personas.

**Qué mostraría el front**
- En el panel municipal: una herramienta para difuminar a mano zonas de la foto antes de publicarla.
- En el mapa público: la foto ya difuminada.

**Qué necesitaría el backend**
- Detección automática de rostros y placas, y guardar la versión difuminada de la foto.
- O, como mínimo, una ruta para que el personal suba la foto ya editada.

---

## 5. Cuentas del personal municipal por invitación

Hoy "Crear cuenta" siempre crea un vecino (rol `usuario`, bien hecho por seguridad) y las cuentas municipales se crean cambiando el rol a mano en Supabase. En la vida real, las cuentas del personal las entrega la municipalidad: nunca se autocrean.

**Cómo funcionaría**
1. Un administrador principal (se crea una sola vez a mano, al instalar) entra al panel municipal.
2. En **Configuración → Personal municipal** ve la lista del personal y usa **"Invitar personal"** (nombre, correo institucional `@muniate.gob.pe`, rol).
3. Al invitado le llega un correo con un enlace de un solo uso (igual que "Olvidé mi contraseña").
4. Abre el enlace en **"Activar tu cuenta"** y elige su propia contraseña; nadie más la conoce.
5. Desde ahí entra por `/municipalidad`. Si deja de trabajar, el administrador lo **desactiva** desde la lista.

**Qué mostraría el front**
- La sección "Personal municipal" en Configuración (lista, invitar, desactivar).
- La página "Activar tu cuenta", reutilizando el diseño de "Nueva contraseña".

**Qué necesitaría el backend**
- Una ruta solo para administradores, por ejemplo `POST /api/admin/users`, que cree la cuenta municipal sin contraseña y mande la invitación (se puede reutilizar el mecanismo de `password_reset_token` y Brevo).
- Rutas para listar y desactivar personal (por ejemplo `GET /api/admin/users` y `PATCH /api/admin/users/:id`).
- Más adelante, roles por área (Obras, Limpieza, Alumbrado…) para que cada área vea solo sus reportes; hoy la base solo tiene `usuario` y `administrador`.

---

## 6. Que la lista de reportes no mande las fotos completas (la app carga lento)

**Resuelto (puntos 2 y 3):** la API ya sube las fotos a Supabase Storage (bucket `report-photos`) y guarda solo la URL en `photo_url` — ver `api/src/services/photo-storage.service.js`. `GET /api/reports` dejó de pesar megabytes porque ya no manda base64. Para limpiar la foto vieja de **EXP-68428E** (y cualquier otra que haya quedado en base64) se agregó `api/src/scripts/backfill-photos.js`, que hay que correr una vez contra el Supabase real.

Pendiente (punto 1): la lista y el detalle siguen devolviendo la misma URL (ya no es pesada, pero sigue siendo la foto completa, sin una miniatura más chica aparte). Queda como optimización opcional, ya no es el problema urgente.

**Qué cambiaría en el front:** nada — se mantuvo el campo `photo_url`, el front sigue mostrando la foto igual, solo que ahora carga más rápido.

---

## 7. Guardar la Configuración del panel municipal

**Resuelto (backend):** ya existen `GET /api/settings` y `PATCH /api/settings` (solo administradores), con una tabla `settings` de una sola fila (clasificación automática, umbral de confianza, plazos por categoría, radio de duplicados, avisos por correo) — ver `api/src/services/settings.service.js`. También se agregó la columna `cargo` a `user`, guardable con `PATCH /api/auth/cargo`.

**Front: conectado (22-nov, Oscar).** `ConfiguracionView.tsx` carga con `GET /api/settings`, guarda solo los campos cambiados con `PATCH /api/settings` y el cargo con `PATCH /api/auth/cargo`.

---

## 8. Guardar la corrección de la clasificación de la IA

**Resuelto (1-dic):** `PATCH /api/reports/:id/classification` (solo administradores) guarda la categoría y urgencia en el reporte y deja el registro en `classification_correction`; `GET /api/reports` devuelve `correccion: { date, note } | null`. El front (`AiClassificationPanel`, `correctClassification` y `restoreAiClassification` en `reports-store.tsx`) ya lo usa y muestra "Corregida por personal". Ver `README.md` sección 6. *(Texto original de la idea, para referencia:)*

En el detalle de cada expediente, el personal puede corregir la categoría y la urgencia que puso la IA, pero la corrección **solo dura hasta recargar la página**: la API no tiene una ruta para guardarla (está comentado en `web/lib/reports-store.tsx`). La tabla `classification_correction` ya existe en la base.

**Qué necesitaría el backend**
- Una ruta solo para administradores, por ejemplo `PATCH /api/reports/:id/classification`, que guarde la nueva categoría/urgencia y registre la corrección (quién, cuándo y el motivo) en `classification_correction`.
- Que `GET /api/reports` devuelva esa corrección para mostrar "Corregido por personal".

**Qué cambiaría en el front:** que `correctClassification` llame a esa ruta en vez de guardar solo en el navegador.

---

## 9. Agrupar reportes duplicados

**Resuelto (regla simple):** `GET /api/reports` y `GET /api/reports/:id` ya devuelven `posibles_duplicados: [{ id, folio, distancia_m }]` — ver `api/src/services/duplicates.service.js`. La regla: otros reportes **no resueltos**, de la **misma categoría**, dentro del radio que ya existía en Settings (`duplicate_radius_m`). Se calcula al leer (no es una columna nueva en la tabla), con una fórmula geométrica simple (Haversine), sin modelo de IA ni costo. Si el switch `ai_duplicates` de Settings está apagado, siempre viene `[]`. No bloquea al vecino al crear su reporte, y no fusiona ni cierra nada sola: el personal municipal decide a mano qué hacer con la sugerencia.

**Qué cambiaría en el front:** nada obligatorio — es un campo nuevo en la respuesta que ya se puede mostrar en el panel municipal (ej. "Posible duplicado de EXP-xxxx a 30 m"); el vecino no debería verlo.

**A futuro (tema de debate de IA, junto con la idea #3):** en vez de solo categoría + distancia, comparar la descripción o la foto con similitud semántica/visual para detectar duplicados que caen en categorías distintas o están más lejos.

---

## Ya está listo en el front para conectar

- ~~**Avisos de FixMyCity**~~ **Conectado (22-nov, Oscar):** Notificaciones lee `GET /api/avisos` y el panel tiene la sección "Avisos" para publicarlos.
- El aviso **"La municipalidad vio tu reporte"** — **backend resuelto (25-nov), Nivel 1 y 2:** `PATCH /api/reports/:id/visto` marca `visto_at` **y `visto_by_id`** (quién del personal lo vio) solo la primera vez (idempotente), visible en `GET /api/reports`. "Visto" = el personal abrió el expediente, no un cambio de estado. `visto_by_id` es solo el id (igual que `status_event.performed_by_id`), sin el nombre ya resuelto — eso lo resuelve el front si lo necesita. **Front conectado (1-dic):** `PanelExpediente.tsx` llama ese PATCH una vez al abrir el expediente y `NotificacionesView` (web y celular) genera el aviso a partir de `visto_at`. Unificar esto con la nota de coordinación de la idea #1 en una tabla de eventos genérica **queda descartado por ahora**: la idea #1 todavía no está implementada, armar esa tabla compartida antes de tener sus campos reales sería adivinar de más.
- **Posibles duplicados:** se muestran en el panel (solo personal) desde el 22-nov.

---

## 10. El clasificador pasa al servidor (resuelto, 1-dic)

Antes la categoría y la urgencia las calculaba el navegador (`web/lib/classify.ts`) y la API guardaba lo que le mandaran. Ahora las decide `api/src/services/classifier.service.js` a partir de la descripción (las mismas reglas de palabras clave), respeta los interruptores de Configuración (`ai_classify`, `ai_priority`), guarda los criterios de urgencia en `report_criterion` y ignora `ai_category`, `ai_urgency`, `current_urgency` y `reasoning` del cliente. `POST /api/reports/clasificar` da la vista previa. **Para el front (Oscar):** el formulario puede seguir mandando lo mismo (se ignora lo que sobra) y, para la vista previa, llamar a `POST /api/reports/clasificar` en vez del clasificador local. Ver `README.md` sección 6.

## 11. Descartar o eliminar un reporte mal hecho o fuera del distrito (resuelto, 1-dic)

`PATCH /api/reports/:id/descartar` (con motivo y nota solo para el personal), `PATCH /api/reports/:id/restaurar` y `DELETE /api/reports/:id` (solo si ya fue descartado). Los descartados y los que quedan fuera del distrito dejan de verse en lo público, y quien los reportó los sigue viendo con el motivo. **Para el front (Oscar):** botón "Descartar" con motivo y nota en el expediente, filtro "Descartados" (`GET /api/reports?descartados=solo`) y mandar el token del vecino en `GET /api/reports` para que vea los suyos. Ver `README.md` sección 6.

## 12. Avisos por correo al personal (resuelto, 2-dic)

Los interruptores `alert_urgent`, `alert_overdue` y `alert_weekly` de Configuración antes solo se guardaban. Ahora mandan el aviso inmediato de urgencia alta, el resumen diario de vencidos y el resumen semanal (`api/src/services/alerts.service.js`), sin tareas programadas (se revisan al leer los reportes y se "reclaman" con un `UPDATE` condicional para no repetirlos). Necesita la migración `20261202000000_alertas_por_correo.sql`, Brevo configurado y, si no se quiere mandar a las cuentas de administrador, `ALERTAS_DESTINATARIOS`. **Para el front (Oscar):** nada obligatorio; el texto de Configuración ya describe lo que hacen. Ver `README.md` sección 6.

## 13. Paginación de la lista de reportes (resuelto, 2-dic)

`GET /api/reports?limite=24&pagina=2` devuelve una página (visibilidad y filtros `estado`, `categoria` y `q` aplicados en la base de datos) con el total en los encabezados `X-Total-Count`, `X-Page`, `X-Per-Page` y `X-Total-Pages`. Sin `limite` se devuelve todo, como antes, así que **el front actual no necesita cambios**; cuando haya miles de reportes conviene que la bandeja pida por páginas. **Miniaturas de las fotos: no hacen falta.** La API ya no manda base64 (devuelve la URL de Supabase Storage) y el front genera sus propias miniaturas al entrar en pantalla (`web/components/miniatura.ts`); generarlas en el servidor exigiría una librería de imágenes pesada en Vercel o el plan de pago de Supabase.

## 14. Cuentas: cambiar contraseña y desactivar (resuelto, 2-dic)

`PATCH /api/auth/password` (pide la contraseña actual, cierra las demás sesiones y devuelve tokens nuevos) y, para el personal, `GET /api/users` y `PATCH /api/users/:id/estado` para desactivar o reactivar cuentas (no se borran; la cuenta desactivada no entra, no renueva su sesión y su token deja de servir). **Para el front (Oscar):** en el perfil, un formulario "Cambiar contraseña" (hay que guardar los tokens nuevos que devuelve), y en Configuración una sección "Cuentas" con la lista y el interruptor Activa/Desactivada. Necesita la migración `20261202010000_cuentas_activas.sql`. Ver `README.md` sección 6.

## 15. CI y Supabase activo (resuelto, 2-dic)

`.github/workflows/ci.yml` (pruebas de la API contra un Supabase local y `tsc` + `next build` de la web en cada push) y `.github/workflows/keepalive.yml` (ping cada 3 días para que el plan gratuito de Supabase no se pause). Ver `README.md` sección 7b.

## 16. Revisión completa del backend (resuelto, 2-dic)

Se recorrieron todos los flujos de la API contra el código. Se corrigieron dos defectos reales: detrás del proxy de Vercel todos los usuarios compartían los mismos límites de uso (faltaba `trust proxy`; ahora `TRUST_PROXY=1` por defecto) y un error de programación (`TypeError`) devolvía su mensaje interno al cliente (ahora responde `500` genérico). Además `db/schema.sql` y el diagrama entidad-relación estaban desactualizados (faltaban columnas y tablas): ahora `schema.sql` se genera desde las migraciones (`npm run schema:generar`) y una prueba falla si se desactualiza. Los flujos quedaron dibujados en `README.md`, sección 11.
