# FixMyCity cobra al municipio, nunca al vecino

FixMyCity generaría ingresos igual que sus comparables internacionales: **el vecino reporta gratis y la municipalidad paga una suscripción anual (SaaS) cuyo precio sube según el tamaño del distrito**. En Perú hay además un dato que fija el techo del primer contrato: con la Ley 32069, una municipalidad puede contratar sin licitación un servicio de hasta **8 UIT, es decir S/ 44,000 en 2026**. Por eso proponemos tres planes de **S/ 12,000, S/ 21,600 y S/ 30,000 al año (sin IGV)**, más una implementación única de S/ 3,000 a S/ 5,000. Con todo incluido, ningún plan pasa ese tope en el primer año. Esos precios equivalen a una fracción de lo que cobran SeeClickFix (≈ S/ 100,000–200,000 al año por ciudad), FixMyStreet Pro (≈ S/ 67,500–252,000) o Colab en Brasil (≈ S/ 0.27–1.00 por habitante). Aun así cubren los costos: la inteligencia artificial cuesta menos de S/ 3 por cada mil reportes y el 85–95 % del gasto se va en personas. Según nuestra estimación, FixMyCity llega al **punto de equilibrio con 4 a 7 municipalidades pagando**, de los 43 distritos de Lima Metropolitana. El mayor riesgo no es el precio sino el calendario. Las elecciones municipales son el **4 de octubre de 2026** y las nuevas autoridades asumen el **1 de enero de 2027**. Por eso lo sensato es hacer un piloto gratuito en Ate durante la transición y buscar la primera venta en el primer semestre de 2027. Mientras tanto, el arranque se financia con fondos no reembolsables como StartUp Perú (hasta S/ 67,000) y con TECSUP Ventures, que sirven para empezar pero no son el negocio.

