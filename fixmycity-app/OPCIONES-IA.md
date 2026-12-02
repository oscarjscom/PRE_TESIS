# Opciones para la IA de FixMyCity (para decidir entre Rony y Oscar)

**Fecha:** 1-dic-2026 · **Para decidir:** qué IA mostramos en la sustentación del 2-dic y qué dejamos como siguiente fase.
Este documento no decide nada: ordena las opciones, con sus costos y riesgos, para conversarlas. Lo que no está comprobado va marcado **[VERIFICAR]**.

---

## 1. Dónde estamos hoy

| Pieza de IA | Dónde corre | ¿Se ve en la web publicada? |
|---|---|---|
| Clasificación de categoría y urgencia por **reglas de texto** (palabras clave) | En el **navegador** (`web/lib/classify.ts`); la API acepta lo que el front le manda | Sí |
| Posibles duplicados (misma categoría y radio configurable) | API | Sí |
| Lugares cercanos (colegio, hospital, mercado, paradero) que suben la urgencia | API + OpenStreetMap | Solo tras ejecutar la migración SQL en producción, y si OpenStreetMap responde |
| Corrección del personal con registro (quién, cuándo, motivo) | API | Sí |
| **Lectura de la foto con CLIP** (`POST /api/reports/analizar-foto`) | API, **solo local o Docker** | **No** (el modelo no cabe en Vercel) |

Resultado de CLIP con 13 fotos reales de la carpeta `web/public/images/parallax` (prueba informal, no una validación): acertó la categoría en la mayoría (escalón 97 %, basura 76 %, alumbrado 73 %, bache 59-87 %), marcó como "no es un problema" una plaza sin daños, y se equivocó con una fuga de agua (la vio como bache, 39 %) y con una avenida con postes (alumbrado, 55 %). Con la confianza baja, la API pide revisión humana.

## 2. Qué promete el Capítulo 1 frente a lo que hay

| Promesa del Cap. 1 | Estado |
|---|---|
| Reconocer el tipo de problema a partir de la imagen | Solo en local; la web no lo usa |
| Validar que la foto sea un problema real | Solo en local (`parece_problema`) |
| Estimar urgencia con el contexto del mapa | Hecho (lugares cercanos), pendiente de migración |
| Agrupar duplicados | Hecho (regla simple, no IA) |
| Sugerir la entidad responsable | Hecho en la API (Sedapal, Luz del Sur) |
| Que el vecino no elija la categoría | **No**: hoy la deduce el texto |
| Medir la coincidencia IA vs. personal y la usabilidad (SUS) | Pendiente |

## 3. Restricciones que condicionan la decisión

- **Vercel** (funciones sin servidor): no soporta cargar el modelo de visión (~150 MB + ~200 MB de librería).
- **Costo:** decidimos descartar las APIs de pago por ahora (sin presupuesto).
- **Tiempo:** la sustentación es el 2-dic. Todo lo que se elija debe estar probado antes.
- **Privacidad:** todas las fotos están en un bucket público de Supabase. Mandarlas a un tercero (API externa) agrega un riesgo que habría que explicar.
- **Honestidad ante el jurado:** lo que se muestre como "IA" debe poder explicarse y defenderse; no vender como terminado lo que no lo está.

## 4. Las opciones

**A. Dejarlo como está y presentar la foto como siguiente fase.**
Reglas de texto + duplicados + lugares cercanos funcionando en línea; la lectura de foto se nombra como hoja de ruta. *Ventaja:* cero riesgo y cero trabajo. *Riesgo:* el Cap. 1 promete la foto y el jurado lo notará.

**B. Mover el clasificador de texto del navegador a la API.**
La misma lógica de reglas, pero decidida por el servidor (hoy un cliente podría mandar cualquier categoría). *Ventaja:* arquitectura coherente (el comentario del propio código dice que "la clasificación definitiva debe hacerla el backend"), sin costo, funciona en línea y aplica el interruptor de Configuración. *Riesgo:* no suma "IA nueva"; es orden. Esfuerzo: medio día a un día.

