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

## Ya está listo en el front para conectar

- **Avisos de FixMyCity** (mantenimientos, novedades) y el aviso **"La municipalidad vio tu reporte"**: la pantalla de Notificaciones ya los muestra. Están en `web/components/avisos.ts` (lista vacía por ahora). Cuando el backend los envíe, solo hay que llenar esa lista; ahí mismo está anotado qué datos harían falta.