> **Cómo leer este informe.** Todo dato que tiene enlace entre paréntesis viene de una fuente. Las cifras propias se marcan como **(estimación propia)** y los cálculos muestran su operación. Las cifras que todavía no se deben citar en la tesis llevan la marca **(por verificar)** y están reunidas en la tabla de la penúltima sección. Para convertir monedas usamos S/ 3.43 por dólar, que es el cierre BCRP del 30/09/2026 según [Infobae (2026)](https://www.infobae.com/peru/2026/09/30/precio-del-dolar-hoy-en-peru-cotizacion-de-apertura-del-30-de-septiembre/). Para la libra usamos ≈ S/ 4.50 y para el real ≈ S/ 0.665 **(por verificar en la SBS)**. El modelo de costos usa S/ 3.4459, el valor de la SMV del 29/09/2026 ([SMV, 2026](https://www.smv.gob.pe/simv/Frm_LisTipoCambio?data=534F69082561375690E675E25D8E2E2BC75A872F7F)). La diferencia es menor al 0.5 %.

## Las apps de consumo viven de anuncios; GovTech vive de suscripciones

La teoría de modelos de negocio reconoce siete fuentes de ingreso: venta de activos, cuota por uso, suscripción, alquiler, licenciamiento, comisión por intermediación y publicidad. Trata "lo gratis" como un patrón aparte, con tres variantes: plataformas pagadas por anunciantes, freemium y "cebo y anzuelo" ([Osterwalder & Pigneur, 2010](https://www.wiley.com/en-us/Business+Model+Generation%3A+A+Handbook+for+Visionaries%2C+Game+Changers%2C+and+Challengers-p-9780470876411)). En las apps de consumo domina lo gratuito. **Alrededor del 95 % de las apps de App Store y Google Play se descargan gratis**, y dos tercios de las apps no-juego que más recaudan en EE. UU. usan alguna forma de freemium ([Adapty, s. f.](https://adapty.io/blog/freemium-app-monetization-strategies/)). La publicidad in-app era el modelo más usado en marzo de 2024, con el 31 % de las apps a nivel global ([Median.co, 2024](https://median.co/blog/mobile-app-monetization-statistics-2024-trends-earnings-insights)). Estas cifras vienen de blogs que resumen informes pagados de Sensor Tower y data.ai, así que sirven para dar contexto, pero **(por verificar)** en el original antes de ponerlas en la tesis.

El software que se vende a empresas o al Estado sigue otra lógica: **lo que vale es el ingreso recurrente**. Tyler Technologies, líder en software para gobiernos locales de EE. UU., declaró en 2020 que el 73 % de sus ingresos era recurrente. Los inversionistas de GovTech miden la salud del negocio con el ingreso anual recurrente (ARR), la retención neta de ingresos (NRR, que debería pasar del 100 %) y la concentración de clientes ([Ressler, 2021](https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies)). La razón es simple: un gobierno local que adopta un sistema suele quedarse con él años. Ese mismo artículo advierte que vender al Estado tiene una contracara: ciclos de venta largos y compradores que evitan el riesgo.

Para FixMyCity, casi todos los modelos de consumo fallan por una razón de fondo: **el vecino que reporta un bache no es el cliente, es la fuente del valor**. Si le cobramos, llegan menos reportes y el panel municipal pierde sentido. Si ponemos anuncios, convertimos un canal oficial de atención en un espacio comercial. Y vender sus datos choca con la Ley 29733, como veremos en la sección 4. La única excepción conocida de un servicio público gratis pagado por terceros es RapidSOS, en emergencias 911 de EE. UU.: no le cobra a la agencia y gana con socios corporativos de datos ([Crichton, 2021](https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/)). Ese esquema no se ha visto en reportes urbanos. La tabla resume nuestra evaluación.

| Modelo | ¿Encaja con FixMyCity? | Razón (evaluación propia, salvo cita) |
|---|---|---|
| B2G / B2B2C: la municipalidad paga y el vecino usa gratis | **Sí, es el modelo central** | Lo usan todos los comparables comerciales (sección 2) |
| Suscripción anual (SaaS) por tramos de población | **Sí** | Precedentes en Colab (precio por habitante), Esri (tramos de población) y Go Vocal (tiers por debajo y por encima de 100 mil habitantes) |
| Implementación y capacitación cobradas una sola vez | **Sí, como complemento** | En Bend (EE. UU.), el año 1 incluyó la implementación ([City of Bend, 2023](https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117)) |
| Freemium para municipalidades | **Solo como puerta de entrada** | Colab tuvo ~100 municipios gratis y solo ~10 pagando ([Infante, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/)) |
| Cobro por usuario (licencia por funcionario) | Poco | Frena que más áreas usen el panel. Federal Way negoció pasar a usuarios ilimitados |
| Licencia perpetua más mantenimiento | No | Exige un pago grande al inicio y no encaja con una IA que mejora de forma continua |
| Comisión por transacción o marketplace de contratistas | No | El reporte no es un pago, y cobrar a contratistas crea conflicto de interés en la compra pública |
| Publicidad | **No** | Comercializa la atención del vecino en un canal del Estado. Ningún comparable la usa |
| Venta de datos personales | **No, y es riesgosa legalmente** | Las fotos y la ubicación son datos personales protegidos por el D.S. 016-2024-JUS |
| Analítica agregada y anonimizada | Solo a futuro | Requiere anonimización irreversible y autorización de la municipalidad (sección 4) |

## Los comparables cobran entre S/ 22,000 y S/ 250,000 al año, y siempre al gobierno

En todos los casos comerciales revisados, **el ciudadano usa la app gratis y paga el gobierno local** mediante una suscripción anual. Los montos públicos verificables muestran que una plataforma de reportes urbanos para una ciudad mediana cuesta entre unos US$ 15,000 y US$ 60,000 al año en EE. UU. y Reino Unido. La tabla reúne los precios encontrados, con su conversión aproximada a soles.

| Producto (país) | Quién paga y cómo | Precio con fuente | ≈ S/ al año (estimación propia) |
|---|---|---|---|
| **SeeClickFix / CivicPlus** (EE. UU.) | Municipalidad. Licencia y mantenimiento con un alza anual del 2–5 % | Bend (2023): **US$ 55,000 el año 1**, con implementación e integración al ERP, y **US$ 57,750 el año 2**. Tope de US$ 112,750 en 2 años, ganado en una licitación con 4 postores ([City of Bend, 2023](https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117)) | 188,800 / 198,300 |
| | | Federal Way (2025): **hasta US$ 283,000 en 5 años**, alza del 2 % anual, de 120 usuarios internos a ilimitados ([CitizenPortal.ai, 2025a](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000)) **(por verificar en el acta)** | ≈ 194,300 |
| | | Elk Grove (2023): tope de US$ 207,959 en 7 años ([City of Elk Grove, 2023](https://elkgrove.gov/sites/default/files/city-files/City%20Government/City%20Clerk/City%20Council%202023/Attachments/9-27-23-7-13.pdf)) **(por verificar: PDF no abrió)** | ≈ 102,000 |
| | | Mesquite, Nevada: suscripción anual de **US$ 15,000** ([SeeClickFix, s. f.](https://legistarweb-production.s3.amazonaws.com/uploads/attachment/pdf/51893/Mesquite__NV_Contract_-_SeeClickFix_Updated.pdf)). Abilene, Texas: ~US$ 6,000 de implementación y US$ 6,500 al año ([CitizenPortal.ai, 2025b](https://citizenportal.ai/articles/8773903/Texas/Taylor-County/Abilene/City-rolls-out-City-of-Abilene-SeeClickFix-app-reports-fast-response-times-and-early-download-surge)) **(por verificar)** | 51,500 / 22,300 |
| **FixMyStreet Pro / SocietyWorks** (Reino Unido) | Council. Planes según integraciones y capas del mapa. Incluye onboarding, hosting y soporte | Essential **£15,000**, Advanced £30,000, Premium £46,000 y Premium Plus **£56,000** al año. Concejos de distrito de **£5,000–7,000** más £18,750 por integración. Parroquias a £20 al mes. Consultoría aparte: Rapid Review £6,750 y Deep Dive £13,500. 15 % de descuento al renovar tras el año 5 ([SocietyWorks, s. f.](https://www.societyworks.org/how-to-buy/)) | 67,500–252,000; distritos 22,500–31,500 |
| **Go Vocal**, antes CitizenLab (Bélgica) | Gobierno local. Participación ciudadana con tiers por población | **£12,500–36,500 por licencia al año** en G-Cloud 14 ([Digital Marketplace, s. f.](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/720131980361862)). En su web no publica precios ([Go Vocal, 2026](https://www.govocal.com/plans)) | 56,000–164,000 |
| **Colab** (Brasil) | Prefeitura. Precio según población y módulos, con versión gratuita limitada | **R$ 38,000–500,000 al año**, equivalente a **R$ 0.40–1.50 por habitante**. **~10 prefeituras pagando y ~100 en el plan gratuito.** Ingresos de **R$ 1 millón en 2017** ([Infante, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/)) | 25,300–332,500 (S/ 0.27–1.00 por habitante) |
| Zencity (EE. UU.; referencia de "escucha ciudadana") | Municipalidad | North Port (2025): lista de US$ 38,000, facturado **US$ 26,000** tras un 32 % de descuento ([City of North Port, 2025](https://content.govdelivery.com/attachments/FLNORTHPORT/2025/03/18/file_attachments/3199984/SS25-33%20ZENCITY%20Technologies%20US%20Inc%20Notice%20of%20Intent%20Complete%20Packet.pdf)) **(por verificar)** | ≈ 89,300 |

Los precios se fijan con tres métricas que conviven. La primera es la **población** (Colab y Go Vocal). La segunda son las **funciones o integraciones** (FixMyStreet Pro). La tercera son los **usuarios internos** (SeeClickFix). Casi siempre se suman la implementación y un alza anual. Un detalle útil para la tesis: en algunos borradores circula que SeeClickFix cuesta "US$ 1,200–20,000 al año". **No encontramos ningún documento que lo respalde**, y los tres contratos públicos revisados (2023–2025) están entre US$ 30,000 y US$ 57,000 al año. Esa cifra debe eliminarse.

### Ninguna app de reportes vive solo del ciudadano

La historia comercial de estos casos deja una lección clara: **lo que se vende es el back-office municipal, no la app del vecino**. SeeClickFix fue **adquirida por CivicPlus en octubre de 2019**. Fue la cuarta compra de CivicPlus en tres años, porque le aportaba la "experiencia ciudadana" a su sistema administrativo ([GovTech, 2019](https://www.govtech.com/biz/CivicPlus-Acquires-311-Software-Company-SeeClickFix.html)). FixMyStreet es software libre de la ONG mySociety. Su filial comercial SocietyWorks vende la versión gestionada "Pro", que en 2024/25 era el software principal de **31 autoridades** británicas, con más de un millón de reportes ([mySociety, 2025](https://research.mysociety.org/html/impact-report-2025/)). Según el mismo informe, los ingresos comerciales llegaron a £1.503 millones y SocietyWorks tuvo una utilidad de £0.299 millones **(por verificar en las cuentas auditadas)**.

Colab, el caso latinoamericano más parecido a FixMyCity, empezó gratis para todos. En 2017 cambió su discurso de "tecnología ciudadana" a "innovación de gobierno" y concentró sus recursos en ventas ([Infante, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/)). Para crecer necesitó capital de riesgo: **R$ 3.5 millones** de A5 en 2014 ([Startupi, 2014](https://startupi.com.br/colab-re-rede-voltada-melhorias-nas-cidades-ganha-aporte-de-r-35-milhoes/)), **R$ 4 millones** de Omidyar Network y MDIF en 2017, cuando estaba en 130 prefeituras con 150,000 usuarios ([Meio & Mensagem, 2017](https://www.meioemensagem.com.br/proxxima/arquivo/noticias/startup-colab-re-que-fiscaliza-servicos-publicos-recebe-r-4-milhoes)), y R$ 3 millones más en 2020 ([Exame, 2020](https://exame.com/pme/este-empreendedor-quer-montar-o-super-app-dos-servicos-publicos/)). El dato más importante para FixMyCity está en la relación entre gratuitos y pagadores: **de esas 130 prefeituras, solo ~10 pagaban en 2018**. El freemium municipal sirve para atraer clientes, pero convierte poco.

### En Lima, el competidor real es el desarrollo propio municipal

En América Latina las apps de reporte urbano suelen ser **desarrollos propios de gobiernos grandes**, como BA 147 en Buenos Aires ([GCBA, s. f.](https://buenosaires.gob.ar/ba-147)) o Bache 24 en Ciudad de México, que atendió 50,380 solicitudes en ocho meses ([NTCD Noticias, 2017](https://ntcd.mx/nota-ciudad-50-mil-solicitudes-de-baches-a-traves-de-la-aplicacion-bache-24-en-ocho-meses-de-operacion201710441)). El otro grupo son **iniciativas independientes sin modelo de ingresos**. Asu Reclamos, en Asunción, la creó un vecino desarrollador en 2026 para presionar al municipio, no para asociarse con él ([La Tribuna, 2026](https://www.latribuna.com.py/locales/287334-asu-reclamos-app-gestion-vecinal-asuncion-ever-escalante/)). Bacheame, en Argentina, tenía "poco más de 120 reportes" y unos 15 baches reparados seis meses después de su lanzamiento ([El Día, 2025](https://www.eldia.com/nota/2025-8-20-11-24-0-bacheame-la-app-que-vincula-a-los-vecinos-con-los-municipios-para-poder-reportar-baches-informacion-general)). Ese número muestra lo que pasa cuando la municipalidad no es cliente: el vecino no ve resultados y deja de reportar.

En Perú no encontramos ninguna app de reportes de infraestructura urbana vendida como SaaS a municipalidades. La propia Municipalidad de Ate tiene **"Vecino Digital"**, desarrollada por su Gerencia de TI, pero sirve para predios, estados de cuenta y pagos, no para reportar incidencias ([gob.pe, s. f.](https://www.gob.pe/91382-consultar-informacion-sobre-tu-predio-y-tus-contribuciones-en-la-municipalidad-distrital-de-ate-con-la-app-vecino-digital)). En el ecosistema local existe GovLink, que propone un "sandbox" de pilotos pequeños antes de la compra pública ([Andina, s. f.](https://andina.pe/Agencia/noticia-startup-peruana-busca-transformar-compra-publica-soluciones-tecnologicas-863820.aspx)). Nuestra conclusión (estimación propia) es que FixMyCity no compite contra otra startup. Compite contra **el área de TI municipal que podría hacerlo ella misma** y contra los canales informales como WhatsApp, Facebook o la mesa de partes. Por eso el discurso de venta debe explicar por qué comprar sale mejor que desarrollar: tiempo de puesta en marcha, IA ya entrenada y costo total. Para Ate, además, conviene ofrecerse como **complemento de Vecino Digital** y no como una app rival.

## El tope de 8 UIT (S/ 44,000) define el precio de entrada en Perú

### La Ley 32069 permite contratar sin licitación hasta S/ 44,000

La norma vigente es la **Ley N.º 32069, Ley General de Contrataciones Públicas**. Se publicó el 24/06/2024, su reglamento es el D.S. N.º 009-2025-EF y está en vigor desde el 22/04/2025. Con ella el OSCE pasó a llamarse **OECE**, y todo el ciclo de compra se registra en la **Pladicop**, que integra el SEACE y el RNP. La ley incluye además, como principio, que las entidades promuevan la innovación a través de sus contrataciones ([PPU Legal, 2024](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/)).

Para FixMyCity, la pieza clave son los **"contratos menores"**: las contrataciones de **8 UIT o menos** que no requieren procedimiento de selección. Están reguladas por el artículo 34 de la Ley y los artículos 226 a 229 del Reglamento. Deben registrarse en la Pladicop y **está prohibido fraccionar** una misma necesidad para quedar debajo del tope (art. 45 del Reglamento y art. 50 de la Ley) ([Gobierno Regional Cajamarca, 2025](https://www.regioncajamarca.gob.pe/media/portal/KJDIG/documento/82744/Directiva_GORECAJ_3.pdf?r=1761344053); [InfoContrataciones, s. f.](https://www.infocontrataciones.com/articulosynoticias/contratos-menores-ley-32069-reglamento.html)). La entidad pide cotizaciones por la Pladicop y elige con el criterio de "valor por dinero". Cada entidad fija sus reglas internas. El Gobierno Regional de Cajamarca, por ejemplo, pide una cotización hasta 3 UIT, dos cotizaciones entre 3 y 8 UIT, y RNP vigente desde 1 UIT. **La UIT 2026 es S/ 5,500** ([MEF, 2025](https://www.gob.pe/institucion/mef/noticias/1314665-mef-establece-en-s-5500-el-valor-de-la-uit-para-el-ano-2026); [El Peruano, 2026a](https://elperuano.pe/noticia/286277-ya-rige-la-uit-2026-en-s-5-500-revisa-como-impacta-en-tus-impuestos-y-obligaciones-tributarias)), así que **8 × S/ 5,500 = S/ 44,000** (cálculo propio). Por encima de ese monto, un servicio va a **Concurso Público Abreviado** hasta S/ 485,000, según la Ley de Presupuesto 2026 ([Rubio Leguía Normand, 2025](https://www.rubio.pe/alerta/ley-de-presupuesto-del-sector-publico-para-el-ano-fiscal-2026-fija-nuevos-montos-para-determinar-los-procedimientos-de-seleccion-bajo-la-ley-32069-ley-general-de-contrataciones-publicas/)). Ese procedimiento es más largo y una startup sin historial lo gana con dificultad.

De aquí sale la regla de diseño más importante del modelo (estimación propia): **el precio anual, más la implementación y con IGV, debe quedar por debajo de S/ 44,000 por año fiscal**. Hay dos puntos que el equipo debe confirmar con un especialista en contratación pública antes de sustentar. El primero es si el tope de 8 UIT se compara con el monto **con IGV**; nosotros asumimos que sí, por prudencia. El segundo es si un contrato de varios años o la suma de servicios separados (suscripción por un lado, capacitación por otro) podría verse como fraccionamiento. Mientras no se confirme, la opción segura es un **contrato anual renovable**.

### La regulación digital favorece la nube, pero exige un informe técnico

No hay ninguna norma que impida a una municipalidad pagar una suscripción de software. Al contrario: el **art. 92.2 del D.S. 029-2021-PCM** (Reglamento de la Ley de Gobierno Digital) indica que las entidades usan "de forma preferente" plataformas de proveedores de servicios en la nube. El mismo reglamento pide dar preferencia al **software público o de código abierto** (art. 80) y reutilizar el Catálogo de Software Público Peruano cuando cubra la necesidad (art. 90.3) ([PCM, 2021](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)). Además, la **Ley N.º 28612** y su reglamento (D.S. 024-2006-PCM) exigen que la oficina de TI emita un **Informe Técnico Previo de Evaluación de Software** antes de adquirir licencias ([PCM, 2006](https://www.senasa.gob.pe/senasa/descargasarchivos/2015/07/Reglamento-PCM.pdf)). Entidades como OSITRAN ya aplican ese informe a **suscripciones** ([OSITRAN, 2025](https://www.ositran.gob.pe/anterior/wp-content/uploads/2025/07/informe-tecnico-previo-evaluacion-software-cc.pdf)). Los lineamientos de nube de la PCM agregan que la entidad es dueña de sus datos, puede elegir dónde se guardan y debe exigir controles de la **NTP ISO/IEC 27001** al proveedor ([PCM-SEGDI, 2018](https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF)).

En la práctica, esto significa que FixMyCity debe entregar una **ficha técnica lista para que la Gerencia de TI de Ate redacte su informe** (estimación propia). La ficha tendría que cubrir funciones, costo total, seguridad, interoperabilidad, dónde se guardan los datos y la cláusula de que los datos son de la municipalidad. También conviene revisar el Catálogo de Software Público y explicar por qué la IA de clasificación y priorización no tiene equivalente ahí.

### No hay catálogo de Perú Compras para este tipo de software

No encontramos un catálogo electrónico vigente de Perú Compras para SaaS municipal. Perú Compras empezó a preparar un catálogo de "soluciones en la nube" en 2022 ([Brújula Económica, 2022](https://www.brujulaeconomica.com/peru-compras-inicia-recopilacion-de-informacion-para-el-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube/)). Esa misma fuente muestra que el Estado ya compra nube: **S/ 77.7 millones en 2019 y S/ 140.2 millones en 2020**. Sin embargo, los 26 catálogos que se prorrogaron en septiembre de 2026 son de bienes genéricos y no mencionan software ([Andina, 2026a](https://andina.pe/agencia/noticia-peru-compras-extiende-vigencia-26-catalogos-electronicos-1093433.aspx)). Por ahora, FixMyCity entraría por contrato menor. Hay un riesgo a vigilar: si algún día se aprueba un catálogo que cubra este tipo de servicio, las municipalidades estarían obligadas a comprar a través de él, y FixMyCity tendría que inscribirse como proveedor.

### Para Ate, el precio es insignificante; la barrera es el trámite

Ate aprobó un **Presupuesto Institucional de Apertura (PIA) 2026 de S/ 280.7 millones**, que al 30/04/2026 había subido a un PIM de S/ 339.0 millones. Su genérica de Bienes y Servicios, donde se registraría una suscripción, tiene un PIA de **S/ 130.9 millones**. El gasto se paga con impuestos municipales (S/ 101.6 millones), recursos directamente recaudados (S/ 85.7 millones) y FONCOMUN (S/ 68.3 millones) ([Municipalidad de Ate, 2026](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)). En 2025 ejecutó el 86.6 % de su presupuesto. Un plan de S/ 35,400 con IGV representa el **0.013 % del PIA 2026** (cálculo propio). El dinero no es el problema. El problema es que alguna gerencia lo pida formalmente, que esté programado en el presupuesto y que se emitan el informe de software y la orden de servicio. No encontramos cuánto gasta Ate en TI **(por verificar en la Consulta Amigable del MEF)**.

Hay un argumento adicional para la venta. El Programa de Incentivos a la Mejora de la Gestión Municipal 2026 incluye metas para **fortalecer el rol de los gobiernos locales en seguridad ciudadana** y para **fortalecer la gestión de trámites municipales** ([Andina, 2026b](https://andina.pe/agencia/noticia-mef-aprueba-metas-del-programa-incentivos-a-mejora-de-gestion-municipal-2026-1061112.aspx)). Un alumbrado que funciona y un canal digital de reclamos encajan con ambas metas. Sin embargo, todavía no revisamos las fichas técnicas de esas metas **(por verificar)**, así que no se debe afirmar que FixMyCity "cumple" una meta del Programa.

### Las elecciones del 4 de octubre de 2026 marcan el calendario de ventas

Las Elecciones Regionales y Municipales se realizan el **domingo 4 de octubre de 2026** ([El Peruano, 2026b](https://busquedas.elperuano.pe/dispositivo/NL/2556360-1)). Se elegirán 196 alcaldes provinciales y 1,696 distritales para el periodo 2027–2030, y las nuevas autoridades asumen el **1 de enero de 2027** ([Gestión, 2026](https://gestion.pe/peru/elecciones-regionales-y-municipales-2026-que-se-juega-peru-este-domingo-4-de-octubre-noticia/)). Esto tiene una consecuencia directa (estimación propia): cualquier acuerdo firmado ahora queda en manos de una gestión saliente. Además, el presupuesto 2027 lo aprueba esa misma gestión en diciembre, y la nueva puede cambiar prioridades y gerentes. La guía del BID para startups B2G recomienda justamente validar con **pilotos y convenios** y **alinearse con las prioridades políticas locales**, porque la superioridad técnica no basta ([Observatorio de Innovación Territorial, 2026](https://www.innovacionterritorial.com/estrategia-b2g-america-latina/), que reseña a [Laguyás et al., 2026](https://publications.iadb.org/publications/spanish/document/Ser-o-no-ser-B2G-guia-para-startups-en-el-mercado-del-sector-publico-de-america-latina.pdf)). El contexto peruano refuerza esta cautela. En el Índice GovTech de CAF (2020), Perú obtuvo **4.0 de 10** en el total y **4.9 de 10 en compra pública**, frente a 5.6 del promedio iberoamericano ([ComexPerú, 2020](https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro)). Es un dato de 2020, así que debe citarse indicando su fecha.

## Fondos, incubadoras y alianzas financian el arranque, no el negocio

### StartUp Perú es la fuente más concreta, pero la convocatoria 13G ya cerró

El fondo más adecuado es **StartUp Perú – Emprendedores Innovadores (EIN)** de ProInnóvate. Da hasta **S/ 67,000 no reembolsables**: S/ 60,000 de capital semilla más S/ 7,000 para la incubadora. El equipo debe aportar **al menos el 30 %** del proyecto, y como mínimo el 10 % tiene que ser en efectivo. El proyecto se ejecuta en hasta 8 meses, los honorarios del equipo no pueden pasar del 40 % del capital semilla y se exige un producto mínimo viable con tracción. Pueden postular equipos de 2 a 4 personas como **personas naturales**, que constituyen la empresa después del cierre ([ProInnóvate, 2025](https://startup.proinnovate.gob.pe/wp-content/uploads/2025/12/1.-Bases-FINALES-EIN-Startup-Peru%CC%81-13G.pdf)). La 13.ª generación **cerró el 20/01/2026** y al 01/10/2026 no se ha publicado la 14G **(por verificar)**. Para un proyecto con S/ 67,000 de fondo, el presupuesto total sería ≈ S/ 95,700, y el equipo aportaría ≈ S/ 28,700, de los cuales ≈ S/ 9,570 en efectivo (cálculo propio). La categoría Emprendimientos Dinámicos, de hasta S/ 150,000, exige ventas de S/ 120,000 a S/ 1.2 millones ([Vida y Futuro, 2026](https://vidayfuturo.pe/impulsa-el-2026-con-tres-concursos-que-financiaran-160-proyectos-de-innovacion/)), así que FixMyCity no califica todavía.

Concytec/Prociencia destinará más de S/ 73 millones en 14 convocatorias en 2026 ([Concytec, 2026](https://www.gob.pe/institucion/concytec/noticias/1333254-concytec-abrira-mas-de-s-70-millones-en-fondos-concursables-para-ciencia-e-innovacion-en-2026)). Está orientado a I+D, así que solo tendría sentido en alianza con un docente investigador de TECSUP. Los retos GovTech regionales tampoco ayudan por ahora: **GovTech Connect** (BID Lab), que en 2026 buscó IA para gobiernos locales, solo admitió startups de Argentina, Brasil, Chile y Uruguay, **no de Perú** ([Entnerd, 2026](https://www.entnerd.com/demo-days-govtech-connect-lanzan-convocatoria-para-startups-que-busquen-transformar-gobiernos-locales-con-inteligencia-artificial/)).

### TECSUP Ventures es la puerta natural; UTEC Ventures llega después

**TECSUP Ventures**, la incubadora del instituto, invierte desde **S/ 5,000** y hasta **S/ 50,000–100,000** en proyectos validados, con una incubación de 6 a 12 meses ([Gestión, 2023](https://gestion.pe/economia/empresas/tecsup-startups-hochschild-tecsup-ventures-entra-a-ecosistema-de-startups-capital-y-rubros-priorizados-noticia/)). Estos montos son de 2023 **(por verificar su vigencia)**. TECSUP también organiza el Innovation Challenge y la Pitch Competition ([TECSUP, s. f.](https://www.tecsup.edu.pe/centro-de-innovacion/)). UTEC Ventures ofrece US$ 25,000 mediante una nota convertible con tope de valorización de US$ 1 millón ([Proactivo, s. f.](https://proactivo.com.pe/utec-lanza-programa-para-startups-peruanas-con-inversion-de-hasta-25000/)), pero en su generación 15G aceptó solo al **1.5 %** de los postulantes ([UTEC Ventures, 2026](https://utecventures.substack.com/p/demo-day-dinner-inscribete-como-inversionista)). Para eso hace falta tener ya municipalidades pagando. Nuestra ruta sugerida (estimación propia) es: TECSUP Ventures, luego StartUp Perú EIN con una incubadora de la red ProInnóvate y, cuando haya contratos, UTEC Ventures.

### Las empresas de servicios no pagarán, pero el alumbrado cambia el producto

Este hallazgo afecta al producto y no solo a los ingresos. **El alumbrado de avenidas, calles y plazas es responsabilidad de la empresa distribuidora** (Luz del Sur o Pluz), no de la municipalidad, y Osinergmin lo supervisa ([Osinergmin, s. f.](http://www.osinerg.gob.pe/newweb/uploads/Publico/8.Normatecnicaalumbrado.pdf)). Las distribuidoras ya tienen sus propias apps y WhatsApp para reportar averías, y Osinergmin tiene la app "Facilito" y la línea 1840 ([Infobae, 2025](https://www.infobae.com/peru/2025/06/19/asi-puedes-reportar-la-falta-de-alumbrado-publico-en-tu-zona-desde-tu-celular/)). **No encontramos ningún caso de una empresa de servicios que pague a una app cívica**, así que ese ingreso es especulativo. Lo que sí es defendible (estimación propia) es que la IA de FixMyCity derive los postes apagados a la distribuidora y que la municipalidad use el historial como **evidencia para fiscalizarla ante Osinergmin**. Eso le da valor al plan municipal, no una nueva fuente de ingresos. Que Ate esté en la zona de Luz del Sur es conocimiento general **(por verificar)**.

### Obras por Impuestos es una opción de mediano plazo; la consultoría, de corto plazo

Con **Obras por Impuestos** (Ley 29230), una empresa adelanta su impuesto a la renta para financiar una inversión pública. El D.Leg. 1534 amplió el mecanismo a IOARR y a operación y mantenimiento ([El Peruano, 2023](https://busquedas.elperuano.pe/normaslegales/decreto-legislativo-que-modifica-la-ley-n-29230-ley-que-im-decreto-legislativo-no-1534-2049959-4/)). Ya hay proyectos TIC financiados así, como uno de **S/ 14.7 millones** para 17 colegios de Huanta ([Rumbo Minero, s. f.](https://www.rumbominero.com/peru/noticias/tic-huanta-obras-por-impuestos/)). Sin embargo, una suscripción de S/ 30,000 no es un proyecto de inversión. FixMyCity solo entraría como componente de un proyecto mayor de Ate registrado en Invierte.pe, y ese proceso suele tomar más de un año (estimación propia). Lo que sí funciona desde el inicio son los **servicios**: implementación, capacitación del personal de limpieza pública y serenazgo, e informes de gestión. SocietyWorks cobra su consultoría aparte (£6,750–13,500) ([SocietyWorks, s. f.](https://www.societyworks.org/how-to-buy/)). En Perú no encontramos tarifas de referencia, así que los montos de la sección 5 son estimaciones.

### La analítica de datos es una opción lejana y debe ser anónima

El nuevo Reglamento de la Ley 29733 (D.S. 016-2024-JUS) rige desde el **30/03/2025**. Exige medidas de seguridad, crea la figura del oficial de datos personales y obliga a **notificar las brechas de seguridad en 48 horas** ([El Peruano, 2024](https://www.elperuano.pe/noticia/259141--peru-fortalece-la-proteccion-de-datos-estos-son-los-principales-cambios-del-nuevo-reglamento)). También distingue la **anonimización**, que es irreversible y hace que el dato deje de ser personal, de la **disociación**, que es reversible ([LP Derecho, 2026](https://lpderecho.pe/reglamento-ley-proteccion-datos-personales-decreto-supremo-016-2024-jus/)). Nuestra lectura (estimación propia, a validar con un abogado) es la siguiente. Si la municipalidad es la titular del banco de datos, FixMyCity actúa como **encargado** y no puede usar los datos para otro fin sin una cláusula expresa. Además, la información en poder de la municipalidad es en principio pública por la Ley 27806 **(por verificar)**, así que FixMyCity no tendría exclusividad sobre ella. Lo que se puede vender es el **análisis**, por ejemplo el mapa de calor de incidencias para la propia municipalidad, y no el dato. Vender datos crudos a inmobiliarias o aseguradoras queda descartado.

## Propuesta: SaaS por tramos de población, desde S/ 12,000 al año

### El modelo recomendado en una frase

**"La municipalidad paga una suscripción anual según su tamaño, el vecino reporta gratis, y la implementación y los módulos extra se cobran aparte."** Es el modelo B2G/B2B2C de Colab, FixMyStreet Pro y SeeClickFix, ajustado al tope peruano de 8 UIT. Se acompaña de un **piloto gratuito y temporal en Ate** que genera el caso de éxito, y de **fondos no reembolsables** que cubren el "valle de la muerte" entre el piloto y el primer cobro. Todo lo que sigue en esta sección es **estimación propia** construida con los datos citados antes.

### Planes y precios orientativos

| Plan | Para quién | Incluye | Suscripción anual sin IGV | Implementación única sin IGV | Total año 1 con IGV (18 %) |
|---|---|---|---|---|---|
| **Piloto** | Ate, 4–6 meses, por convenio | Todo el plan Metropolitano, con métricas de impacto | S/ 0 | S/ 0 | S/ 0 |
| **Esencial** | Distritos de hasta 100 mil habitantes | Reportes con foto y ubicación, clasificación y urgencia con IA, panel, mapa público, usuarios ilimitados, notificación por correo y web | S/ 12,000 (S/ 1,000 al mes) | S/ 3,000 | S/ 17,700 |
| **Estándar** | De 100 mil a 400 mil habitantes | Esencial más analítica de tiempos de atención, reportes por área, marca municipal ("Reporta [distrito]") y derivación a terceros (alumbrado) | S/ 21,600 (S/ 1,800 al mes) | S/ 4,000 | S/ 30,208 |
| **Metropolitano** | Más de 400 mil habitantes (Ate, por ejemplo) | Estándar más integración con un sistema municipal (trámite documentario o Vecino Digital), datos abiertos automáticos y soporte prioritario | S/ 30,000 (S/ 2,500 al mes) | S/ 5,000 | S/ 41,300 |
| Módulo WhatsApp | Opcional | Avisos de "recibido" y "resuelto" | ≈ S/ 0.20 por mensaje (costo ≈ S/ 0.10) | — | Según consumo |
| Servicios | Opcional | Capacitación extra e informe trimestral de gestión urbana | S/ 2,500–4,000 por servicio | — | — |

Los precios tienen tres justificaciones. Primero, **todos los planes caben bajo los S/ 44,000** incluso en el año 1, con implementación e IGV. El plan Metropolitano llega a S/ 41,300 y deja un margen pequeño. Segundo, **son baratos por habitante**. En Ate (~669 mil habitantes según el censo 2025, **por verificar**) el plan Metropolitano cuesta **≈ S/ 0.045 por habitante al año**, unas seis veces menos que la tarifa más baja de Colab (S/ 0.27). Un distrito de 50 mil habitantes con el plan Esencial pagaría S/ 0.24 por habitante, cerca del piso de Colab. Si se aplicara la tarifa de Colab a Ate, saldrían ≈ S/ 178,000–198,000 al año, cuatro veces el tope de 8 UIT. Eso confirma que copiar precios extranjeros no es viable en Perú. Tercero, **el tope obliga a escoger**. En el año 1 del plan Metropolitano no caben a la vez la implementación y WhatsApp a escala. Con unos 12,000 mensajes al año a S/ 0.20 (S/ 2,832 con IGV), el total llegaría a S/ 44,132 y pasaría el tope. Por eso WhatsApp se ofrece desde el año 2, cuando ya no se cobra implementación (S/ 38,232 con IGV). Los usuarios internos son ilimitados en todos los planes, como lo que negoció Federal Way, porque el producto vale más cuando lo usan más áreas.

### Costos de operación: la IA es casi gratis y las personas son casi todo

El costo de la tecnología se estimó con precios públicos de 2026:

- Vercel Pro: US$ 20 al mes por desarrollador. El plan Hobby gratuito prohíbe el uso comercial ([Vercel, 2026](https://vercel.com/pricing)).
- Servidor en DigitalOcean: US$ 12–18 al mes ([DigitalOcean, 2026a](https://www.digitalocean.com/pricing/droplets)).
- PostgreSQL administrado: US$ 15.15 al mes ([DigitalOcean, 2026b](https://www.digitalocean.com/pricing/managed-databases)).
- n8n: Cloud Starter a €20 al mes, Pro a €50 al mes, o la edición Community gratuita en un servidor propio ([n8n, 2026](https://n8n.io/pricing/)).
- Fotos en Cloudflare R2: 10 GB gratis y luego US$ 0.015 por GB, sin costo de salida ([Cloudflare, 2026](https://developers.cloudflare.com/r2/pricing/)).
- Clasificación con LLM: con ~300 tokens de entrada y ~100 de salida por reporte, cuesta **US$ 0.80 por cada mil reportes con Claude Haiku 4.5**, que tomamos como techo conservador ([Anthropic, 2026](https://platform.claude.com/docs/en/about-claude/pricing)), y US$ 0.055 con GPT-5 nano ([OpenAI, 2026](https://developers.openai.com/api/docs/pricing)).

El componente variable más caro es **WhatsApp**. En Perú cada mensaje de tipo *utility* cuesta **US$ 0.03 desde el 01/10/2026** ([Flowcall, 2026](https://www.flowcall.co/blog/whatsapp-business-api-pricing)). Esa fuente es secundaria y la documentación de Meta todavía describe reglas distintas, así que el dato está **(por verificar)**. Con dos mensajes por reporte, WhatsApp cuesta **75 veces más que la IA**. Para los sueldos asumimos S/ 3,000 para un desarrollador junior (las fuentes van de S/ 1,188 en [Indeed, 2026](https://pe.indeed.com/career/desarrollador-junior/salaries) a S/ 2,500–4,500 en [Catalizadora, 2026](https://catalizadora.ai/blog/desarrollo-de-software-sueldo-peru)), S/ 1,800 para una persona de soporte, un 9 % de EsSalud y S/ 400 al mes de contador externo.

| Costo mensual (S/, escenario medio) | Piloto: 1 municipalidad, 500 reportes al mes | 5 municipalidades, 2,000 reportes al mes | 15 municipalidades, 5,000 reportes al mes |
|---|---|---|---|
| Infraestructura (hosting, base de datos, n8n, IA, fotos, dominio) | 252 | 395 | 433 |
| WhatsApp (2 avisos por reporte) | 103 | 414 | 1,034 |
| Personas | 0 (fundadores sin sueldo) | 5,232 (1 desarrollador y 1 soporte) | 8,902 (2 desarrolladores, 1 soporte y contador) |
| **Total sin WhatsApp** | **252** | **5,627** | **9,335** |
| **Total con WhatsApp** | **356** | **6,040** | **10,368** |

Esta tabla deja tres ideas para la sustentación. Primero, **mantener el piloto de Ate cuesta solo ≈ S/ 3,000 al año** sin WhatsApp, así que ofrecerlo gratis es una inversión pequeña. Segundo, con 15 municipalidades la infraestructura cuesta ≈ S/ 29 al mes por municipalidad. El margen sobre la tecnología supera el 95 %, porque **las personas representan el 85–95 % del costo**. Tercero, WhatsApp no debe ir incluido "gratis" en el plan, sino cobrarse por consumo. El modelo no incluye impuesto a la renta, costos de venta, marketing, comisiones ni el tiempo que tarda el Estado en pagar. Por eso el cálculo del punto de equilibrio agrega un colchón del 30 %.

### Punto de equilibrio: entre 4 y 7 municipalidades pagando

El cálculo usa una mezcla de un cliente por plan, lo que da un **ingreso promedio de S/ 21,200 al año por municipalidad** sin IGV, sin contar la implementación. La fórmula es: número de municipalidades = costo fijo anual ÷ ingreso anual promedio por municipalidad. Como el costo variable por municipalidad es casi cero si WhatsApp se cobra aparte, no lo restamos.

| Escenario (estimación propia) | Costo fijo anual | Ingreso promedio por municipalidad | Municipalidades para no perder |
|---|---|---|---|
| Equipo mínimo (2 personas) | S/ 67,520 | S/ 21,200 | 3.2 → **4** |
| Equipo mínimo + 30 % de colchón | S/ 87,776 | S/ 21,200 | 4.1 → **5** |
| Equipo de crecimiento (3 personas y contador) | S/ 112,016 | S/ 21,200 | 5.3 → **6** |
| Equipo de crecimiento + 30 % de colchón | S/ 145,621 | S/ 21,200 | 6.9 → **7** |
| Caso pesimista: todos los clientes en plan Esencial | S/ 112,016 | S/ 12,000 | 9.3 → **10** |

Para poner estas cifras en perspectiva, 4 a 7 clientes son entre el 10 % y el 16 % de los 43 distritos de Lima Metropolitana. Además, **Colab tenía unos 10 clientes pagando cinco años después de nacer**. Ese es el tamaño de la meta: alcanzable, pero en un plazo de dos a tres años, no de uno. Con 15 clientes, el ingreso sería ≈ S/ 318,000 al año frente a costos de ≈ S/ 112,000–146,000. A esa escala el negocio es rentable. El fondo StartUp Perú (S/ 67,000) equivale casi exactamente a un año del equipo mínimo, pero no lo reemplaza: dura 8 meses y los honorarios no pueden pasar del 40 % del capital semilla, es decir S/ 24,000.

La hoja de ruta que proponemos va así. **De octubre a diciembre de 2026**, cuando ya habrán pasado las elecciones, se firma un convenio de piloto gratuito con Ate y se miden reportes recibidos, tiempos de atención y porcentaje resuelto. También se postula a TECSUP Ventures. **De enero a marzo de 2027**, se presentan los resultados a las nuevas autoridades de Ate y de 2 o 3 distritos vecinos, y se prepara la postulación a StartUp Perú 14G si se abre. **De abril a junio de 2027** se busca el primer contrato menor (Metropolitano en Ate o Estándar en otro distrito). **Entre 2028 y 2029** el objetivo es llegar a 4–7 contratos anuales renovables. Falta confirmar con el área legal de Ate si un piloto gratuito puede formalizarse por convenio de colaboración **(por verificar)**.

### Riesgos y cómo mitigarlos

| Riesgo | Qué puede pasar | Mitigación |
|---|---|---|
| Cambio de gestión (elecciones del 4/10/2026; asunción el 1/1/2027) | La nueva gestión no renueva o cambia a los gerentes | Piloto corto, mapa público con resultados visibles, venta formal en 2027 y contratos anuales renovables |
| Ciclo de venta largo y pagos lentos | Pasan meses sin ingresos | Fondos no reembolsables, servicios de implementación y vender a varios distritos a la vez |
| Fraccionamiento o tope de 8 UIT | La oficina de abastecimiento rechaza la compra | Un solo contrato anual por debajo de S/ 44,000 con IGV, validado con un especialista |
| "Lo hacemos nosotros" o preferencia por software público | Ate desarrolla su propio módulo en Vecino Digital | Ofrecer integración en lugar de competencia, ficha para el informe de la Ley 28612 y destacar la IA ya entrenada |
| Freemium que nunca convierte | El piloto se vuelve gratis para siempre | Convenio con fecha de fin y meta de conversión acordadas desde el inicio |
| Protección de datos | Una brecha o el uso indebido de fotos y ubicación | La municipalidad como titular, cifrado, borrado de rostros y placas, y protocolo de aviso en 48 horas |
| Costo de WhatsApp | Sube con el volumen (US$ 0.03 por mensaje) | Cobrar por consumo o usar correo y estado en la web |
| Mapas de OpenStreetMap | El servidor gratuito no tiene SLA y puede cortar el acceso a servicios comerciales ([OSMF, 2026](https://operations.osmfoundation.org/policies/tiles/)) | Usar teselas propias o un proveedor comercial desde las 5 municipalidades |
| Depender de un solo cliente | Si Ate se va, se pierde todo el ingreso | Desde 2027, ningún cliente debe superar el 40 % del ingreso |
| Catálogo futuro de Perú Compras | La compra pasa a ser obligatoria por catálogo | Vigilar los anuncios y estar inscritos en el RNP |

### Cómo explicarlo ante el jurado

Ante el jurado conviene usar un mensaje de tres partes. **Quién paga:** "Como SeeClickFix en EE. UU., FixMyStreet en Reino Unido y Colab en Brasil, el vecino reporta gratis y la municipalidad paga una suscripción anual según su tamaño". **Por qué ese precio:** "Nuestros planes van de S/ 12,000 a S/ 30,000 al año para que, con IGV e implementación, queden bajo los S/ 44,000 que la Ley 32069 permite contratar sin licitación. Para Ate eso es el 0.013 % de su presupuesto". **Cuándo es sostenible:** "La IA cuesta menos de S/ 3 por cada mil reportes. El costo real son las personas, y con 4 a 7 municipalidades pagando cubrimos la operación". Los números deben decirse diferenciando lo que es fuente ("según el contrato de Bend…") de lo que es estimación ("estimamos que…"). A un jurado de TECSUP le da más confianza un estudiante que separa ambas cosas que uno que presenta todo como cierto.

| Pregunta probable del jurado | Respuesta corta |
|---|---|
| "¿Por qué no cobran al vecino o ponen publicidad?" | Porque el valor está en el volumen de reportes, y ningún comparable lo hace. Además, el canal es oficial |
| "¿Por qué la municipalidad compraría si puede hacerlo sola?" | Porque arranca en semanas, la IA ya está entrenada y cuesta menos que un desarrollador al año |
| "¿Y si gana otro alcalde?" | El piloto genera métricas públicas, los contratos son anuales y la venta formal está planificada para 2027 |
| "¿Qué pasa con el alumbrado?" | Es responsabilidad de Luz del Sur. FixMyCity lo deriva y le da a la municipalidad evidencia para fiscalizar |
| "¿Van a vender los datos?" | No. La municipalidad es la titular, cumplimos la Ley 29733 y solo ofrecemos análisis anónimo a la propia municipalidad |
| "¿Cuándo dejan de perder dinero?" | Con 4 a 7 municipalidades pagando; mientras tanto, nos financiamos con StartUp Perú y TECSUP Ventures |

## Cifras que deben verificarse antes de citarlas en la tesis

| Cifra o afirmación | Problema | Cómo verificarla |
|---|---|---|
| Población de Ate: ~669 mil (censo 2025) frente a 743,517 (proyección INEI 2025) | Viene de un resumen de buscador; las dos cifras no coinciden | Nota del INEI sobre los Censos Nacionales 2025 |
| Número del decreto de la UIT 2026 (D.S. 301-2025-EF o 302-2025-EF) | Las fuentes no coinciden | El Peruano, diciembre de 2025 |
| Si el tope de 8 UIT incluye el IGV y si un contrato plurianual sería fraccionamiento | Inferencia propia | Ley 32069, art. 34; Reglamento, arts. 45 y 226–229; consultar a un especialista |
| Reglas internas de Ate para contratos menores (cotizaciones, RNP) | No se encontró su directiva | Portal de Transparencia de Ate o solicitud por la Ley 27806 |
| Contratos de Federal Way, Abilene, Leesburg y Elk Grove | Resúmenes automáticos o PDF que no abrieron | Actas oficiales de cada concejo |
| Utilidad de SocietyWorks (£0.299 m) e ingresos comerciales (£1.503 m) | Snippet | Cuentas auditadas en la Charity Commission |
| Precios de Colab (2018) | Tienen ocho años y no se ajustaron por inflación | Buscar contratos recientes de prefeituras |
| Afirmación "US$ 1,200–20,000 al año" para SeeClickFix | Sin fuente | Eliminarla |
| Tipos de cambio GBP/PEN (≈ 4.50) y BRL/PEN (≈ 0.665) | Snippet | SBS, en la fecha de la sustentación |
| WhatsApp a US$ 0.03 por mensaje *utility* en Perú | Fuente secundaria que contradice parcialmente a Meta | CSV oficial de tarifas de Meta |
| Precios de OpenAI | Resumen automático | Página oficial de precios |
| RMV de S/ 1,230 desde el 01/10/2026; régimen laboral MYPE (solo 9 % de EsSalud) | Snippet o no verificado | El Peruano, D.S. 015-2026-TR; normas del REMYPE |
| Montos de TECSUP Ventures (S/ 5,000–100,000) | Dato de 2023 | Consultar directamente a TECSUP Ventures |
| Fecha de StartUp Perú 14G | No se ha publicado | Web de ProInnóvate |
| Estadísticas de apps (95 % gratis, 31 % con publicidad) | Blogs que citan informes pagados | Sensor Tower o data.ai |
| Autoría y contenido de la guía del BID "Ser o no ser B2G" | Solo se leyó una reseña | Descargar el PDF del BID |
| Índice GovTech de CAF (Perú: 4.0 y 4.9) | Es de 2020 | Citarlo con su año o buscar una edición más reciente |
| Ate dentro de la zona de concesión de Luz del Sur | Conocimiento general | Mapa de concesiones de Osinergmin |
| Fichas de las metas de seguridad ciudadana y trámites del Programa de Incentivos 2026 | El PDF no se pudo abrir | Documento del Programa de Incentivos 2026 del MEF |
| Obligaciones de datos abiertos y transparencia (Ley 27806) sobre los reportes | Inferencia | TUO D.S. 021-2019-JUS y D.S. 029-2021-PCM |
| Viabilidad de un piloto gratuito por convenio | Inferencia | Oficina de Asesoría Jurídica de Ate |

## Conclusión

La investigación cambia la pregunta. Al empezar, la duda era qué modelo de monetización elegir, y la respuesta resultó casi obvia: todos los comparables cobran al gobierno por suscripción. Lo que no era obvio es que, en Perú, **el precio no lo fija el mercado sino una regla de compras**. El tope de 8 UIT convierte a FixMyCity en un producto que debe costar entre 5 y 15 veces menos que sus pares del extranjero. Esto funciona porque la IA es casi gratis de operar y el costo está en las personas. Por eso, la viabilidad del negocio depende de cuántas municipalidades puede atender un equipo pequeño, y no del precio por cliente.

La segunda lección es de producto. Los casos que fracasaron (Bacheame, Asu Reclamos) y el que triunfó (Colab) muestran que el reporte del vecino solo genera valor cuando alguien en la municipalidad lo atiende. Además, el alumbrado ni siquiera es competencia municipal. Así, lo que FixMyCity vende de verdad no es una app de quejas, sino un **sistema de gestión y fiscalización para la municipalidad**: priorizar con IA, medir tiempos de atención y derivar con evidencia a quien corresponde. Si la tesis presenta así el producto y llega a la sustentación con los datos del piloto en Ate, el jurado lo juzgará como una startup GovTech con un modelo de ingresos sustentado.

## Referencias

Adapty. (s. f.). *Freemium app monetization strategies*. https://adapty.io/blog/freemium-app-monetization-strategies/

Andina. (s. f.). *Startup peruana busca transformar compra pública de soluciones tecnológicas*. https://andina.pe/Agencia/noticia-startup-peruana-busca-transformar-compra-publica-soluciones-tecnologicas-863820.aspx

Andina. (2026a, 25 de septiembre). *Perú Compras extiende la vigencia de 26 catálogos electrónicos*. https://andina.pe/agencia/noticia-peru-compras-extiende-vigencia-26-catalogos-electronicos-1093433.aspx

Andina. (2026b, 29 de enero). *MEF aprueba metas del Programa de incentivos a la mejora de la gestión municipal 2026*. https://andina.pe/agencia/noticia-mef-aprueba-metas-del-programa-incentivos-a-mejora-de-gestion-municipal-2026-1061112.aspx

Anthropic. (2026). *Pricing*. https://platform.claude.com/docs/en/about-claude/pricing

Brújula Económica. (2022, 12 de noviembre). *Perú Compras inicia recopilación de información para el nuevo catálogo electrónico de servicio de soluciones en la nube*. https://www.brujulaeconomica.com/peru-compras-inicia-recopilacion-de-informacion-para-el-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube/

Catalizadora. (2026). *Sueldos reales en desarrollo de software en Perú 2026*. https://catalizadora.ai/blog/desarrollo-de-software-sueldo-peru

CitizenPortal.ai. (2025a, 24 de septiembre). *Committee forwards five-year SeeClickFix/CivicPlus renewal to consent agenda; city will pay up to $283,000*. https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000

CitizenPortal.ai. (2025b). *City rolls out City of Abilene SeeClickFix app*. https://citizenportal.ai/articles/8773903/Texas/Taylor-County/Abilene/City-rolls-out-City-of-Abilene-SeeClickFix-app-reports-fast-response-times-and-early-download-surge

City of Bend. (2023, 3 de mayo). *Council issue summary: SeeClickFix contract with CivicPlus, LLC*. https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117

City of Elk Grove. (2023, 27 de septiembre). *Staff report, item 7.13*. https://elkgrove.gov/sites/default/files/city-files/City%20Government/City%20Clerk/City%20Council%202023/Attachments/9-27-23-7-13.pdf

City of North Port. (2025). *SS 25-33 Zencity Technologies US Inc. notice of intent*. https://content.govdelivery.com/attachments/FLNORTHPORT/2025/03/18/file_attachments/3199984/SS25-33%20ZENCITY%20Technologies%20US%20Inc%20Notice%20of%20Intent%20Complete%20Packet.pdf

Cloudflare. (2026). *R2 pricing*. https://developers.cloudflare.com/r2/pricing/

ComexPerú. (2020, 24 de julio). *Gobierno digital: pilar de competitividad hacia el futuro*. https://www.comexperu.org.pe/articulo/gobierno-digital-pilar-de-competitividad-hacia-el-futuro

Consejo Nacional de Ciencia, Tecnología e Innovación Tecnológica. (2026). *CONCYTEC abrirá más de S/ 70 millones en fondos concursables para ciencia e innovación en 2026*. https://www.gob.pe/institucion/concytec/noticias/1333254-concytec-abrira-mas-de-s-70-millones-en-fondos-concursables-para-ciencia-e-innovacion-en-2026

Crichton, D. (2021, 1 de mayo). The most disastrous sales cycle in the world. *TechCrunch*. https://techcrunch.com/2021/05/01/the-most-disastrous-sales-cycle-in-the-world/

DigitalOcean. (2026a). *Droplet pricing*. https://www.digitalocean.com/pricing/droplets

DigitalOcean. (2026b). *Managed databases pricing*. https://www.digitalocean.com/pricing/managed-databases

Digital Marketplace. (s. f.). *Go Vocal (previously CitizenLab)* [G-Cloud 14]. https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/720131980361862

El Día. (2025, 20 de agosto). *Bacheame, la app que vincula a los vecinos con los municipios para poder reportar baches*. https://www.eldia.com/nota/2025-8-20-11-24-0-bacheame-la-app-que-vincula-a-los-vecinos-con-los-municipios-para-poder-reportar-baches-informacion-general

El Peruano. (2023). *Decreto Legislativo N.° 1534, que modifica la Ley N.° 29230*. https://busquedas.elperuano.pe/normaslegales/decreto-legislativo-que-modifica-la-ley-n-29230-ley-que-im-decreto-legislativo-no-1534-2049959-4/

El Peruano. (2024). *Perú fortalece la protección de datos: estos son los principales cambios del nuevo reglamento*. https://www.elperuano.pe/noticia/259141--peru-fortalece-la-proteccion-de-datos-estos-son-los-principales-cambios-del-nuevo-reglamento

El Peruano. (2026a). *Ya rige la UIT 2026 en S/ 5 500*. https://elperuano.pe/noticia/286277-ya-rige-la-uit-2026-en-s-5-500-revisa-como-impacta-en-tus-impuestos-y-obligaciones-tributarias

El Peruano. (2026b). *Decreto supremo que dispone medidas laborales para la participación ciudadana en las Elecciones Regionales y Municipales del 4 de octubre de 2026*. https://busquedas.elperuano.pe/dispositivo/NL/2556360-1

Entnerd. (2026, 14 de abril). *Demo Days GovTech Connect lanzan convocatoria para startups que busquen transformar gobiernos locales con inteligencia artificial*. https://www.entnerd.com/demo-days-govtech-connect-lanzan-convocatoria-para-startups-que-busquen-transformar-gobiernos-locales-con-inteligencia-artificial/

Exame. (2020, 11 de julio). *Este empreendedor quer montar o super app dos serviços públicos*. https://exame.com/pme/este-empreendedor-quer-montar-o-super-app-dos-servicos-publicos/

Flowcall. (2026). *WhatsApp Business API pricing (Oct 2026): Rates by country*. https://www.flowcall.co/blog/whatsapp-business-api-pricing

Gestión. (2023, 20 de diciembre). *Tecsup Ventures entra a ecosistema de startups: capital y rubros priorizados*. https://gestion.pe/economia/empresas/tecsup-startups-hochschild-tecsup-ventures-entra-a-ecosistema-de-startups-capital-y-rubros-priorizados-noticia/

Gestión. (2026). *Elecciones regionales y municipales 2026: ¿qué se juega Perú este domingo 4 de octubre?* https://gestion.pe/peru/elecciones-regionales-y-municipales-2026-que-se-juega-peru-este-domingo-4-de-octubre-noticia/

Go Vocal. (2026). *Plans*. https://www.govocal.com/plans

Gobierno de la Ciudad de Buenos Aires. (s. f.). *BA 147*. https://buenosaires.gob.ar/ba-147

Gobierno Regional Cajamarca. (2025). *Directiva N.° 006-2025-GR.CAJ-DRA-DA: Contrataciones menores*. https://www.regioncajamarca.gob.pe/media/portal/KJDIG/documento/82744/Directiva_GORECAJ_3.pdf?r=1761344053

gob.pe. (s. f.). *Consultar información sobre tu predio y tus contribuciones en la Municipalidad Distrital de Ate con la app Vecino Digital*. https://www.gob.pe/91382-consultar-informacion-sobre-tu-predio-y-tus-contribuciones-en-la-municipalidad-distrital-de-ate-con-la-app-vecino-digital

GovTech. (2019, 11 de octubre). *CivicPlus acquires 311 software company SeeClickFix*. Government Technology. https://www.govtech.com/biz/CivicPlus-Acquires-311-Software-Company-SeeClickFix.html

Indeed. (2026). *Sueldo de desarrollador/a junior en Perú*. https://pe.indeed.com/career/desarrollador-junior/salaries

Infante, M. (2018, 17 de septiembre). *Como o Colab, uma rede social focada na zeladoria urbana, cresceu e se tornou um negócio lucrativo*. Projeto Draft. https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/

Infobae. (2025, 19 de junio). *Así puedes reportar la falta de alumbrado público en tu zona desde tu celular*. https://www.infobae.com/peru/2025/06/19/asi-puedes-reportar-la-falta-de-alumbrado-publico-en-tu-zona-desde-tu-celular/

Infobae. (2026, 30 de septiembre). *Precio del dólar hoy en Perú: cotización de apertura del 30 de septiembre*. https://www.infobae.com/peru/2026/09/30/precio-del-dolar-hoy-en-peru-cotizacion-de-apertura-del-30-de-septiembre/

InfoContrataciones. (s. f.). *Contratos menores en la Ley 32069 y su reglamento*. https://www.infocontrataciones.com/articulosynoticias/contratos-menores-ley-32069-reglamento.html

La Tribuna. (2026, 23 de enero). *Asu Reclamos: app de gestión vecinal en Asunción*. https://www.latribuna.com.py/locales/287334-asu-reclamos-app-gestion-vecinal-asuncion-ever-escalante/

Laguyás, N., Madariaga, J., Restrepo, V., & Subizar, P. (2026). *Ser o no ser B2G: Guía para startups en el mercado del sector público de América Latina*. Banco Interamericano de Desarrollo. https://publications.iadb.org/publications/spanish/document/Ser-o-no-ser-B2G-guia-para-startups-en-el-mercado-del-sector-publico-de-america-latina.pdf

LP Derecho. (2026). *Reglamento de la Ley de Protección de Datos Personales (Decreto Supremo 016-2024-JUS) [actualizado 2026]*. https://lpderecho.pe/reglamento-ley-proteccion-datos-personales-decreto-supremo-016-2024-jus/

Median.co. (2024). *Mobile app monetization statistics 2024*. https://median.co/blog/mobile-app-monetization-statistics-2024-trends-earnings-insights

Meio & Mensagem. (2017, 18 de mayo). *Startup Colab.re, que fiscaliza serviços públicos, recebe R$ 4 milhões*. https://www.meioemensagem.com.br/proxxima/arquivo/noticias/startup-colab-re-que-fiscaliza-servicos-publicos-recebe-r-4-milhoes

Ministerio de Economía y Finanzas. (2025). *MEF establece en S/ 5500 el valor de la UIT para el año 2026*. https://www.gob.pe/institucion/mef/noticias/1314665-mef-establece-en-s-5500-el-valor-de-la-uit-para-el-ano-2026

Municipalidad Distrital de Ate. (2026). *Resumen ejecutivo: Primera Audiencia Pública de Rendición de Cuentas 2026*. https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf

mySociety. (2025). *Impact report and audited accounts 2025*. https://research.mysociety.org/html/impact-report-2025/

n8n GmbH. (2026). *Plans and pricing*. https://n8n.io/pricing/

NTCD Noticias. (2017). *Ciudad: 50 mil solicitudes de baches a través de la aplicación Bache 24 en ocho meses de operación*. https://ntcd.mx/nota-ciudad-50-mil-solicitudes-de-baches-a-traves-de-la-aplicacion-bache-24-en-ocho-meses-de-operacion201710441

Observatorio de Innovación Territorial. (2026, 29 de abril). *Estrategia B2G en América Latina*. https://www.innovacionterritorial.com/estrategia-b2g-america-latina/

OpenAI. (2026). *API pricing*. https://developers.openai.com/api/docs/pricing

OpenStreetMap Foundation. (2026). *Tile usage policy*. https://operations.osmfoundation.org/policies/tiles/

Organismo Supervisor de la Inversión en Energía y Minería. (s. f.). *Norma técnica DGE "Alumbrado de vías públicas en zonas de concesión de distribución"*. http://www.osinerg.gob.pe/newweb/uploads/Publico/8.Normatecnicaalumbrado.pdf

Organismo Supervisor de la Inversión en Infraestructura de Transporte de Uso Público. (2025). *Informe técnico previo de evaluación de software*. https://www.ositran.gob.pe/anterior/wp-content/uploads/2025/07/informe-tecnico-previo-evaluacion-software-cc.pdf

Osterwalder, A., & Pigneur, Y. (2010). *Business model generation: A handbook for visionaries, game changers, and challengers*. Wiley.

PPU Legal. (2024). *Ley N.° 32069, Ley General de Contrataciones Públicas*. https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/

Presidencia del Consejo de Ministros. (2006). *Decreto Supremo N.° 024-2006-PCM: Reglamento de la Ley N.° 28612*. https://www.senasa.gob.pe/senasa/descargasarchivos/2015/07/Reglamento-PCM.pdf

Presidencia del Consejo de Ministros. (2021). *Decreto Supremo N.° 029-2021-PCM: Reglamento del Decreto Legislativo N.° 1412, Ley de Gobierno Digital*. https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf

Presidencia del Consejo de Ministros, Secretaría de Gobierno Digital. (2018). *Lineamientos para el uso de servicios en la nube para entidades de la Administración Pública del Estado peruano*. https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF

Proactivo. (s. f.). *UTEC lanza programa para startups peruanas con inversión de hasta $25,000*. https://proactivo.com.pe/utec-lanza-programa-para-startups-peruanas-con-inversion-de-hasta-25000/

ProInnóvate. (2025). *Bases finales del Concurso StartUp Perú 13G – Emprendedores Innovadores*. https://startup.proinnovate.gob.pe/wp-content/uploads/2025/12/1.-Bases-FINALES-EIN-Startup-Peru%CC%81-13G.pdf

Ressler, S. (2021, 3 de mayo). *5 SaaS metrics that really matter for gov tech companies*. Government Technology. https://www.govtech.com/5-saas-metrics-that-really-matter-for-gov-tech-companies

Rubio Leguía Normand. (2025, 4 de diciembre). *Ley de Presupuesto del Sector Público para el Año Fiscal 2026 fija nuevos montos para determinar los procedimientos de selección bajo la Ley 32069*. https://www.rubio.pe/alerta/ley-de-presupuesto-del-sector-publico-para-el-ano-fiscal-2026-fija-nuevos-montos-para-determinar-los-procedimientos-de-seleccion-bajo-la-ley-32069-ley-general-de-contrataciones-publicas/

Rumbo Minero. (s. f.). *Mejorarán las TIC en 17 instituciones educativas de Huanta mediante Obras por Impuestos*. https://www.rumbominero.com/peru/noticias/tic-huanta-obras-por-impuestos/

SeeClickFix. (s. f.). *Mesquite, NV contract – SeeClickFix (updated)*. https://legistarweb-production.s3.amazonaws.com/uploads/attachment/pdf/51893/Mesquite__NV_Contract_-_SeeClickFix_Updated.pdf

SocietyWorks. (s. f.). *How to buy*. https://www.societyworks.org/how-to-buy/

Startupi. (2014, 31 de marzo). *Colab.re, rede voltada a melhorias nas cidades, ganha aporte de R$ 3,5 milhões*. https://startupi.com.br/colab-re-rede-voltada-melhorias-nas-cidades-ganha-aporte-de-r-35-milhoes/

Superintendencia del Mercado de Valores. (2026). *Tipo de cambio*. https://www.smv.gob.pe/simv/Frm_LisTipoCambio?data=534F69082561375690E675E25D8E2E2BC75A872F7F

TECSUP. (s. f.). *Centro de Innovación*. https://www.tecsup.edu.pe/centro-de-innovacion/

UTEC Ventures. (2026). *Demo Day Dinner: inscríbete como inversionista*. https://utecventures.substack.com/p/demo-day-dinner-inscribete-como-inversionista

Vercel. (2026). *Pricing*. https://vercel.com/pricing

Vida y Futuro. (2026, 6 de enero). *Impulsa el 2026 con tres concursos que financiarán 160 proyectos de innovación*. https://vidayfuturo.pe/impulsa-el-2026-con-tres-concursos-que-financiaran-160-proyectos-de-innovacion/
