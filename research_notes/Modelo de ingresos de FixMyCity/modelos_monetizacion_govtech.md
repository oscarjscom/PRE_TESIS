# Modelos de monetización de apps y su aplicabilidad a GovTech / B2G (caso FixMyCity)

> Notas de investigación (1 oct 2026). Contexto: FixMyCity, startup estudiantil (pre-tesis TECSUP, línea StartUp). Web app: el vecino reporta gratis (foto + ubicación + descripción), una IA clasifica la categoría y asigna la urgencia, y la municipalidad gestiona en un dashboard (cola de prioridad, analítica, mapa público). Piloto: Municipalidad de Ate (Lima).
> Convención: **[DATO]** = hecho con fuente; **[INFERENCIA]** = razonamiento propio, no citado. Las referencias APA 7 están al final, dentro de la última sección.
> Advertencia metodológica: los PDF de CAF (scioteca.caf.com) y del BID (publications.iadb.org) bloquearon la descarga automática (Incapsula / HTML en lugar de PDF). Sus cifras se tomaron de notas de prensa o reseñas que citan esos informes. Conviene que el equipo descargue los originales manualmente para citarlos de forma directa.

---

## P1. ¿Cuáles son los principales modelos de monetización de apps y software? (definiciones y ejemplos)

### Takeaway
La literatura de modelos de negocio clasifica las fuentes de ingreso en venta de activos, cuota por uso, suscripción, licenciamiento, comisión (brokerage) y publicidad, y trata lo "gratis" (freemium, subsidio cruzado, publicidad) como un patrón aparte. En apps de consumo dominan lo gratuito, la publicidad y las compras o suscripciones in-app. En software B2B y B2G domina la suscripción recurrente (SaaS), a menudo combinada con cuotas de implementación y servicios.

