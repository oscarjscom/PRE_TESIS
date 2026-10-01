# Costos de operación y economía unitaria de FixMyCity (SaaS para municipalidades distritales de Lima)

> Fecha de consulta de todas las fuentes: **01-10-2026** (salvo que se indique otra).
> Convención: **[F]** = dato con fuente citable; **[S]** = supuesto propio; **[C]** = cálculo propio (se muestra la operación).
> Notas de calidad: varios datos se obtuvieron de fragmentos de buscador (snippet) cuando la página oficial no se pudo abrir; se marcan como "(snippet)" y deben verificarse antes de citarlos en la tesis.

## 1. Supuestos base: tipo de cambio y volumen esperado de reportes (Ate y comparables)

### Takeaway
Se usa **TC = S/ 3.4459 por USD** (29-09-2026) y **EUR/USD = 1.1355** (30-09-2026). Con la población censal 2025 de Ate (~669 mil hab.) y una tasa de participación tipo FixMyStreet (~8.4 reportes por 1,000 hab./año), Ate generaría ~470 reportes/mes en un escenario "maduro"; el piloto se modela con **500 reportes/mes** y escenarios bajo/alto de ~110 y ~1,400.

### Cited Findings
- [F] Tipo de cambio: 3.4459 soles por dólar al 29-09-2026 según la SMV; el interbancario cerró en S/ 3.3740 el 10-09-2026 según datos del BCRP (snippet) — [SMV, Tipo de Cambio](https://www.smv.gob.pe/simv/Frm_LisTipoCambio?data=534F69082561375690E675E25D8E2E2BC75A872F7F); [BCRP](https://www.bcrp.gob.pe/)
- [F] El BCP proyecta un dólar cercano a S/ 3.25–3.30 a fines de 2026 (proyección, no dato) — [RPP](https://rpp.pe/economia/economia/bcp-proyecta-dolar-a-s-325-a-finales-del-2026-aun-existe-espacio-para-la-apreciacion-del-sol-noticia-1706700)
- [F] EUR/USD de referencia BCE 30-09-2026 = 1.1355 (snippet; necesario para convertir precios de n8n en euros) — [BCE, Euro foreign exchange reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html)
- [F] Población de Ate: los Censos Nacionales 2025 la ubican como el tercer distrito más poblado del Perú con ~669,000 habitantes; la proyección previa del INEI para 2025 era 743,517 (snippet; las cifras difieren porque una es proyección y otra conteo censal) — [INEI/gob.pe, Censos Nacionales 2025](https://www.gob.pe/institucion/inei/noticias/1417313-censos-nacionales-2025-lima-metropolitana-continua-siendo-la-provincia-mas-poblada); [Municipalidad de Ate, Boletín estadístico 2022-2023](https://www.muniate.gob.pe/areas/SGCGPI/BOLETIN_ESTADISTICO_V3.pdf); [INEI, Población proyectada por distrito 2018-2026](https://www.gob.pe/institucion/inei/informes-publicaciones/6894980-peru-poblacion-total-proyectada-al-30-de-junio-de-cada-ano-segun-departamento-provincia-y-distrito-2018-2026)
- [F] FixMyStreet (Reino Unido) ha recibido 4.5 millones de reportes; promedio de **568,000 reportes/año** en los últimos tres años (Impact Report 2023, snippet) — [mySociety Impact Report 2023](https://research.mysociety.org/html/impact-report-2023/)
- [F] Otra página de mySociety indica "más de 12,000 reportes al mes" enviados a councils (≈144,000/año) — cifra inconsistente con la anterior; probablemente la de 568k incluye los sitios de councils que usan el software FixMyStreet — [mySociety, FixMyStreet in the UK](https://www.mysociety.org/community/fixmystreet-in-the-uk/)
- [F] FixMyStreet alcanzó 1 millón de reportes en 2017 (10 años de operación) — [mySociety, The big one million](https://www.mysociety.org/2017/07/21/the-big-one-million-celebrating-fixmystreet/)
- [F] Un análisis de mySociety indica que factores sociodemográficos explican solo ~10% de la variación de reportes entre áreas (no publica tasas per cápita) — [mySociety 2016](https://www.mysociety.org/2016/11/23/fixmystreet-why-do-some-areas-report-more-than-others/)

### Inferences
- [S] Población del Reino Unido ≈ 68 millones (no verificada en esta sesión).
- [C] Tasa de referencia FixMyStreet: 568,000 / 68,000,000 × 1,000 ≈ **8.4 reportes por 1,000 hab./año** (con la cifra de 144,000/año sería ≈ 2.1).
- [C] Ate (669,000 hab.):
  - Bajo (2/1,000/año): 1,338/año ≈ **112/mes**
  - Medio (8.4/1,000/año): 5,620/año ≈ **468/mes**
  - Alto (25/1,000/año, campaña municipal fuerte): 16,725/año ≈ **1,394/mes**
- [S] Volúmenes del modelo de costos (escenario medio): **piloto (1 muni) = 500 reportes/mes; 5 munis = 2,000/mes; 15 munis = 5,000/mes** (distritos más pequeños que Ate). Escenario alto = ×3.
- [S] Tipo de cambio de trabajo para todos los cálculos: **S/ 3.4459/USD**. Sensibilidad: con S/ 3.30 los montos en soles bajan ~4%.

### Gaps
- No se encontró dato publicado de volumen de reclamos/denuncias vecinales recibidos por la Municipalidad de Ate (call center, Libro de Reclamaciones o serenazgo) ni tasas de SeeClickFix per cápita. Recomendable pedirlo vía Ley de Transparencia (Ley 27806) a Ate o revisar su boletín estadístico.
- No se pudo abrir la nota oficial del INEI (HTTP 418); la cifra 669 mil proviene del snippet. Población censo 2017 de Ate no verificada en esta sesión.
- Serie oficial BCRPData (tipo de cambio interbancario venta, código PD04640PD) no se consultó directamente; verificar el valor del día de cierre del informe.

### Referencias APA 7
- Superintendencia del Mercado de Valores. (2026). *Tipo de cambio*. https://www.smv.gob.pe/simv/Frm_LisTipoCambio?data=534F69082561375690E675E25D8E2E2BC75A872F7F
- Banco Central Europeo. (2026). *Euro foreign exchange reference rates*. https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
- Instituto Nacional de Estadística e Informática. (2026). *Censos Nacionales 2025: Lima Metropolitana continúa siendo la provincia más poblada*. https://www.gob.pe/institucion/inei/noticias/1417313-censos-nacionales-2025-lima-metropolitana-continua-siendo-la-provincia-mas-poblada
- mySociety. (2023). *mySociety Impact Report 2023*. https://research.mysociety.org/html/impact-report-2023/

## 2. Automatización: n8n Cloud vs n8n Community (self-hosted)

### Takeaway
n8n Cloud Starter (€20/mes anual, 2,500 ejecuciones) basta para el piloto; con 5 municipalidades se necesita Pro (€50, 10,000 ejecuciones); a 15 municipalidades se supera Pro y el plan Business (€667) es inviable, por lo que conviene **auto-hospedar n8n Community (gratis) en un VPS de US$ 6–12/mes**.

### Cited Findings
- [F] n8n Cloud **Starter: €20/mes** (facturación anual), **2,500 ejecuciones/mes**, 5 ejecuciones concurrentes — [n8n, Plans and Pricing](https://n8n.io/pricing/)
- [F] n8n **Pro: €50/mes** (anual), **10,000 ejecuciones/mes**, 50 concurrentes, historial de workflows — [n8n, Pricing](https://n8n.io/pricing/)
- [F] n8n **Business: €667/mes** (anual), 40,000 ejecuciones, SSO/SAML, Git; la página lo marca como "self-hosted only" — [n8n, Pricing](https://n8n.io/pricing/)
- [F] Enterprise: precio a medida; **Community Edition: gratuita** (open source, auto-hospedada) — [n8n, Pricing](https://n8n.io/pricing/)
- [F] La facturación anual ahorra ~17% frente a la mensual — [n8n, Pricing](https://n8n.io/pricing/)
- [F] DigitalOcean Basic Droplet: **US$ 6/mes** (1 GiB RAM, 1 vCPU, 25 GiB SSD, 1,000 GiB transferencia); **US$ 12/mes** (2 GiB, 1 vCPU, 50 GiB) — [DigitalOcean, Droplet pricing](https://www.digitalocean.com/pricing/droplets)

### Inferences
- [C] Conversión: Starter €20 × 1.1355 = **US$ 22.71 ≈ S/ 78.26**; Pro €50 × 1.1355 = **US$ 56.78 ≈ S/ 195.65**; Business €667 × 1.1355 = **US$ 757.38**.
- [C] Pago mensual estimado (sin descuento anual del 17%): Starter ≈ €20/0.83 ≈ €24 (≈ US$ 27.4); Pro ≈ €60 (≈ US$ 68.4). Valor aproximado, verificar en la web.
- [S] Ejecuciones por reporte = 2 (webhook de clasificación IA + workflow de notificación/cambio de estado) + 30 ejecuciones/mes del verificador diario de vencidos (un solo cron que recorre todas las municipalidades).
- [C] Piloto: 500×2+30 = 1,030 ejec. → **Starter**. 5 munis: 2,000×2+30 = 4,030 → **Pro**. 15 munis: 5,000×2+30 = 10,030 → excede Pro → **self-host** (US$ 12 droplet) o rediseñar para 1 ejecución/reporte (5,030 → Pro).
- [C] Escenario alto (×3): 5 munis = 12,030 ejec. → ya excede Pro; auto-hospedaje recomendable desde 5 munis.
- [Inferencia] Auto-hospedar traslada costo a personas (actualizaciones, backups, seguridad), pero permite controlar la ubicación de datos (ver sección 9).

### Gaps
- No se verificó el precio de ejecuciones adicionales (overage) en n8n Cloud Pro ni el precio exacto con facturación mensual.
- No se verificó si Business está disponible en Cloud a la fecha (la página lo indica "self-hosted only").

### Referencias APA 7
- n8n GmbH. (2026). *Plans and pricing*. https://n8n.io/pricing/
- DigitalOcean. (2026). *Droplet pricing*. https://www.digitalocean.com/pricing/droplets

## 3. Costo de la clasificación con LLM (por reporte y por 1,000 reportes)

### Takeaway
Con ~300 tokens de entrada + ~100 de salida, clasificar 1,000 reportes cuesta entre **US$ 0.055 (GPT-5 nano)** y **US$ 0.80 (Claude Haiku 4.5)**, es decir, menos de S/ 3 por mil reportes: el LLM es un costo **despreciable** frente al hosting y las personas.

### Cited Findings
- [F] OpenAI (estándar, por 1M tokens entrada/salida): **gpt-5-nano $0.05/$0.40; gpt-4.1-nano $0.10/$0.40; gpt-4o-mini $0.15/$0.60; gpt-5.4-nano $0.20/$1.25; gpt-5-mini $0.25/$2.00** — [OpenAI, API Pricing](https://developers.openai.com/api/docs/pricing)
- [F] Anthropic: **Claude Haiku 4.5 $1/MTok entrada, $5/MTok salida**; Batch API −50% ($0.50/$2.50); uso de herramientas añade ~496 tokens de prompt de sistema en Haiku 4.5; los modelos Claude 4.6+ con `inference_geo: "us"` cuestan 1.1× — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [F] Google Gemini (tier pagado, por 1M tokens texto): **2.5 Flash-Lite $0.10/$0.40; 3.1 Flash-Lite $0.25/$1.50; 2.5 Flash $0.30/$2.50; 3.5 Flash-Lite $0.30/$2.50; 3.5 Flash $1.50/$9.00; 3.8/3.7/3.6 Flash $0.75/$3.75 hasta el 31-12-2026 y $1.50/$7.50 desde el 01-01-2027**; existe tier gratuito y Batch/Flex con −50% — [Google AI for Developers, Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)

### Inferences
- [C] Fórmula: costo/reporte = (300 × precio_entrada + 100 × precio_salida) / 1,000,000. Resultados por 1,000 reportes (USD | S/ a 3.4459):
  - gpt-5-nano: (300×0.05 + 100×0.40)/1e6 = $0.000055 → **$0.055 | S/ 0.19**
  - gpt-4.1-nano: **$0.070 | S/ 0.24**
  - Gemini 2.5 Flash-Lite: **$0.070 | S/ 0.24**
  - gpt-4o-mini: **$0.105 | S/ 0.36**
  - gpt-5.4-nano: **$0.185 | S/ 0.64**
  - Gemini 3.1 Flash-Lite: **$0.225 | S/ 0.78**
  - gpt-5-mini: **$0.275 | S/ 0.95**
  - Gemini 2.5 Flash / 3.5 Flash-Lite: **$0.340 | S/ 1.17**
  - Gemini 3.8 Flash: **$0.60 | S/ 2.07** (2026) → **$1.20 | S/ 4.14** (2027)
  - Claude Haiku 4.5: (300×1 + 100×5)/1e6 = $0.0008 → **$0.80 | S/ 2.76**; Batch **$0.40**; con tool use (796 tokens entrada) **≈ $1.30**
  - Gemini 3.5 Flash: **$1.35 | S/ 4.65**
- [Inferencia] Los modelos "razonadores" (familia GPT-5) pueden generar tokens de razonamiento facturados como salida; usar el nivel de razonamiento mínimo o un modelo no razonador para clasificación. Se recomienda presupuestar con Haiku 4.5 (~US$ 0.0008/reporte) como cota superior conservadora.
- [C] A 5,000 reportes/mes (15 munis) el peor caso razonable (Haiku 4.5) = 5 × $0.80 = **US$ 4/mes (S/ 13.8)**.

### Gaps
- No se verificó la tokenización real de textos en español (más tokens por palabra que en inglés); conviene medir con 50 reportes reales.
- Las tarifas de OpenAI vienen de un resumen automático de la página oficial; verificar visualmente antes de citar.

### Referencias APA 7
- OpenAI. (2026). *API pricing*. https://developers.openai.com/api/docs/pricing
- Anthropic. (2026). *Pricing*. https://platform.claude.com/docs/en/about-claude/pricing
- Google. (2026). *Gemini Developer API pricing*. https://ai.google.dev/gemini-api/docs/pricing

## 4. Almacenamiento de imágenes (fotos de reportes)

### Takeaway
**Cloudflare R2** es la opción más barata y predecible (10 GB gratis, US$ 0.015/GB-mes, sin costo de egreso); incluso a 15 municipalidades el costo del primer año es < US$ 1/mes. Cloudinary Free (25 créditos) sirve para el piloto pero se agota al crecer (Plus US$ 89–99/mes).

### Cited Findings
- [F] Cloudflare R2 Standard: **US$ 0.015/GB-mes**; Class A US$ 4.50/millón; Class B US$ 0.36/millón; **egreso gratis**; capa gratuita de **10 GB-mes, 1M ops Clase A y 10M ops Clase B** al mes — [Cloudflare, R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [F] Cloudinary Free: **25 créditos/mes**; 1 crédito = 1,000 transformaciones **o** 1 GB de almacenamiento **o** 1 GB de ancho de banda. **Plus: US$ 99/mes (US$ 89 anual), 225 créditos** — [Cloudinary, Pricing](https://cloudinary.com/pricing)

### Inferences
- [S] 1.5 fotos por reporte, comprimidas en el navegador a ~300 KB → ~0.45 MB por reporte.
- [C] Piloto: 500 × 0.45 MB = 225 MB/mes → 2.7 GB al año → **US$ 0 en R2** (dentro de los 10 GB gratis).
- [C] 15 munis: 5,000 × 0.45 MB = 2.25 GB/mes → 27 GB al mes 12 → (27 − 10) × 0.015 = **US$ 0.26/mes** al final del año 1; operaciones (≈10,000 PUT/mes) dentro del tier gratuito.
- [C] En Cloudinary, 27 GB almacenados + ancho de banda de visualización > 25 créditos → requiere Plus (**US$ 89–99/mes**), ~300 veces más que R2.

### Gaps
- No se consultaron AWS S3 ni Firebase Storage en esta sesión (precios no verificados). Tampoco si la capa gratuita de Cloudinary admite uso comercial.

### Referencias APA 7
- Cloudflare. (2026). *R2 pricing*. https://developers.cloudflare.com/r2/pricing/
- Cloudinary. (2026). *Pricing*. https://cloudinary.com/pricing

## 5. Hosting (frontend, backend, PostgreSQL), dominio y SSL

### Takeaway
Una arquitectura de bajo costo (Vercel Pro para el frontend TanStack Start + droplet de DigitalOcean para el backend + PostgreSQL administrado) cuesta **~US$ 47/mes en el piloto** y ~US$ 106/mes a 15 municipalidades (sin n8n ni notificaciones). Vercel Hobby no sirve porque prohíbe uso comercial.

### Cited Findings
- [F] Vercel **Hobby: US$ 0, solo uso personal no comercial**; **Pro: US$ 20/mes por asiento de desarrollador**, 1 TB Fast Data Transfer, 10M solicitudes CDN, US$ 20 de crédito incluido; invocaciones extra desde US$ 0.60/millón — [Vercel, Pricing](https://vercel.com/pricing)
- [F] DigitalOcean Managed PostgreSQL: nodo básico **1 GiB RAM / 1 vCPU / 10–30 GiB: US$ 15.15/mes**; almacenamiento adicional US$ 0.215/GiB-mes — [DigitalOcean, Managed Databases pricing](https://www.digitalocean.com/pricing/managed-databases)
- [F] DigitalOcean Droplets: US$ 4 (512 MiB), **US$ 6 (1 GiB)**, **US$ 12 (2 GiB)**, **US$ 18 (2 GiB, 2 vCPU)** por mes — [DigitalOcean, Droplet pricing](https://www.digitalocean.com/pricing/droplets)

### Inferences
- [S] Backend Spring Boot necesita ≥ 2 GiB RAM (droplet US$ 12–18); un backend Node podría correr en US$ 6.
- [C] Piloto: Vercel Pro 20 + droplet 12 + PostgreSQL 15.15 = **US$ 47.15 ≈ S/ 162.5/mes**.
- [C] 15 munis: Vercel Pro 2 asientos 40 + 2 droplets × 18 = 36 + 2 nodos PostgreSQL (aprox. primario + réplica) 30.30 = **US$ 106.30 ≈ S/ 366.3/mes**.
- [S] Dominio: **US$ 3/mes (~S/ 10)** como supuesto prorrateado (p. ej. .pe o .com); SSL gratuito con Let's Encrypt o el incluido en Vercel/Cloudflare (no verificado en esta sesión).
- [Inferencia] Render, Railway, AWS Lightsail, Azure y GCP no se pudieron comparar con datos verificados; DigitalOcean no tiene región en Perú (su región más cercana es en EE. UU.), lo cual es relevante para la sección 9.

### Gaps
- Render pricing no se pudo leer (la página no devolvió la tabla); Railway, Netlify, Lightsail, Azure, GCP y AWS (incl. RDS y región Lima/Santiago) no se verificaron.
- Precio de dominio .pe (Red Científica Peruana / punto.pe) no verificado.
- No se verificó el precio del nodo standby (alta disponibilidad) en DigitalOcean.

### Referencias APA 7
- Vercel Inc. (2026). *Pricing*. https://vercel.com/pricing
- DigitalOcean. (2026). *Managed databases pricing*. https://www.digitalocean.com/pricing/managed-databases

## 6. Notificaciones (WhatsApp Business API, correo, SMS)

### Takeaway
WhatsApp es el componente variable más caro: en Perú cada mensaje *utility* cuesta **US$ 0.03 desde el 01-10-2026** (antes US$ 0.02), y desde esa fecha también se cobran las plantillas utility enviadas dentro de la ventana de 24 h. Dos avisos por reporte = **US$ 0.06 (S/ 0.21) por reporte**, 75 veces más que la clasificación IA.

### Cited Findings
- [F] Perú, tarifas por mensaje entregado (oct-2026): **Marketing US$ 0.0703; Utility/Authentication US$ 0.03** (subió de US$ 0.02 a US$ 0.03 el 01-10-2026) — [Flowcall, WhatsApp Business API Pricing (Oct 2026)](https://www.flowcall.co/blog/whatsapp-business-api-pricing) (fuente secundaria)
- [F] Desde el 1 de octubre de 2026 una plantilla utility enviada con la ventana abierta "cuesta lo mismo que cualquier otra plantilla utility"; cada número recibe **1,000 mensajes de servicio gratis al mes** — [Flowcall](https://www.flowcall.co/blog/whatsapp-business-api-pricing)
- [F] **Contradicción**: la documentación oficial de Meta consultada aún dice que "las plantillas utility entregadas dentro de una ventana de atención abierta son gratuitas", y que Meta solo cambia precios el día 1 de cada trimestre; las tarifas exactas están en CSV descargables — [Meta for Developers, WhatsApp pricing](https://developers.facebook.com/docs/whatsapp/pricing)
- [F] El modelo vigente desde el 01-07-2025 cobra por plantilla entregada según categoría y país — [Blueticks, WhatsApp API Pricing 2026](https://blueticks.co/blog/whatsapp-business-api-pricing-2026)

### Inferences
- [S] 2 mensajes utility por reporte (recepción + resolución); el BSP (Twilio, 360dialog, etc.) puede sumar un margen no incluido aquí.
- [C] Piloto: 500 × 2 × 0.03 = **US$ 30/mes (S/ 103.4)**; 5 munis: 2,000 × 2 × 0.03 = **US$ 120 (S/ 413.5)**; 15 munis: 5,000 × 2 × 0.03 = **US$ 300 (S/ 1,033.8)**.
- [Inferencia] Alternativas para bajar costo: (a) notificar por correo y estado en la web (≈ US$ 0 en capas gratuitas); (b) que el ciudadano inicie la conversación (mensajes de servicio, 1,000 gratis/mes por número); (c) cobrar WhatsApp como módulo adicional a la municipalidad.

### Gaps
- No se descargó el CSV oficial de tarifas de Meta para confirmar US$ 0.03; la fuente es secundaria y contradice parcialmente la doc oficial vista. Verificar en business.whatsapp.com.
- No se verificaron precios de correo transaccional (Resend, Amazon SES, Brevo) ni SMS a Perú (Twilio).

### Referencias APA 7
- Flowcall. (2026). *WhatsApp Business API pricing (Oct 2026): Rates by country*. https://www.flowcall.co/blog/whatsapp-business-api-pricing
- Meta Platforms. (2026). *Pricing on the WhatsApp Business Platform*. https://developers.facebook.com/docs/whatsapp/pricing

## 7. Mapas (Leaflet + teselas de OpenStreetMap)

### Takeaway
Leaflet es gratuito, pero el servidor de teselas `tile.openstreetmap.org` **no tiene SLA** y advierte que a servicios comerciales se les puede retirar el acceso en cualquier momento; para un SaaS municipal conviene presupuestar un proveedor de teselas o teselas propias.

### Cited Findings
- [F] "Availability is best-effort: there is no SLA or guarantee"; pueden bloquear "without notice" si el uso degrada el servicio — [OSMF, Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)
- [F] "Commercial services, or those that seek donations, should be especially aware that access may be withdrawn at any point" — [OSMF, Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)
- [F] Obligatorio: atribución visible, User-Agent único que identifique la app, no enviar no-cache, cachear ≥ 7 días; prohibido descarga masiva y uso offline; recomiendan teselas auto-hospedadas o proveedores alternativos — [OSMF, Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)

### Inferences
- [Inferencia] En el piloto el uso de OSM es aceptable cumpliendo la política; a 5–15 munis debe migrarse a un proveedor comercial o a teselas propias (p. ej. PMTiles en R2, costo marginal ≈ almacenamiento).
- [S] Partida de mapas: US$ 0 en piloto; reserva de US$ 0–25/mes en crecimiento (no verificada).

### Gaps
- No se verificaron precios de MapTiler, Stadia Maps, Thunderforest o Mapbox en esta sesión.

### Referencias APA 7
- OpenStreetMap Foundation. (2026). *Tile usage policy*. https://operations.osmfoundation.org/policies/tiles/

## 8. Costos de personal y formalización (salarios, SACS, RMT, IGV, factura electrónica)

### Takeaway
Un desarrollador junior en Lima cuesta entre **S/ 1,200 y S/ 4,500/mes** según la fuente (rango amplio); el piso legal sube a **S/ 1,230 (RMV) desde el 01-10-2026**. Constituir una SACS cuesta < S/ 100 vía SID-Sunarp, y el Régimen MYPE Tributario grava 10% de la renta neta hasta 15 UIT (S/ 82,500 en 2026). Las personas son, por lejos, el mayor costo del modelo.

### Cited Findings
- [F] Salario promedio de desarrollador junior en Perú: **S/ 1,188/mes** (Indeed) — [Indeed Perú](https://pe.indeed.com/career/desarrollador-junior/salaries)
- [F] Programador junior: promedio **S/ 1,672/mes** en Perú; **S/ 1,449/mes** en Lima (Indeed) — [Indeed Perú](https://pe.indeed.com/career/programador-junior/salaries); [Indeed Lima](https://pe.indeed.com/career/programador-junior/salaries/Lima--Lima)
- [F] Programador junior: mediana **S/ 1,545/mes** (Computrabajo, snippet; la página no cargó al consultarla) — [Computrabajo](https://pe.computrabajo.com/salarios/programadora-junior)
- [F] Junior 0–2 años: **S/ 2,500–4,500** en corporativos locales; S/ 3,000–5,500 en boutiques (blog de reclutamiento, 2026) — [Catalizadora, Sueldos reales desarrollo software Perú 2026](https://catalizadora.ai/blog/desarrollo-de-software-sueldo-peru)
- [F] **UIT 2026 = S/ 5,500** (D.S. 301-2025-EF) — [LP Derecho](https://lpderecho.pe/valor-uit-2026-decreto-supremo-301-2025-ef/)
- [F] **RMV sube de S/ 1,130 a S/ 1,230 desde el 01-10-2026** (D.S. 015-2026-TR), con un segundo tramo hasta S/ 1,300 en el primer semestre de 2027 (snippet) — [Infobae, 30-09-2026](https://www.infobae.com/peru/2026/09/30/sueldo-minimo-en-peru-como-evoluciono-en-tres-decadas-la-fecha-del-alza-y-cual-es-el-nuevo-monto-que-figurara-en-tu-boleta-de-pago/); [El Peruano](https://busquedas.elperuano.pe/dispositivo/EX/2559163-1)
- [F] SACS: constitución 100% digital vía SID-Sunarp, costo aproximado **S/ 60** y menos de 7 días; otra fuente detalla derechos registrales S/ 18.70 + S/ 59.40 = **S/ 78.10**; exoneración de derechos si se inicia por CDE y el capital no supera 1 UIT — [Gestión](https://gestion.pe/tu-dinero/ocho-claves-a-considerar-si-busca-constituir-una-empresa-por-internet-via-sacs-noticia/); [TrámitesPerú](https://tramitesperu.com/sunarp/constitucion-empresa/)
- [F] **Régimen MYPE Tributario**: ingresos hasta 1,700 UIT; Impuesto a la Renta **10% hasta 15 UIT** de renta neta y **29.5% sobre el exceso** — [mypes.pe](https://mypes.pe/recursos/como-constituir-empresa-peru)

### Inferences
- [S] Salario base modelado: dev junior **S/ 3,000**; soporte/implementación **S/ 1,800**; carga patronal **9% (EsSalud)** bajo régimen laboral de microempresa (sin CTS ni gratificaciones obligatorias en REMYPE — no verificado en esta sesión); contador externo **S/ 400/mes**.
- [C] 5 munis: (3,000 + 1,800) × 1.09 = **S/ 5,232/mes ≈ US$ 1,518**.
- [C] 15 munis: (2 × 3,000 + 1,800) × 1.09 + 400 = **S/ 8,902/mes ≈ US$ 2,583**.
- [S] Piloto: fundadores sin sueldo (proyecto académico) → S/ 0.
- [C] 15 UIT = 15 × 5,500 = **S/ 82,500** de renta neta anual gravada al 10%.
- [Inferencia] El **IGV 18%** se agrega al precio facturado a la municipalidad (no es costo de la empresa, pero sube el precio que ve el cliente); la factura electrónica es obligatoria y puede emitirse gratis desde SUNAT Operaciones en Línea (no verificado en esta sesión). Los servicios digitales importados (OpenAI, n8n, Vercel) pueden generar IGV por "utilización de servicios", recuperable como crédito fiscal.

### Gaps
- Michael Page/Laborum 2026 no consultados; las cifras de Indeed/Computrabajo son promedios autodeclarados con muestras no publicadas aquí.
- No se verificaron: régimen laboral REMYPE (beneficios), pagos a cuenta del RMT (1%/1.5%), Nuevo RUS (no aplica a SAC/SACS — por confirmar), detracciones a servicios pagados por entidades públicas, ni requisito de RNP (Registro Nacional de Proveedores, OSCE/OECE) para vender al Estado.

### Referencias APA 7
- Indeed. (2026). *Sueldo de Desarrollador/a junior en Perú*. https://pe.indeed.com/career/desarrollador-junior/salaries
- Catalizadora. (2026). *Sueldos reales desarrollo software Perú 2026*. https://catalizadora.ai/blog/desarrollo-de-software-sueldo-peru
- Ministerio de Economía y Finanzas. (2025). *Decreto Supremo N.° 301-2025-EF* [vía LP Derecho]. https://lpderecho.pe/valor-uit-2026-decreto-supremo-301-2025-ef/
- Gestión. (s. f.). *Constitución de mypes vía internet: ocho claves a considerar si busca crear una SACS*. https://gestion.pe/tu-dinero/ocho-claves-a-considerar-si-busca-constituir-una-empresa-por-internet-via-sacs-noticia/

## 9. Residencia de datos y seguridad para clientes del sector público

### Takeaway
Las entidades públicas peruanas deben aplicar la **NTP ISO/IEC 27001** (obligatoria) y, según los Lineamientos de Nube de la SEGDI-PCM (2018), son dueñas de sus datos y **pueden elegir su ubicación geográfica**; no se halló una obligación explícita de alojar en Perú, pero sí la exigencia de que el proveedor de nube demuestre controles ISO 27001, lo que favorece AWS/Azure/GCP certificados y documentación de seguridad.

### Cited Findings
- [F] Lineamientos para el Uso de Servicios en la Nube para entidades de la Administración Pública, aprobados por **Resolución de Secretaría de Gobierno Digital N.° 001-2018-PCM/SEGDI** — [gob.pe, Lineamientos_Nube.PDF](https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF)
- [F] Las entidades públicas son dueñas de los datos y pueden elegir la ubicación geográfica de almacenamiento; los proveedores deben cumplir y demostrar las medidas de seguridad de la NTP ISO/IEC 27001 pertinentes — [gob.pe, Lineamientos de Nube](https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF)
- [F] **R.M. N.° 004-2016-PCM** aprobó el uso obligatorio de la NTP ISO/IEC 27001:2014 en las entidades del Sistema Nacional de Informática (hoy actualizada a la versión 2022) — [Educación en Red / PCM](https://www.educacionenred.pe/noticia/?portada=88547)
- [F] Anthropic cobra 1.1× por inferencia restringida a EE. UU. y Bedrock/Vertex cobran +10% por endpoints regionales — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

### Inferences
- [Inferencia] Requisitos que pueden aumentar costos: (a) proveedor con certificación ISO 27001 y SLA (descarta OSM gratis y planes "hobby"); (b) backups, cifrado y registros de auditoría; (c) posible preferencia por región en Sudamérica (p. ej. AWS São Paulo/Santiago o Lima si existe) con precios más altos que EE. UU.; (d) cumplimiento de la Ley 29733 de Protección de Datos Personales (fotos y ubicación del ciudadano), que no fue verificada aquí.
- [S] Reserva de seguridad/cumplimiento: +20% sobre infraestructura a partir de 5 munis (supuesto, no cuantificado con fuentes).

### Gaps
- No se verificó el texto actualizado (2022–2026) de la norma de seguridad digital (D.S. 029-2021-PCM, Reglamento de Gobierno Digital) ni si exige localización nacional para ciertos datos.
- No se verificó el costo de una certificación ISO 27001 para la propia startup (probablemente no exigida en un piloto, sí en licitaciones grandes).

### Referencias APA 7
- Presidencia del Consejo de Ministros, Secretaría de Gobierno Digital. (2018). *Lineamientos para el uso de servicios en la nube para entidades de la Administración Pública del Estado peruano*. https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF

## 10. Modelo de costos consolidado (piloto, 5 y 15 municipalidades) e insumos para el punto de equilibrio

### Takeaway
Costo mensual estimado (escenario medio, TC 3.4459): **piloto ≈ US$ 73 (S/ 252) sin WhatsApp / US$ 103 (S/ 356) con WhatsApp**; **5 munis ≈ US$ 1,633 (S/ 5,627) / US$ 1,753 (S/ 6,040)**; **15 munis ≈ US$ 2,709 (S/ 9,335) / US$ 3,009 (S/ 10,368)**. El costo por municipalidad baja de ~S/ 1,125 (5 munis) a ~S/ 622 (15 munis) sin WhatsApp: el precio mínimo de equilibrio es aprox. **S/ 750–1,450/mes por municipalidad + IGV** según escala.

### Cited Findings
- Todos los precios unitarios usados provienen de las secciones 2–8: n8n (€20/€50), Vercel Pro (US$ 20/asiento), DigitalOcean (US$ 12/18 droplet; US$ 15.15 PostgreSQL), Haiku 4.5 (US$ 0.0008/reporte), R2 (US$ 0.015/GB > 10 GB), WhatsApp utility Perú (US$ 0.03) — [n8n](https://n8n.io/pricing/); [Vercel](https://vercel.com/pricing); [DigitalOcean](https://www.digitalocean.com/pricing/droplets); [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing); [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/); [Flowcall](https://www.flowcall.co/blog/whatsapp-business-api-pricing)

### Inferences
**[C] Tabla de costos mensuales (USD; escenario medio)**

| Partida | Piloto (1 muni, 500 rep/mes) | 5 munis (2,000 rep/mes) | 15 munis (5,000 rep/mes) |
|---|---|---|---|
| Frontend Vercel Pro | 20.00 | 20.00 | 40.00 (2 asientos) |
| Backend (droplet DO) | 12.00 | 18.00 | 36.00 (2 × 18) |
| PostgreSQL administrado DO | 15.15 | 15.15 | 30.30 (2 nodos, [S]) |
| n8n | 22.71 (Cloud Starter) | 56.78 (Cloud Pro) | 12.00 (self-host, droplet) |
| LLM (Haiku 4.5, cota alta) | 0.40 | 1.60 | 4.00 |
| Imágenes (R2) | 0.00 | 0.00 | 0.26 |
| Dominio [S] | 3.00 | 3.00 | 3.00 |
| **Infraestructura sin WhatsApp** | **73.26 (S/ 252.45)** | **114.52 (S/ 394.64)** | **125.55 (S/ 432.65)** |
| WhatsApp (2 utility/rep × 0.03) | 30.00 | 120.00 | 300.00 |
| **Infraestructura con WhatsApp** | **103.26 (S/ 355.82)** | **234.52 (S/ 808.15)** | **425.56 (S/ 1,466.42)** |
| Personas (sección 8) | 0 | 1,518.33 (S/ 5,232) | 2,583.36 (S/ 8,902) |
| **TOTAL sin WhatsApp** | **73.26 (S/ 252.45)** | **1,632.85 (S/ 5,626.64)** | **2,708.91 (S/ 9,334.65)** |
| **TOTAL con WhatsApp** | **103.26 (S/ 355.82)** | **1,752.85 (S/ 6,040.15)** | **3,008.91 (S/ 10,368.42)** |
| Costo por muni sin WA | S/ 252.45 | S/ 1,125.33 | S/ 622.31 |
| Costo por muni con WA | S/ 355.82 | S/ 1,208.03 | S/ 691.23 |
| Precio mínimo por muni + IGV 18% (sin WA / con WA) | S/ 297.89 / S/ 419.87 | S/ 1,327.89 / S/ 1,425.48 | S/ 734.33 / S/ 815.65 |

Operaciones: conversión USD→S/ × 3.4459; personas S/ → USD ÷ 3.4459; "precio mínimo + IGV" = costo por muni × 1.18 (no incluye impuesto a la renta ni margen).

**[C] Insumos para el punto de equilibrio**
- **Costos fijos mensuales (CF)**: infraestructura base (~US$ 47–106 hosting + n8n US$ 12–57 + dominio) + personas (S/ 0 / 5,232 / 8,902).
- **Costo variable por reporte (CV)**: LLM US$ 0.00006–0.0008 + almacenamiento ≈ US$ 0.00001 + WhatsApp US$ 0.06 (si se usa) → **≈ US$ 0.06 (S/ 0.21) con WhatsApp; ≈ US$ 0.001 sin WhatsApp**.
- **Costo variable por municipalidad**: onboarding/capacitación y soporte (horas de la persona de soporte) — [S] no cuantificado con fuentes.
- **Fórmula**: N° de municipalidades de equilibrio = CF / (Precio mensual sin IGV − CV × reportes por muni). Ejemplo [C] con precio S/ 1,000 sin IGV, CF = S/ 9,335 − (15 × CV ≈ 0) → ~9.3 → **10 municipalidades** para cubrir el escenario de equipo de 15 munis; con precio S/ 1,500 → ~6.2 → **7 municipalidades**.
- **Escenario alto (×3 reportes)**: infraestructura casi no cambia (LLM e imágenes < US$ 15), pero WhatsApp se triplica (US$ 900/mes a 15 munis) → cobrar notificaciones por volumen o como módulo.
- **Sensibilidad principal**: personas (≈ 85–95% del costo en crecimiento) > WhatsApp > n8n/hosting > LLM/almacenamiento (despreciables).

### Gaps
- No incluye: impuesto a la renta, IGV no recuperable, comisiones bancarias, costos de venta a municipalidades (licitaciones, RNP, tiempos de pago del Estado), ni marketing.
- Supuestos de volumen (reportes por municipalidad) y de salarios son los de mayor incertidumbre; validar con datos reales del piloto en Ate.

### Referencias APA 7
- Ver referencias de las secciones 1–9.
