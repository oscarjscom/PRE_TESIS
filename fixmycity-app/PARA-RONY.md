# Para Rony: lo que falta antes de la sustentación

**Para:** Rony · **De:** Oscar · **Fecha:** 1 de diciembre de 2026 · **Sustentación:** miércoles 2 de diciembre

## Lo más importante (hazlo primero)

1. **Ver el video del profesor de la última semana** y anotar qué pide para la sustentación y para la PPT: formato, tiempo, qué se tiene que mostrar y cómo se evalúa.
2. **Hacer la PPT** con lo que diga ese video. Yo paso las capturas de la web y del panel municipal y armo contigo el guion de la demostración.

Sin la PPT no se puede ensayar la sustentación, así que esto va antes que cualquier otra cosa.

## IMPORTANTE: lo que la PPT tiene que mostrar

El profesor les pregunta lo mismo a todos los equipos. La PPT tiene que dejar claro:

1. **Estilo arquitectónico:** cliente-servidor en 3 capas (Next.js, API REST en Express y Supabase/PostgreSQL). El navegador nunca habla directo con la base de datos.
2. **Patrones de diseño (nombrarlos):**
   - API en capas: rutas, controladores, servicios y modelos.
   - Middlewares encadenados: sesión con JWT y roles, límite de uso y manejo de errores.
   - En el front: Context/Provider para la sesión y los reportes, y hooks propios.
   - App del celular separada por middleware y PWA instalable.
3. **Diagrama de arquitectura:** ya está en la diapositiva 8, pero hay que ajustarlo a lo real (ver abajo).
4. **Diseño y móvil:** usar las capturas nuevas de la web, del panel municipal y de la app del celular.
5. **Uso de IA (decirlo tal como es):** clasifica tipo y urgencia con reglas de texto, sube la urgencia cerca de colegios u hospitales, sugiere la entidad responsable y marca posibles duplicados. El análisis de la foto con un modelo existe en el backend, pero solo corre en local o con Docker, no en Vercel.
6. **Mejor solución del problema:** derivación a Sedapal o Luz del Sur, vencido automático por plazo, aviso al vecino cuando la municipalidad vio su reporte, cola de prioridad y mapa con reportes agrupados.
7. **Canvas:** el profesor lo mencionó. Hay que preguntarle si es un canvas de negocio (el estudio del modelo de ingresos está en `reports/`); si lo es, falta hacerlo.

### Lo que hay que corregir en la PPT actual (`FixMyCity – Exposición.pptx`)

Las 11 diapositivas son imágenes sin texto editable, así que hay que rehacerlas en la herramienta con la que se hicieron.

| Diapositiva | Qué corregir |
|---|---|
| 3 y 4 (propuesta y recorrido) | Dicen que la IA "reconoce el problema, valida la foto". Hoy la IA clasifica por reglas de texto; el análisis de la foto no está en producción. Hay que decirlo con exactitud, porque el jurado puede probarlo. |
| 6 y 7 (perfil del vecino y municipal) | Tienen imágenes del prototipo anterior. Reemplazarlas por las capturas nuevas. |
| 8 (arquitectura) | Sacar "Proveedor de IA" como servicio externo (no existe en producción) y agregar la derivación y los lugares cercanos. Nombrar el estilo y los patrones. |
| 9 (metodología) | La sustentación es el miércoles 2 de diciembre, y dice 11/12. Revisar también el sprint "actual". |
| 11 (siguientes pasos) | Está desactualizado: el módulo municipal y la app instalable ya están hechos. Los pasos reales son: difuminado de rostros y placas, análisis de la foto con IA en producción, conexión con Sedapal y Luz del Sur, y validación con el personal de Ate. |

Las capturas nuevas (16 imágenes, con los casos reales) están en `J:\pretesis\capturas-v03` en mi computadora y se las paso por el Drive. La monografía V03 también ya está actualizada.

## Cómo está todo hoy (verificado el 1 de diciembre)

- La web (<https://fixmycity-ate.vercel.app>) y la API (<https://fixmycity-api.vercel.app>) están publicadas con tu último commit, `28b045b`, sin cambios en tu código.
- Todo lo que se ve sale de la API real: hay 11 reportes en Supabase, con foto y ubicación dentro de Ate.
- Conectado en el front: Configuración, Avisos de FixMyCity, posibles duplicados, aviso "La municipalidad vio tu reporte", corrección de la clasificación de la IA, derivación a entidad, lugares cercanos, aviso del análisis de la foto y el vencido automático.
- El panel municipal ya está adaptado al celular (barra inferior, filtros plegables, buscador).
- Docker y Vercel leen la misma base de datos, así que lo que se marque en uno se ve en el otro.

## Pendiente

| Qué falta | Quién | Para cuándo |
|---|---|---|
| Ver el video del profesor y hacer la PPT | Rony | Hoy |
| Guion de la demostración y ensayo de la sustentación | Ambos | Hoy o antes de presentar |
| Pruebas manuales en la app publicada: ingreso de administrador, crear cuenta y reporte con foto, correo de recuperación | Ambos | Antes de presentar |
| Capítulos 2 y 3 de la documentación al 100% (no están en el repo) | Rony | Entrega |
| Cronograma en MS Project | Rony | Entrega |
| PDF final `PFC_20262_GXX.pdf` en formato APA (falta el número de grupo del curso) | Ambos | Entrega |
| Video explicando la documentación y el formato del PFC | Oscar | Entrega |
| Invitar a Rony al equipo de Vercel | Oscar | Cuando se pueda |
| Regenerar las claves del backend (Gmail, Brevo, Decolecta y la sal del DNI) | Rony | Después de la sustentación |

Lo de Vercel importa: cuando el último commit del repositorio es tuyo, Vercel bloquea la publicación de la web, porque tu cuenta no es parte de mi equipo. Mientras tanto la publico desde una copia sin datos de Git.

## Para tener a mano al presentar

- **Ensayo recomendado:** el vecino reporta con foto desde el celular; el personal abre el expediente y confirma que le llegó "La municipalidad vio tu reporte" al vecino; se deriva un caso (por ejemplo, la fuga de agua a Sedapal); se revisa el mapa y la cola de prioridad.
- **Cuidado en vivo:** abrir un expediente lo marca como visto para siempre y cambiar un estado le avisa al vecino. La API no tiene ruta para borrar reportes.
- **Cuentas:** el vecino se crea en `/registro` con un DNI cualquiera (queda "no verificado"). Para el panel se usa la cuenta de administrador del proyecto.
- **Análisis de la foto con IA:** no corre en Vercel, solo en local o con Docker. En la demo en línea no se muestra, y el formulario queda igual.
- **Lugares cercanos:** dependen de los servidores públicos de OpenStreetMap, que a veces no responden. Además, algunos colegios están etiquetados como "oficina educativa" y no los detecta la búsqueda (pasa con el Leonardo da Vinci de Huaycán). Un caso de ese colegio quedó cargado a mano en Supabase.

## Trabajo futuro (se puede decir en la sustentación)

- Difuminado de rostros, placas y números de casa en las fotos.
- Análisis de la foto con IA en producción: hoy necesita instalar el modelo en el servidor.
- Comparar duplicados por similitud de descripción o foto, no solo por categoría y distancia.
- Conexión con los servidores de Sedapal y Luz del Sur (hoy la derivación solo registra la entidad y una nota).
- Miniaturas de las fotos desde el servidor.

> Recordatorio del plan: la sustentación final es **individual**; cada uno tiene que saber explicar todo el sistema, no solo su parte.