### Cited Findings
**Marco conceptual (fuente académica / libro)**
- Osterwalder y Pigneur distinguen siete tipos de "flujos de ingreso": venta de activos, cuota por uso, cuota de suscripción, préstamo/alquiler/leasing, licenciamiento, comisión de intermediación (brokerage fees) y publicidad. También describen "lo gratis como modelo de negocio" en tres variantes: plataformas multilaterales financiadas por publicidad, freemium y "cebo y anzuelo" (bait & hook) — [Osterwalder & Pigneur, 2010, *Business Model Generation*](https://www.wiley.com/en-us/Business+Model+Generation%3A+A+Handbook+for+Visionaries%2C+Game+Changers%2C+and+Challengers-p-9780470876411).
- Gassmann, Frankenberger y Csik catalogan 55 patrones de modelo de negocio recurrentes (entre ellos freemium, suscripción, licenciamiento, white label, open source, *leverage customer data*, etc.) — [Gassmann et al., 2014, *The Business Model Navigator*](https://www.pearson.com/en-gb/subject-catalog/p/business-model-navigator-the/P200000004329). *(Libro de referencia; no se revisó el texto completo en esta sesión, solo se cita su tipología general.)*

**Datos de mercado de apps de consumo (fuentes de la industria, calidad media: blogs que agregan informes de Sensor Tower / data.ai)**
- Alrededor del 95 % de las apps de App Store y Google Play son de descarga gratuita. Dos tercios de las apps no-juego con mayor recaudación en la App Store de EE. UU. usan alguna estructura freemium — [Adapty, s. f., "Freemium app monetization strategies"](https://adapty.io/blog/freemium-app-monetization-strategies/).
- En marzo de 2024 el modelo más usado era la publicidad in-app (31 % de las apps a nivel global y 25 % en EE. UU.). Según *State of Mobile 2025* de data.ai, las apps de suscripción superan los US$ 50 mil millones en gasto de consumidores. El ingreso por compras in-app en iOS y Google Play fue de US$ 150 mil millones en 2024 (Sensor Tower) — [Median.co, 2024, "Mobile app monetization statistics 2024"](https://median.co/blog/mobile-app-monetization-statistics-2024-trends-earnings-insights); [Adapty, s. f., "How do free apps make money?"](https://adapty.io/blog/how-do-free-apps-make-money/). *(Cifras de segunda mano: verificar en los informes originales de Sensor Tower y data.ai antes de citarlas en la tesis.)*

**Definiciones operativas con ejemplos documentados (aplicados a software para gobierno)**
- **SaaS / suscripción anual recurrente:** el ingreso recurrente se valora mucho más que el trabajo por proyecto. Tyler Technologies (líder de software para gobiernos locales en EE. UU.) declaró en 2020 que el 73 % de sus ingresos era recurrente. Las métricas clave en GovTech SaaS son ARR, *Rule of 40*, retención neta de ingresos (NRR, con meta >100 % e ideal 110-120 %) y concentración de clientes. GTY Technology reportó en 2019 una NRR de entre 96 % y 134 % según la unidad de negocio — [Ressler, 2021, GovTech.com](https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies).
- **Precio por tramos de población servida:** Esri ofrece a gobiernos municipales y condados pequeños un *Enterprise Agreement* con precio anual fijo por población: Nivel 1 hasta 25 000 habitantes, Nivel 2 de 25 001 a 50 000, Nivel 3 de 50 001 a 100 000, … hasta el Nivel 6 de 150 001 a 250 000 — [Esri, s. f., "Programmatic Enterprise Agreement – Licensing details"](https://www.esri.com/en-us/enterprise-agreement/programmatic/overview/licensing-details).
- **Precio por residente:** ProudCity (webs municipales) cobra 1 centavo de dólar por residente al mes, con un mínimo de US$ 250 mensuales, más 20 centavos por residente por única vez por el onboarding — según el resumen de búsqueda de [Monetizely, s. f., "How to price your SaaS product for government clients"](https://www.getmonetizely.com/articles/how-to-price-your-saas-product-for-government-clients-comprehensive-research-guide). *(No se verificó en la web de ProudCity.)*
- **Tiers de funcionalidad + tarifa por tamaño + servicios:** FixMyStreet Pro (SocietyWorks, empresa social de la ONG mySociety) tiene cuatro planes anuales: Essential £15 000, Advanced £30 000, Premium £46 000 y Premium Plus £56 000. Se diferencian por el número de integraciones con sistemas internos y de capas de activos en el mapa. Hay planes a medida para concejos de distrito (£5 000/año si la población es menor de 100 mil y £7 000/año si es mayor), una suscripción de £20/mes para concejos parroquiales y servicios de consultoría aparte (Rapid Review £6 750, Deep Dive £13 500). Los planes incluyen onboarding, desarrollo, capacitación, hosting, mantenimiento y soporte de segunda línea. Se compra vía el marco G-Cloud 15 y la renovación tras el año 5 tiene un 15 % de descuento — [SocietyWorks, s. f., "How to buy"](https://www.societyworks.org/how-to-buy/).
- **Open source + servicio de pago (variante de open-core / "open source as a service"):** el software FixMyStreet es de código abierto. SocietyWorks vende la versión gestionada "Pro" a autoridades públicas y dona sus utilidades a mySociety. Los ciudadanos reportan gratis — [SocietyWorks, s. f., "FixMyStreet Pro"](https://www.societyworks.org/services/fixmystreet-pro/); [FixMyStreet Platform](https://fixmystreet.org/).
- **Cuota de implementación (setup) + renovación anual:** con SeeClickFix (CivicPlus), Abilene (Texas) pagó cerca de US$ 6 000 únicos de implementación y US$ 6 500 de renovación anual — [CitizenPortal.ai, 2025, Abilene](https://citizenportal.ai/articles/8773903/Texas/Taylor-County/Abilene/City-rolls-out-City-of-Abilene-SeeClickFix-app-reports-fast-response-times-and-early-download-surge). *(Fuente: resumen automatizado de sesiones de concejo. Verificar en las actas originales.)*
- **Monetización de datos / subsidio cruzado B2B:** RapidSOS (tecnología para emergencias 911) eliminó la fricción de compra pública ofreciendo su servicio gratis a las agencias de gobierno y monetizando a través de socios corporativos de datos — [Crichton, 2021, TechCrunch](https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/).

### Inferences
- [INFERENCIA] Tabla de definiciones de trabajo para la tesis (síntesis propia a partir de las fuentes anteriores):

| Modelo | Definición breve | Ejemplo típico |
|---|---|---|
| Freemium | Núcleo gratis y funciones avanzadas de pago | Colab (Brasil): panel básico gratis y módulos de pago (ver P2) |
| Suscripción SaaS | Pago recurrente (mensual o anual) por acceso al software alojado | Tyler, SeeClickFix, FixMyStreet Pro |
| Por usuario/seat | Precio por cada funcionario con cuenta | Planes "por usuario interno". Federal Way pasó de un tope de 120 usuarios a usuarios ilimitados (ver P3) |
| Por población/residente | Precio por tramos de habitantes o por habitante | Esri EA, Colab (R$ por habitante), ProudCity |
| Licencia perpetua + mantenimiento | Pago único por la licencia más un % anual de soporte | Modelo tradicional del software on-premise para gobierno (sin cifra específica en esta investigación) |
| Implementación/setup | Cobro único por configuración, migración, capacitación | Abilene: ~US$ 6 000 |
| Publicidad | Terceros pagan por la atención del usuario | Apps de consumo (31 % de las apps) |
| Comisión por transacción | % o cuota fija por cada transacción procesada | Pasarelas de pago de tributos o multas (no aplica a reportes gratuitos) |
| Monetización de datos | Venta o licencia de datos (idealmente agregados) a terceros | RapidSOS (datos de socios corporativos) |
| Marketplace | Intermediación entre oferta y demanda con comisión | GovLink.pe se describe como "marketplace GovTech" (ver P5) |
| Patrocinio | Una empresa o fundación financia el servicio a cambio de visibilidad o impacto | Programas BID Lab / CAF que financian pilotos |
| B2B2C | Se vende a una organización que lo ofrece gratis al usuario final | Municipio paga y el vecino usa gratis (el modelo de FixMyCity) |
| White-label | El cliente usa el producto con su propia marca | "Colab Cidadão Araxá", apps "City of Abilene" con SeeClickFix |
| Open-core / OSS + servicio | Núcleo abierto y versión gestionada o extensiones de pago | FixMyStreet / FixMyStreet Pro |

### Gaps
- No se encontró un informe académico reciente (2020-2026) revisado por pares que compare la prevalencia de cada modelo en software B2G. Las cifras de apps de consumo provienen de blogs que agregan informes de pago (Sensor Tower, data.ai) y no se verificaron en el original.
- No se obtuvo una cifra sourced del peso actual de la "licencia perpetua + mantenimiento" frente a SaaS en gobiernos locales latinoamericanos.

---

## P2. ¿Qué modelos dominan en GovTech / civic tech y por qué?

### Takeaway
En civic tech de reportes urbanos el patrón dominante es **B2G / B2B2C**: el ciudadano usa gratis, la entidad pública paga una **suscripción anual (SaaS)** con precio por población, módulos o tiers, normalmente con marca propia del municipio (white-label) y con servicios de implementación o consultoría. Los comparables directos de FixMyCity (Colab en Brasil, FixMyStreet Pro en Reino Unido, SeeClickFix en EE. UU.) siguen este esquema. La publicidad y la venta de datos personales no aparecen como fuente de ingreso en ninguno de ellos.

### Cited Findings
- **Colab (Brasil), el comparable más cercano en LatAm:** es una "red social de zeladoria urbana" donde los vecinos publican fotos de baches, alumbrado o basura. Quien paga es la prefeitura: los contratos van de R$ 38 000 a R$ 500 000 al año, con un precio calculado según la población y los módulos contratados, que equivale a R$ 0,40-1,50 por habitante (más barato en ciudades grandes). Las prefeituras contrataban por *inexigibilidade* (contratación directa por exclusividad). Facturó R$ 1 millón en 2017 y proyectaba R$ 2,5 millones en 2018. Unos 100 municipios usaban una versión gratuita limitada (freemium) y había 200 000 cuentas — [Infante, 2018, Projeto Draft](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/).
- En una etapa anterior, Colab era totalmente gratis tanto para usuarios como para prefeituras, y su plan era monetizar después con consultoría y tercerización del procesamiento de demandas — [Manual do Usuário, s. f., sobre Colab en Curitiba](https://manualdousuario.net/colab-prefeitura-curitiba/). *(Muestra la evolución "gratis → freemium → SaaS por población". Fecha del artículo no verificada.)*
- Colab opera como marca municipal ("Colab Cidadão Araxá"), lo que equivale en la práctica a un white-label — [Prefeitura de Araxá, s. f.](https://araxa.mg.gov.br/noticia/6015/saiba-como-utilizar-o-aplicativo-colab-cidadao-araxa).
- **FixMyStreet Pro:** el ciudadano reporta gratis y la autoridad paga un plan anual por tiers (ver P1). Un líder de un concejo citado por el proveedor estima que un reporte por email cuesta £7,12 frente a £0,09 con FixMyStreet Pro (argumento de ahorro / ROI) — [SocietyWorks, s. f.](https://www.societyworks.org/services/fixmystreet-pro/).
- **SeeClickFix (CivicPlus):** contratos municipales anuales o plurianuales que aprueba el concejo, por ejemplo Bend (Oregón) a 2 años por hasta US$ 112 750 y Federal Way (Washington) a 5 años por hasta US$ 283 000 (ver P3) — [Ciudad de Bend, s. f.](https://bend.granicus.com/MetaViewer.php?view_id=9&event_id=788&meta_id=66852); [CitizenPortal.ai, 2025](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000).
- **Por qué domina el SaaS recurrente:** los inversores y compradores valoran el ingreso recurrente por encima del de proyectos, y los clientes de gobierno muestran "lealtad de largo plazo" (alta retención) — [Ressler, 2021](https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies).
- **Preferencia por costos predecibles:** según Monetizely, el 76 % de los líderes de TI municipales pone la "predictibilidad del presupuesto" entre sus tres principales preocupaciones (cita al Center for Digital Government), y el 82 % de las agencias públicas prefiere precios fijos plurianuales — [Monetizely, 2025](https://www.getmonetizely.com/articles/which-pricing-metric-fits-municipal-governments-saas-best-per-seat-per-transaction-or-per-outcome); [Monetizely, s. f.](https://www.getmonetizely.com/articles/how-to-price-your-saas-product-for-government-clients-comprehensive-research-guide). **Fiabilidad baja:** son blogs de una consultora de pricing que atribuyen encuestas sin enlazar el estudio original. Usar solo como indicio.
- **Excepción documentada (subsidio cruzado con datos):** RapidSOS ofrece gratis el servicio al gobierno y cobra a socios corporativos de datos — [Crichton, 2021](https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/). El dato corresponde a emergencias 911 en EE. UU., no a reportes urbanos.
- **Marco legal peruano que restringe la monetización de datos:** el nuevo Reglamento de la Ley 29733 de Protección de Datos Personales (D.S. 016-2024-JUS) se publicó el 30-11-2024 y está vigente desde el 30-03-2025. Exige medidas de seguridad, transparencia y responsabilidad proactiva, crea la figura del Oficial de Datos Personales, obliga a notificar brechas en 48 horas, clasifica los datos biométricos como sensibles y refuerza las sanciones — [El Peruano, 2024](https://www.elperuano.pe/noticia/259141--peru-fortalece-la-proteccion-de-datos-estos-son-los-principales-cambios-del-nuevo-reglamento); [LP Derecho, 2026, texto actualizado](https://lpderecho.pe/reglamento-ley-proteccion-datos-personales-decreto-supremo-016-2024-jus/).

### Inferences
- [INFERENCIA] **Evaluación de encaje para FixMyCity:**

| Modelo | Encaje | Justificación (inferencia propia salvo que se cite) |
|---|---|---|
| **B2B2C / B2G (municipio paga y vecino usa gratis)** | **Alto — modelo central** | Es el que usan Colab, FixMyStreet Pro y SeeClickFix. Cobrar al vecino por reportar un problema de un servicio público sería una barrera de acceso y bajaría el volumen de reportes, que es el valor del producto. |
| **SaaS anual por tramos de población** | **Alto** | Precedentes: Colab (R$/habitante), Esri (tramos) y FixMyStreet (tarifa según población del distrito). Las 43 municipalidades distritales de Lima difieren mucho en población, así que los tramos permiten escalar el precio. |
| **Tiers por funcionalidad (módulos)** | **Alto** | FixMyStreet Pro (integraciones, capas) y Colab (módulos). Para FixMyCity, por ejemplo: Básico (recepción + mapa público), Pro (IA de clasificación y urgencia + analítica), Premium (integraciones, API, SLA). |
| **Freemium para municipios** | **Medio-alto como estrategia de entrada** | Colab tuvo unos 100 municipios en versión gratuita como embudo. Sirve para el piloto en Ate. El riesgo es que el municipio nunca convierta. |
| **Implementación / setup + capacitación** | **Alto como complemento** | Abilene (~US$ 6 000 únicos) y los servicios Rapid Review / Deep Dive de SocietyWorks. Además ayuda a cubrir los costos del primer año. |
| **Por usuario (seat)** | **Bajo-medio** | Desincentiva que más áreas usen la herramienta. Federal Way negoció pasar a usuarios internos "ilimitados". |
| **White-label** | **Alto como característica** | El municipio quiere su marca ("Reporta Ate"). Puede ser parte del tier Premium. |
| **Open-core / OSS + servicio** | **Medio** | FixMyStreet demuestra que funciona y genera confianza pública. Pero para una startup estudiantil reduce la barrera de copia. Podría plantearse a futuro. |
| **Patrocinio / fondos (BID Lab, CAF, ProInnóvate, Startup Perú)** | **Medio como financiamiento no-ingreso** | Útil para financiar el piloto, pero no es un modelo de ingresos sostenible. |
| **Licencia perpetua + mantenimiento** | **Bajo** | Exige un desembolso grande de capital por parte del municipio y no encaja con un producto en la nube y con IA que evoluciona. |
| **Comisión por transacción** | **Bajo / no aplica** | El reporte ciudadano no es una transacción monetaria. Podría aplicarse solo a módulos futuros (por ejemplo, pagos), que están fuera de alcance. |
| **Marketplace (contratistas)** | **Bajo y con riesgo** | Cobrar comisión a contratistas que reparan baches genera conflicto de interés con la contratación pública. |
| **Publicidad** | **Inapropiado** | Comercializa la atención del ciudadano en un canal oficial del Estado, afecta la confianza y la neutralidad, y además el volumen de tráfico de un servicio de reportes es bajo. Ningún comparable lo usa. |
| **Venta de datos personales** | **Inapropiado y legalmente riesgoso** | Los reportes contienen fotos (posiblemente rostros o placas), geolocalización y datos de contacto. El D.S. 016-2024-JUS endurece las obligaciones y sanciones. Además, el responsable del banco de datos sería probablemente la municipalidad, no la startup. |
| **Datos agregados y anonimizados (open data / estudios urbanos)** | **Bajo-medio, solo a futuro y con consentimiento del municipio** | Podría ofrecerse como analítica para el propio municipio o como datos abiertos, no como venta a terceros. |

- [INFERENCIA] El vecino debe acceder gratis por razones de equidad y de volumen, no por una prohibición legal explícita que se haya encontrado. Ver Gaps.

### Gaps
- No se encontró una norma peruana que prohíba expresamente cobrar al ciudadano por un canal privado de reportes. El argumento de gratuidad se basa en la práctica de los comparables y en el principio de acceso a servicios públicos (inferencia).
- No se encontraron datos actualizados (2023-2026) de los ingresos o del modelo actual de Colab. La cifra de 2018 puede estar desactualizada.

---

## P3. ¿Cómo se fija el precio del SaaS GovTech? (población, usuarios, tiers, contratos anuales o plurianuales; benchmarks)

### Takeaway
Las métricas de precio más comunes en SaaS municipal son la **población servida** (por tramos o por habitante), los **tiers por módulos o integraciones** y, con menos frecuencia, los **usuarios internos**. Casi siempre se pactan como **contrato anual o plurianual** (de 2 a 5 años, con reajuste) más **implementación**. Los benchmarks públicos de apps de reportes ciudadanos están entre **~US$ 6 000 y ~US$ 57 000 al año** en EE. UU. y Reino Unido, y entre **R$ 38 000 y R$ 500 000 al año** en Brasil (Colab, 2018).

### Cited Findings
- **Benchmarks de apps de reportes ciudadanos (contratos públicos):**
  - Colab (Brasil, 2018): R$ 38 000-500 000/año, R$ 0,40-1,50 por habitante, según población y módulos — [Infante, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/).
  - FixMyStreet Pro (Reino Unido): £15 000 / £30 000 / £46 000 / £56 000 al año según tier. Concejos de distrito de £5 000 a £7 000 al año según población (menos o más de 100 mil). Integración adicional +£18 750/año. Descuento del 15 % al renovar tras 5 años — [SocietyWorks, s. f.](https://www.societyworks.org/how-to-buy/).
  - SeeClickFix (EE. UU.):
    - Mesquite (Nevada): suscripción anual total de US$ 15 000 — [Propuesta SeeClickFix a Mesquite](https://legistarweb-production.s3.amazonaws.com/uploads/attachment/pdf/51893/Mesquite__NV_Contract_-_SeeClickFix_Updated.pdf).
    - Bend (Oregón): 2 años por hasta US$ 112 750 — [Ciudad de Bend](https://bend.granicus.com/MetaViewer.php?view_id=9&event_id=788&meta_id=66852).
    - Federal Way (Washington, sept. 2025): renovación a 5 años por hasta US$ 283 000 (~US$ 56 600/año), con un reajuste del 2 % anual y usuarios internos ilimitados (antes el tope era de 120) — [CitizenPortal.ai, 2025](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000).
    - Leesburg (Florida): contrato de 1 año por ~US$ 17 000-25 000 — [CitizenPortal.ai](https://citizenportal.ai/articles/6389090/florida/lake-county/leesburg-city/leesburg-commissioners-weigh-one-year-contract-for-citizen-reporting-app-after-staff-led-adoption-boosts).
    - Abilene (Texas): ~US$ 6 000 de implementación y US$ 6 500/año — [CitizenPortal.ai](https://citizenportal.ai/articles/8773903/Texas/Taylor-County/Abilene/City-rolls-out-City-of-Abilene-SeeClickFix-app-reports-fast-response-times-and-early-download-surge).
    - *(CitizenPortal.ai son resúmenes automatizados de sesiones de concejo. Contrastar con las actas oficiales.)*
- **Precio por tramos de población (ejemplo formal):** Esri EA para gobiernos municipales pequeños, con tramos de ≤25 000, 25 001-50 000, 50 001-100 000, … hasta 150 001-250 000 habitantes — [Esri, s. f.](https://www.esri.com/en-us/enterprise-agreement/programmatic/overview/licensing-details).
- **Precio por residente:** ProudCity cobra US$ 0,01 por residente al mes (mínimo US$ 250/mes) más US$ 0,20 por residente de onboarding — [Monetizely, s. f.](https://www.getmonetizely.com/articles/how-to-price-your-saas-product-for-government-clients-comprehensive-research-guide) *(no verificado en la fuente primaria)*.
- **Pros y contras por métrica (fiabilidad baja, cifras atribuidas sin enlace):**
  - Per-seat: es predecible, pero el 68 % de los líderes de TI municipales dice que genera "shelfware" (licencias que no se usan).
  - Per-transaction: el 42 % de las agencias lo prefiere para cargas de trabajo variables.
  - Per-outcome: está creciendo, pero representa menos del 15 % de los contratos SaaS.
  - Se recomienda un modelo híbrido: base fija más un componente variable.
  - Fuente: [Monetizely, 2025](https://www.getmonetizely.com/articles/which-pricing-metric-fits-municipal-governments-saas-best-per-seat-per-transaction-or-per-outcome).
- **Métricas de salud del negocio GovTech:** ARR, Rule of 40, NRR >100 % (ideal 110-120 %), concentración de los 10 principales clientes por debajo del 20 % y TAM. Los VC buscan TAM superiores a US$ 1 000 millones y el private equity acepta entre US$ 200 y 1 000 millones — [Ressler, 2021](https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies).
- **Umbral peruano relevante para fijar precios:** con la Ley 32069 (Ley General de Contrataciones Públicas), los **contratos menores** son los de monto igual o inferior a **8 UIT** y no requieren procedimiento de selección. Siguen sujetos a supervisión del OECE y deben publicarse — [LP Derecho, 2026, Ley 32069 actualizada](https://lpderecho.pe/ley-general-de-contrataciones-publicas-actualizada/); [LicitaLab, s. f.](https://www.licitalab.pe/blog/ley-contrataciones-publicas-peru). La **UIT 2026 = S/ 5 500** (D.S. 301-2025-EF) — [LP Derecho, 2025](https://lpderecho.pe/valor-uit-2026-decreto-supremo-301-2025-ef/). Por tanto, 8 UIT = **S/ 44 000** en 2026 *(cálculo aritmético)*.
- La Ley 32069 también obliga a las entidades a promover la innovación mediante la contratación de bienes y servicios, tanto nuevos como optimizaciones de los existentes (compra pública de innovación) — [LicitaLab, s. f.](https://www.licitalab.pe/blog/ley-contrataciones-publicas-peru); [CMS, 2024](https://cms.law/es/per/publication/publican-la-nueva-ley-general-de-contrataciones-publicas).
- **Población del distrito piloto:** según la información de INEI y de la Municipalidad, Ate tiene alrededor de 743 517 habitantes proyectados para 2025, y su boletín estadístico registra 702 814 (2022) y 713 103 (2023) — [Municipalidad de Ate, Boletín estadístico 2022-2023](https://www.muniate.gob.pe/areas/SGCGPI/BOLETIN_ESTADISTICO_V3.pdf); [INEI vía gob.pe, 2025](https://www.gob.pe/institucion/inei/noticias/1092367-lima-supera-los-10-millones-400-mil-habitantes). *(La cifra de 2025 viene del resumen de búsqueda. Confirmar en el documento de INEI.)*

### Inferences
- [INFERENCIA] Si se aplicara a Ate (~740 mil habitantes) la tarifa por habitante de los comparables extranjeros, el precio sería inviable. Con Colab (R$ 0,40/hab., la tarifa baja para ciudades grandes) serían ~R$ 300 000/año. Con ProudCity (US$ 0,12/hab./año) serían ~US$ 89 000/año. Ambos montos superan con creces el umbral de contrato menor (S/ 44 000) y probablemente el presupuesto TI disponible. **Conclusión: la tarifa por habitante debe ajustarse al poder de compra peruano (céntimos de sol por habitante) o usarse por tramos con techo.**
- [INFERENCIA] Hipótesis de precio para validar con Ate: plan anual por tramos de población, cuyo primer año quede **por debajo de 8 UIT (S/ 44 000)**, para poder contratar como contrato menor sin licitación. Por ejemplo:
  - Tramo distrito grande (>500 mil hab.): S/ 30 000-40 000/año.
  - Implementación y capacitación cobradas aparte y por única vez, cuidando que la suma no supere el umbral si van en el mismo contrato.
  - **Verificar con un especialista en contratación pública** si un contrato plurianual o la suma de servicios separados podría considerarse fraccionamiento indebido. La prohibición del fraccionamiento existía en la Ley 30225 y se presume que se mantiene, pero no se verificó en el texto de la Ley 32069.
- [INFERENCIA] Por usuario/seat no conviene: el valor de FixMyCity crece cuando más áreas (limpieza, alumbrado, obras) usan el dashboard. Es mejor ofrecer usuarios ilimitados, como lo que obtuvo Federal Way.
- [INFERENCIA] Un componente "por resultado" (por ejemplo, un bono por reducir el tiempo medio de atención) es atractivo como argumento comercial, pero difícil de contratar en el sector público peruano. Se puede reservar como métrica de ROI en la propuesta, no como precio.

### Gaps
- No se encontraron precios publicados de software de reportes ciudadanos contratado por municipalidades peruanas. Se podrían buscar en el buscador público de contrataciones (ex SEACE, hoy en el ámbito del OECE).
- No se encontró un benchmark de presupuesto TI de municipalidades distritales de Lima (por ejemplo, Ate). Se puede consultar en el portal de Transparencia Económica del MEF.
- No hay informes públicos de a16z o Bessemer centrados en el SaaS de gobierno local. Bessemer escribe sobre vertical SaaS y vertical AI en general (por ejemplo, [Bessemer, "Ten lessons from a decade of vertical software investing"](https://www.bvp.com/atlas/ten-lessons-from-a-decade-of-vertical-software-investing)), pero no se encontraron cifras específicas de GovTech.

---

## P4. ¿Cuáles son los desafíos documentados del modelo B2G? (ciclos de venta, compra pública, rotación política)

### Takeaway
Las fuentes coinciden en que vender al Estado implica **ciclos de venta largos (de 3 a 18 meses, y hasta 2-3 años de relación en nichos críticos)**, **pagos lentos**, **un alto costo de adquisición de clientes**, **procesos de compra rígidos y distintos en cada entidad**, **aversión al riesgo**, **cambios de prioridades o presupuesto** y **falta de transparencia**. En Iberoamérica, CAF y el BID señalan además la debilidad de los marcos y de la cultura de compra pública. Perú puntúa por debajo del promedio regional en ese pilar.

### Cited Findings
- **BID Lab, guía *Ser o no ser B2G* (2026):** recoge las ventajas (contratos estables, alto impacto social) y los riesgos y mitos ("plazos prolongados", "falta de transparencia") de venderle al Estado. Recomienda:
  - adaptar el modelo financiero a ciclos de pago lentos y a una compra pública rígida;
  - construir relaciones de largo plazo;
  - validar con **pilotos y convenios de colaboración** antes de escalar;
  - alinear la solución con las prioridades políticas locales, porque la superioridad técnica no basta.
  - Fuentes: [Laguyás et al., 2026, BID](https://publications.iadb.org/publications/spanish/document/Ser-o-no-ser-B2G-guia-para-startups-en-el-mercado-del-sector-publico-de-america-latina.pdf), según la reseña del [Observatorio de Innovación Territorial, 2026](https://www.innovacionterritorial.com/estrategia-b2g-america-latina/). *(No se pudo leer el PDF por bloqueo. Autoría y año tomados de la reseña: verificar.)*
- **Barreras según BID Lab:** alto costo de adquisición de clientes del modelo B2G, ciclos de pago largos, falta de financiamiento y ausencia de estándares abiertos e interoperabilidad — [BID Lab, s. f., "GovTech LATAM"](https://bidlab.org/en/products/knowledge-and-connections/govtech-latam-de-bid-lab) (según el resumen de búsqueda). El programa GovTech LATAM acompañó durante tres años a 10 ciudades de 7 países de ALC para conectar desafíos públicos con startups — misma fuente.
- **Ciclos de venta:** "de 3 a 18 meses", con licitaciones competitivas y requisitos de cumplimiento propios del sector público — [SaasDash.ai, s. f.](https://saasdash.ai/blog/govtech-saas-procurement-sales-cycle) *(blog, fiabilidad media)*. En tecnología para emergencias, el éxito exigió **2-3 años** de relación paciente, frente a los ~6 meses del SaaS empresarial. Además, la financiación llega "en oleadas" ligadas a asignaciones presupuestarias extraordinarias y los compradores son aversos al riesgo ("el papel nunca falla") — [Crichton, 2021, TechCrunch](https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/).
- **Cada entidad tiene su propio proceso de compra** y es difícil identificar a quién venderle. Una startup puede invertir meses o años en un contrato que se pierde o se cancela por recortes o por cambio de prioridades — [Lasicki, s. f., Medium](https://tylerlasicki.medium.com/govtech-government-leveling-up-dcdc496ab654); [NewSpace Economy, 2024](https://newspaceeconomy.ca/2024/09/02/what-are-the-challenges-of-selling-into-the-u-s-government-for-startups/) *(fuentes de opinión, fiabilidad media)*.
- **Índice GovTech CAF 2020 (CAF y Oxford Insights):** mide 28 indicadores en siete dimensiones: entorno de innovación, entorno digital, entorno industrial, entorno político, gobierno digital, **marcos de compra pública** y **cultura de compra pública** — [Atalayar, 2020](https://www.atalayar.com/en/articulo/economy-and-business/caf-launches-first-govtech-index-latin-america-spain-and-portugal/20200602094011146024.html); [CAF y Oxford Insights, 2020, Resumen ejecutivo](https://scioteca.caf.com/bitstream/handle/123456789/1580/The_Govtech_Index_2020_Executive_Summary.pdf?sequence=15&isAllowed=y).
- **Perú en el pilar de compra pública:** 4,9/10, frente a 5,6 en Iberoamérica y 5,8 en la Alianza del Pacífico. ComexPerú lo atribuye a déficits de gobernanza que limitan los contratos GovTech y a una cultura de compra débil — [ComexPerú, 2020](https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro).
- **Rotación y prioridades políticas:** la guía del BID subraya la necesidad de alinear la solución con las prioridades políticas locales — [Observatorio de Innovación Territorial, 2026](https://www.innovacionterritorial.com/estrategia-b2g-america-latina/). Los contratos pueden cancelarse por "cambio de prioridades" — [NewSpace Economy, 2024](https://newspaceeconomy.ca/2024/09/02/what-are-the-challenges-of-selling-into-the-u-s-government-for-startups/).
- **Mitigaciones documentadas:**
  - pilotos y compra pública de innovación — [BID, Observatorio, 2026](https://www.innovacionterritorial.com/estrategia-b2g-america-latina/);
  - en Perú, el deber legal de promover la innovación en las contrataciones — [LicitaLab, s. f.](https://www.licitalab.pe/blog/ley-contrataciones-publicas-peru);
  - contratos cooperativos o marcos de compra agregada (en Reino Unido, FixMyStreet Pro se compra vía G-Cloud 15) — [SocietyWorks, s. f.](https://www.societyworks.org/how-to-buy/); [Civic Marketplace, s. f.](https://www.civicmarketplace.com/news/the-startup-guide-to-cooperative-contracts-and-scaling-into-government-procurement);
  - alianzas con marcas o integradores establecidos y exfuncionarios — [Crichton, 2021](https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/);
  - en Brasil, Colab contrataba por *inexigibilidade* (exclusividad) — [Infante, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/).

### Inferences
- [INFERENCIA] **Riesgo político específico para Ate:** en Perú, la gestión municipal dura 4 años (las últimas elecciones regionales y municipales fueron en 2022 y las próximas en 2026). Un cambio de alcalde puede cortar el piloto. Mitigaciones posibles:
  - contrato anual renovable con datos de impacto (tiempos de atención, reportes resueltos);
  - un mapa público que genere demanda ciudadana y haga políticamente costoso apagar el servicio;
  - institucionalizar el uso mediante una ordenanza o directiva interna.
  - *(El calendario electoral es conocimiento general, no se verificó en esta sesión.)*
- [INFERENCIA] **Implicación para el modelo de ingresos:** dados los ciclos largos y los pagos lentos, conviene combinar (a) un piloto gratuito o de bajo costo bajo convenio, (b) una conversión a contrato menor (≤ 8 UIT) y (c) financiamiento no reembolsable (ProInnóvate / Startup Perú, BID Lab, CAF) para cubrir el "valle de la muerte" de 6 a 18 meses.
- [INFERENCIA] El costo de adquisición alto por municipio favorece los contratos plurianuales y la expansión dentro de Lima Metropolitana (43 distritos) con un caso de éxito replicable.

### Gaps
- No se obtuvieron cifras cuantitativas de LatAm (por ejemplo, días promedio de pago a proveedores municipales en Perú o duración media del ciclo de venta B2G en la región). La guía del BID podría contenerlas, pero el PDF no fue accesible.
- No se encontró un estudio que cuantifique la cancelación de contratos tecnológicos tras un cambio de gestión municipal en Perú.

---

## P5. ¿Cuál es el tamaño y la situación del mercado GovTech en América Latina y en Perú?

### Takeaway
Las cifras globales varían mucho según la definición. CAF cita **~US$ 400 mil millones anuales** de gasto mundial en tecnología para administraciones públicas (2020). Los informes de consultoras de mercado oscilan entre US$ 14 mil millones y más de US$ 800 mil millones, por lo que no son comparables entre sí. **No se encontró una cifra fiable del tamaño del mercado GovTech latinoamericano ni del peruano.** Perú está en un nivel de madurez **intermedio-bajo**: 4,0/10 en el Índice GovTech CAF 2020, octavo de 14 países latinoamericanos (décimo de 16 si se incluye a España y Portugal).

### Cited Findings
- **Global:** el mercado de soluciones tecnológicas para administraciones públicas genera más de US$ 400 mil millones al año y se estimaba que alcanzaría US$ 1 billón en 2025 — [Forbes México, 2020, citando a CAF](https://forbes.com.mx/govtech-un-ecosistema-de-400-mil-mdd-y-donde-mexico-tiene-oportunidades/).
- **Cifras divergentes de consultoras de mercado (fiabilidad baja, metodologías opacas):**
  - US$ 615,59 mil millones en 2024, con proyección a US$ 2 305 mil millones en 2033 (TCAC 15,8 %);
  - US$ 884,2 mil millones en 2026 (TCAC 16,48 %);
  - US$ 14 mil millones en 2025, con proyección a US$ 35,2 mil millones en 2033;
  - Fuentes: [Business Research Insights, s. f.](https://www.businessresearchinsights.com/market-reports/gov-tech-market-120994); [DataHorizzon Research, s. f.](https://datahorizzonresearch.com/govtech-market-38023); [Verified Market Research, s. f.](https://www.verifiedmarketresearch.com/product/govtech-market/).
  - **Las cifras se contradicen hasta en dos órdenes de magnitud.** No se recomienda usarlas en la tesis sin explicar las diferencias de definición.
- **Índice GovTech CAF 2020 (ranking):**
  - España 6,6; Portugal 6,2; Chile 5,3; Brasil 5,2; México 5,2; Uruguay 5,1; Colombia 5,0; Argentina 4,1; Costa Rica 4,0; **Perú 4,0**; Panamá 3,9; República Dominicana 3,7; Bolivia 3,6; Ecuador 3,6; Paraguay 3,4.
  - Perú queda octavo de 14 en LatAm, por debajo del promedio regional (4,2) y del de la Alianza del Pacífico (5,2).
  - Fuentes: [Diario TI, 2020](https://diarioti.com/caf-publica-el-primer-indice-govtech-de-iberoamerica/112468); [Atalayar, 2020](https://www.atalayar.com/en/articulo/economy-and-business/caf-launches-first-govtech-index-latin-america-spain-and-portugal/20200602094011146024.html); [ComexPerú, 2020](https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro).
- **Perú por pilares (CAF 2020):**
  - Gobierno: 4,2 (Alianza del Pacífico: 5,0), por la "relativamente menor penetración de fondos públicos" destinados a emprendimientos GovTech.
  - Compra pública: 4,9 (Iberoamérica: 5,6; Alianza del Pacífico: 5,8).
  - Fuente: [ComexPerú, 2020](https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro).
  - GovLink reporta subpuntajes de Perú de entorno político 3,47/10 y entorno digital 3,60/10, y lo ubica 10.º de 16 países iberoamericanos — [GovLink, s. f.](https://govlink.pe/peru-y-el-sector-govtech/). *(Es coherente con el 8.º de 14 en LatAm, ya que España y Portugal quedan por encima.)*
- **Indicadores de contexto digital en Perú (citados por GovLink, con datos antiguos):**
  - 40 % de hogares con internet y 87,9 % de la población que accede por móvil (INEI 2020);
  - ~250 servicios en la Plataforma de Interoperabilidad del Estado (PIDE), usados por ~300 de unas 3 000 entidades públicas;
  - puestos en rankings: Índice Global de Innovación 76/131, Índice de Desarrollo de Gobierno Electrónico de la ONU 71/193 y e-Participación 55/193.
  - Fuente: [GovLink, s. f.](https://govlink.pe/peru-y-el-sector-govtech/). *(Fuente secundaria y sin fecha. Verificar en INEI, ONU y OMPI con las ediciones vigentes.)*
- **Ecosistema en Perú:**
  - existe "Govtech Perú", un centro sin fines de lucro de investigación y desarrollo para la colaboración público-privada — [LinkedIn Govtech Perú](https://pe.linkedin.com/company/govtechperu);
  - GovLink.pe se presenta como "el primer bróker digital y marketplace GovTech de Iberoamérica" — [GovLink](https://govlink.pe/) *(autodeclaración)*;
  - Innóvate Perú es un impulsor clave, y los DU 006-2020 y DU 007-2020 crearon el Sistema Nacional de Transformación Digital y el marco de confianza digital — [ComexPerú, 2020](https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro).
- **Comparativo regional (Brasil):** de unas 12 000 startups brasileñas, cerca de 1 500 tendrían perfil para ser GovTech — [CAF y BrazilLAB, s. f., "As startups govtech e o futuro do governo no Brasil"](https://scioteca.caf.com/bitstream/handle/123456789/1653/As_startups_govtech_e_o_futuro_do_governo_no_Brasil.pdf?sequence=1&isAllowed=y) (según el resumen de búsqueda). CAF también publicó un "Marco de preparación GovTech a nivel de ciudad" (2023) con 31 indicadores en 7 dimensiones — [CAF, s. f., GovtechLab](https://www.caf.com/es/especiales/govtech-lab-caf/) (según el resumen de búsqueda).
- **Mercado municipal peruano potencial:** Lima Metropolitana supera los 10,4 millones de habitantes según INEI — [INEI vía gob.pe, 2025](https://www.gob.pe/institucion/inei/noticias/1092367-lima-supera-los-10-millones-400-mil-habitantes). Ate ronda los 740 mil habitantes (ver P3).

### Inferences
- [INFERENCIA] Para la tesis, conviene estimar un **TAM/SAM/SOM bottom-up**: número de municipalidades objetivo × precio anual. Por ejemplo, SAM = 43 distritos de Lima Metropolitana + Callao. TAM = las ~1 890 municipalidades provinciales y distritales del Perú (cifra de conocimiento general, **verificar en INEI/RENAMU**). Esto es mejor que trasladar cifras globales de US$ 400-900 mil millones, que no son comparables. Así lo recomienda también Ressler (2021): un TAM "basado en datos, no estimaciones amplias" — [Ressler, 2021](https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies).
- [INFERENCIA] La puntuación baja de Perú en compra pública (4,9) y en fondos públicos para GovTech (4,2) es a la vez un riesgo (ventas más lentas) y un argumento de oportunidad (poca competencia local especializada). El nuevo marco de la Ley 32069, que incorpora la compra pública de innovación, podría mejorar la situación, aunque no hay una evaluación posterior que lo confirme.
- [INFERENCIA] El Índice CAF es de 2020. Usarlo con la advertencia de que la situación pudo cambiar tras la pandemia y las reformas de 2024-2025.

### Gaps
- **No se encontró una cifra fiable del tamaño del mercado GovTech en América Latina ni en Perú** (ni de CAF, ni del BID, ni de la OCDE) en las fuentes accesibles.
- No se encontró una edición del Índice GovTech de CAF posterior a 2020 con datos de Perú.
- No se pudo acceder a los PDF originales de CAF ni del BID (bloqueo anti-bots). Las cifras provienen de prensa o reseñas que los citan.
- No se encontraron informes de la OCDE sobre GovTech municipal en Perú en esta búsqueda. El *OECD Digital Government Review of Peru* (2019) existe, pero es anterior al rango preferido y no se revisó.

### Referencias (APA 7) — fuentes usadas en estas notas
- Adapty. (s. f.). *Freemium app monetization strategies*. https://adapty.io/blog/freemium-app-monetization-strategies/
- Adapty. (s. f.). *How do free apps make money?* https://adapty.io/blog/how-do-free-apps-make-money/
- Atalayar. (2020, 2 de junio). *CAF launches the first GovTech Index for Latin America, Spain and Portugal*. https://www.atalayar.com/en/articulo/economy-and-business/caf-launches-first-govtech-index-latin-america-spain-and-portugal/20200602094011146024.html
- BID Lab. (s. f.). *GovTech LATAM de BID Lab*. https://bidlab.org/en/products/knowledge-and-connections/govtech-latam-de-bid-lab
- CAF – Banco de Desarrollo de América Latina, & Oxford Insights. (2020). *The GovTech Index 2020: Unlocking the potential of GovTech ecosystems in Latin America, Spain and Portugal* [Resumen ejecutivo]. CAF. https://scioteca.caf.com/bitstream/handle/123456789/1580/The_Govtech_Index_2020_Executive_Summary.pdf
- CitizenPortal.ai. (2025, 24 de septiembre). *Committee forwards five-year SeeClickFix/CivicPlus renewal to consent agenda; city will pay up to $283,000*. https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000
- ComexPerú. (2020, 24 de julio). *Gobierno digital: pilar de competitividad hacia el futuro*. https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro
- Crichton, D. (2021, 1 de mayo). *The most disastrous sales cycle in the world*. TechCrunch. https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/
- Diario TI. (2020). *CAF publica el primer Índice GovTech de Iberoamérica*. https://diarioti.com/caf-publica-el-primer-indice-govtech-de-iberoamerica/112468
- El Peruano. (2024). *Perú fortalece la protección de datos: estos son los principales cambios del nuevo reglamento*. https://www.elperuano.pe/noticia/259141--peru-fortalece-la-proteccion-de-datos-estos-son-los-principales-cambios-del-nuevo-reglamento
- Esri. (s. f.). *Programmatic Enterprise Agreement: Licensing details*. https://www.esri.com/en-us/enterprise-agreement/programmatic/overview/licensing-details
- Forbes México. (2020). *Govtech, un ecosistema de 400 mil mdd y donde México tiene oportunidades*. https://forbes.com.mx/govtech-un-ecosistema-de-400-mil-mdd-y-donde-mexico-tiene-oportunidades/
- Gassmann, O., Frankenberger, K., & Csik, M. (2014). *The business model navigator: 55 models that will revolutionise your business*. Pearson.
- GovLink. (s. f.). *Perú y el sector GovTech*. https://govlink.pe/peru-y-el-sector-govtech/
- Infante, M. (2018, 17 de septiembre). *Como o Colab, uma rede social focada na zeladoria urbana, cresceu e se tornou um negócio lucrativo*. Projeto Draft. https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/
- Laguyás, N., Madariaga, J., Restrepo, V., & Subizar, P. (2026). *Ser o no ser B2G: Guía para startups en el mercado del sector público de América Latina*. Banco Interamericano de Desarrollo. https://publications.iadb.org/publications/spanish/document/Ser-o-no-ser-B2G-guia-para-startups-en-el-mercado-del-sector-publico-de-america-latina.pdf *(autoría y año tomados de una reseña; verificar)*
- LicitaLab. (s. f.). *Cambios en la Ley de Contrataciones Públicas (Ley 32069)*. https://www.licitalab.pe/blog/ley-contrataciones-publicas-peru
- LP Derecho. (2025). *Aprueban valor de la UIT para el año 2026 [Decreto Supremo 301-2025-EF]*. https://lpderecho.pe/valor-uit-2026-decreto-supremo-301-2025-ef/
- LP Derecho. (2026). *Ley General de Contrataciones Públicas (Ley 32069) [actualizada 2026]*. https://lpderecho.pe/ley-general-de-contrataciones-publicas-actualizada/
- LP Derecho. (2026). *Reglamento de la Ley de protección de datos personales (Decreto Supremo 016-2024-JUS)*. https://lpderecho.pe/reglamento-ley-proteccion-datos-personales-decreto-supremo-016-2024-jus/
- Median.co. (2024). *Mobile app monetization statistics 2024*. https://median.co/blog/mobile-app-monetization-statistics-2024-trends-earnings-insights
- Monetizely. (2025, 20 de septiembre). *Which pricing metric fits municipal governments SaaS best: Per seat, per transaction, or per outcome?* https://www.getmonetizely.com/articles/which-pricing-metric-fits-municipal-governments-saas-best-per-seat-per-transaction-or-per-outcome
- Municipalidad Distrital de Ate. (s. f.). *Población del distrito de Ate 2022-2023: Boletín estadístico*. https://www.muniate.gob.pe/areas/SGCGPI/BOLETIN_ESTADISTICO_V3.pdf
- Observatorio de Innovación Territorial. (2026, 29 de abril). *Estrategia B2G en América Latina*. https://www.innovacionterritorial.com/estrategia-b2g-america-latina/
- Osterwalder, A., & Pigneur, Y. (2010). *Business model generation: A handbook for visionaries, game changers, and challengers*. Wiley.
- Ressler, S. (2021, 3 de mayo). *5 SaaS metrics that really matter for gov tech companies*. Government Technology. https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies
- SocietyWorks. (s. f.). *FixMyStreet Pro*. https://www.societyworks.org/services/fixmystreet-pro/
- SocietyWorks. (s. f.). *How to buy*. https://www.societyworks.org/how-to-buy/
