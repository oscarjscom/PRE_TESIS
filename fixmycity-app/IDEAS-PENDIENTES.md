# Ideas pendientes para FixMyCity

**Para:** Rony · **De:** Oscar · **Fecha:** 14 de noviembre de 2026

Son ideas para más adelante. **Todavía no están implementadas** y no se tocó nada del backend: las dejo escritas para conversarlas y ver cómo conectarlas. La idea es que el front muestre la información y el backend la entregue, como un rompecabezas: cuando el backend mande el dato, la pantalla ya sabe dónde ponerlo.

---

## 1. Derivar el reporte a la entidad que corresponde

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

Si un bache está frente a un colegio o un hospital, tiene que atenderse con más urgencia. Hoy la urgencia solo sube si el vecino **escribe** "colegio" u "hospital" en la descripción.

**Qué mostraría el front**
- En la bandeja y en el detalle: "Cerca de: colegio a 40 m · urgencia subida".

**Qué necesitaría el backend**
- Con las coordenadas del reporte, buscar lugares sensibles cercanos (colegios, hospitales, paraderos, mercados), por ejemplo con OpenStreetMap.
- Devolverlos en el reporte, por ejemplo `lugares_cercanos: [{ tipo: "colegio", nombre, distancia_m }]`, y usarlos para calcular la urgencia.

---

## 3. Que la IA reconozca qué hay en la foto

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

Cada vez que alguien abre la app, `GET /api/reports` entrega todos los reportes **con su foto completa en base64**. Hoy esa respuesta pesa **6.8 MB** y tarda de 2 a 4 segundos en la PC (en un celular con datos sería mucho más). Casi todo es **una sola foto de 6.8 MB**: la del reporte **EXP-68428E** (alumbrado, "Punto GPS"); las demás pesan unos 100 KB o no tienen foto.

El front ya reduce las fotos nuevas a 1280 px antes de enviarlas, así que esa foto entró por otro lado (probablemente una prueba).

**Qué necesitaría el backend**
1. Que la lista (`GET /api/reports`) no incluya `photo_url` completo: solo una miniatura o una URL, y que la foto grande venga en el detalle (`GET /api/reports/:id`).
2. Guardar las fotos en **Supabase Storage** y en la tabla solo la URL (ya está anotado en "Lo que falta" del README).
3. Mientras tanto, achicar o quitar la foto de EXP-68428E.

**Qué cambiaría en el front:** nada si se mantiene el campo `photo_url` (el front ya muestra una foto por URL o base64); solo cargaría más rápido.

---

## 7. Guardar la Configuración del panel municipal

Hoy la pantalla **Configuración** del panel es solo visual: "Guardar cambios" muestra el aviso pero no guarda nada, porque la API no tiene dónde guardarlo. Al recargar vuelve a los valores de ejemplo (incluido el cargo "Coordinadora de Operaciones", que es un dato fijo).

**Qué necesitaría el backend**
- Una tabla de ajustes del distrito (clasificación automática sí/no, umbral de confianza de la IA, plazos de atención por categoría, radio para detectar duplicados, avisos por correo) y rutas `GET /api/settings` y `PATCH /api/settings` solo para administradores.
- Guardar el cargo del personal en la tabla `user` (por ejemplo una columna `cargo`).

**Qué cambiaría en el front:** conectar el formulario que ya existe a esas dos rutas.

---

## 8. Guardar la corrección de la clasificación de la IA

En el detalle de cada expediente, el personal puede corregir la categoría y la urgencia que puso la IA, pero la corrección **solo dura hasta recargar la página**: la API no tiene una ruta para guardarla (está comentado en `web/lib/reports-store.tsx`). La tabla `classification_correction` ya existe en la base.

**Qué necesitaría el backend**
- Una ruta solo para administradores, por ejemplo `PATCH /api/reports/:id/classification`, que guarde la nueva categoría/urgencia y registre la corrección (quién, cuándo y el motivo) en `classification_correction`.
- Que `GET /api/reports` devuelva esa corrección para mostrar "Corregido por personal".

**Qué cambiaría en el front:** que `correctClassification` llame a esa ruta en vez de guardar solo en el navegador.

---

## Ya está listo en el front para conectar

- **Avisos de FixMyCity** (mantenimientos, novedades) y el aviso **"La municipalidad vio tu reporte"**: la pantalla de Notificaciones ya los muestra. Están en `web/components/avisos.ts` (lista vacía por ahora). Cuando el backend los envíe, solo hay que llenar esa lista; ahí mismo está anotado qué datos harían falta.