**C. CLIP local y demostración en el computador de Rony.**
Ya está hecho en la API (apagado por defecto, se activa con `VISION_HABILITADA=true` y `npm run vision:install`). Para verlo en pantalla, Oscar conecta el formulario del vecino a la ruta (aviso "La IA ve: bache" y advertencia si la foto no parece un problema). *Ventaja:* gratis, es IA real y se puede explicar (CLIP, zero-shot). *Riesgo:* solo corre en local; hay que llevar la API y la web corriendo en el computador durante la demostración, y la descarga inicial del modelo (~150 MB) debe hacerse antes.

**D. CLIP en un servidor normal (Render, Railway, Fly u otro), para tenerlo en línea.**
Se despliega la API ahí en lugar de Vercel. *Ventaja:* la foto se vería desde la web publicada. *Riesgos:* el modelo necesita unos cientos de MB de memoria y los planes gratuitos suelen dar 512 MB **[VERIFICAR]**; el arranque en frío tarda; hay que mover variables, dominio y CORS, y probarlo todo de nuevo. Con la sustentación al día siguiente, es la opción con más riesgo.

**E. API de visión de pago.**
Mayor precisión y detecta mejor las fotos que no son reales. *Ventaja:* funciona en Vercel. *Riesgos:* necesita llave y presupuesto **[VERIFICAR el costo por reporte]**, y las fotos salen a un tercero (privacidad). Ya la descartamos por presupuesto; queda anotada para después.

**F. Entrenar un modelo propio con fotos reales de Ate.**
Es lo que más sentido tiene como tesis: reunir y etiquetar fotos, medir la precisión y comparar contra CLIP. *No cabe antes del 2-dic*; sería la fase siguiente.

**Aparte: difuminar rostros y placas** (idea #4). Opciones: (1) una ruta para que el personal suba la foto ya editada (simple, sin IA), o (2) detección automática de rostros y placas (más trabajo y otra librería). Mientras tanto las fotos siguen públicas.

## 5. Comparación con el Método Scoring (propuesta para discutir)

Mismo método del curso: pesos de 1 a 5 y calificaciones de 1 a 9; puntaje = suma de peso × calificación (máximo 225). **Los números son una propuesta de Rony: cámbienlos entre los dos y vean si cambia el resultado.**

| Criterio | Peso | A | B | C | D | E |
|---|---|---|---|---|---|---|
| Costo | 4 | 9 | 9 | 9 | 6 | 4 |
| Funciona en línea | 5 | 9 | 9 | 2 | 8 | 9 |
| Precisión esperada | 4 | 4 | 4 | 6 | 6 | 8 |
| Esfuerzo y tiempo | 5 | 9 | 7 | 8 | 4 | 6 |
| Privacidad | 3 | 9 | 9 | 9 | 8 | 4 |
| Alineación con el Cap. 1 y la rúbrica | 4 | 3 | 4 | 7 | 8 | 9 |
| **Puntaje** | | **181** | **175** | **165** | **164** | **171** |

Lectura: con estos pesos gana lo más seguro (A) porque el tiempo y estar en línea pesan mucho; si suben el peso de "Alineación con el Cap. 1", C, D y E suben. La tabla sirve para discutir los pesos, no para decidir sola.

## 6. Propuesta de Rony (para discutir)

1. **Para el 2-dic:** A + B + C. Es decir, en línea lo que funciona (texto, duplicados, lugares, corrección), el clasificador pasado a la API por coherencia, y la lectura de foto **demostrada en local** con sus números reales, presentada como "IA en capas: reglas y CLIP, siempre con revisión humana".
2. **Después de la sustentación:** D (llevar la API a un servidor normal) y F (reunir fotos de Ate y medir la precisión, que además cubre la validación del objetivo 5 del Cap. 1).
3. **Decir siempre:** la IA sugiere y el personal decide.

## 7. Preguntas para decidir

- [ ] ¿Quién conecta el formulario del vecino a `POST /api/reports/analizar-foto` (Oscar) y para cuándo?
- [ ] ¿La demostración de la foto se hace en local? ¿En qué computador y con qué fotos?
- [ ] ¿Hacemos B (clasificador en la API) antes del 2-dic o después?
- [ ] ¿Qué decimos si el jurado pregunta por la precisión? (Respuesta propuesta: "la medimos en una prueba informal con 13 fotos y la validación formal es la siguiente fase").
- [ ] ¿Qué presupuesto, aunque sea mínimo, aceptaríamos para D o E?
- [ ] ¿Reunimos fotos reales de Ate para evaluar el modelo (opción F)?
