# Casos comparables de apps de reporte ciudadano: cómo generan ingresos y cuánto cobran (para FixMyCity)

> Notas de investigación (subagente), 1 de octubre de 2026. Idioma: español. Cada cifra lleva fuente y año.
> Etiquetas usadas: **[VERIFICADO]** = leído en la fuente primaria o en la página completa; **[SNIPPET]** = cifra vista solo en el extracto del buscador o en una fuente secundaria (la página primaria no se pudo abrir: error 403 o PDF ilegible); **[NO VERIFICADO]** = sin fuente confiable; **[INFERENCIA]** = cálculo o interpretación propia.
>
> **Tipo de cambio usado (aproximado, para conversiones indicativas):**
> - USD → PEN: **S/ 3,433** por US$ (cierre BCRP del 30/09/2026, según [Infobae Perú, 2026-09-30](https://www.infobae.com/peru/2026/09/30/precio-del-dolar-hoy-en-peru-cotizacion-de-apertura-del-30-de-septiembre/)). [VERIFICADO en Infobae, que cita al BCRP]
> - GBP → PEN: **≈ S/ 4,50** por £ (rango 4,486–4,513 al 25/09/2026 según el extracto de búsqueda de [SBS – tipo de cambio promedio](https://www.sbs.gob.pe/app/pp/SISTIP_PORTAL/Paginas/Publicacion/TipoCambioPromedio.aspx) / [Investing](https://es.investing.com/currencies/brl-pen)). [SNIPPET: confirmar en la SBS antes de citarlo]
> - BRL → PEN: **≈ S/ 0,665** por R$ (extracto de búsqueda, septiembre de 2026, [Investing.com BRL/PEN](https://es.investing.com/currencies/brl-pen)). [SNIPPET]
> - Ojo: los precios antiguos (p. ej., Colab en 2018) se convierten al tipo de cambio de 2026 solo para dar un orden de magnitud. No se ajustan por inflación.

---

## 1. ¿Quién paga y cuánto, en cada producto?

### Takeaway
En todos los casos comerciales que encontré, **el ciudadano usa la app gratis y paga el gobierno local** con una suscripción anual (SaaS). Los montos públicos verificables son: SeeClickFix (EE. UU.) entre **≈US$30 000 y 57 000 al año** en ciudades medianas; FixMyStreet Pro (Reino Unido) entre **£15 000 y 56 000 al año** según la lista oficial, desde £5 000 para distritos pequeños; Go Vocal entre **£12 500 y 36 500 al año**; y Colab (Brasil) entre **R$38 000 y 500 000 al año** (2018). La cifra antigua de "US$1 200–20 000 al año" para SeeClickFix **no tiene respaldo**: los contratos públicos que encontré son bastante más altos.

### Cited Findings

#### SeeClickFix (hoy "SeeClickFix 311 CRM" de CivicPlus, EE. UU.)
- **Quién paga:** la municipalidad, mediante un contrato de licencia y mantenimiento con CivicPlus, LLC. El ciudadano reporta gratis con foto, ubicación y descripción, y puede seguir el estado de su reporte — [City of Bend, Council Issue Summary, 3 de mayo de 2023](https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117) [VERIFICADO: PDF leído completo]
- **Bend, Oregón (2023):** contrato de 2 años por **un máximo de US$112 750**. El **año 1 cuesta US$55 000** e "incluye todos los costos de implementación, incluida una integración con Infor Public Sector, y las tarifas anuales". El **año 2 cuesta US$57 750** y desde ahí corre el costo recurrente con **un escalamiento anual del 5 %**. CivicPlus ganó una licitación (RFP) a la que se presentaron 4 proveedores — [City of Bend, 2023](https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117) [VERIFICADO]
  - En soles: año 1 ≈ **S/ 188 800**; año 2 ≈ **S/ 198 300** [INFERENCIA: conversión a 3,433]
- **Federal Way, Washington (2025):** renovación por **5 años con un tope de US$283 000** y **un inflactor anual del 2 %**. Usan el sistema desde 2020 y llevan **34 827 solicitudes, 32 129 cerradas**. La licencia pasó de "120 usuarios internos" a **usuarios internos ilimitados**. El comité lo aprobó 3-0 el 24 de septiembre de 2025 — [CitizenPortal.ai, 2025, "Committee forwards five-year SeeClickFix/CivicPlus renewal…"](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000) [VERIFICADO en la fuente secundaria, que resume la sesión del comité]
  - Promedio ≈ US$56 600 al año ≈ **S/ 194 300 al año** [INFERENCIA]
- **Elk Grove, California (2023):** contrato de **7 años con CivicPlus** para licencia y mantenimiento de SeeClickFix, por un **tope de US$207 958,67** (sesión del 27/09/2023) — [City of Elk Grove, Staff Report, ítem 7.13, 2023](https://elkgrove.gov/sites/default/files/city-files/City%20Government/City%20Clerk/City%20Council%202023/Attachments/9-27-23-7-13.pdf) [SNIPPET: el PDF devolvió 403]
  - Promedio ≈ US$29 700 al año ≈ **S/ 102 000 al año** [INFERENCIA]
- **El precio depende del número de usuarios internos o licencias de staff, no solo de la población:** la renovación de Federal Way cambió una licencia de 120 usuarios internos por una de usuarios ilimitados — [CitizenPortal.ai, 2025](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000)
- **Sobre la cifra "US$1 200–20 000 al año":** no encontré ningún documento que la respalde. Los tres contratos públicos revisados (2023–2025) dan entre ≈US$30 000 y ≈US$57 000 al año. [NO VERIFICADO: debe eliminarse del informe o marcarse como sin fuente]

#### FixMyStreet / FixMyStreet Pro (mySociety y SocietyWorks, Reino Unido)
- **Dos modelos:** (a) **FixMyStreet.com**, gratis para el ciudadano y de código abierto, operado por la ONG mySociety; (b) **FixMyStreet Pro**, que **SocietyWorks Ltd** (filial comercial de mySociety) vende a los councils como servicio en la nube gestionado — [SocietyWorks, "FixMyStreet Pro"](https://www.societyworks.org/services/fixmystreet-pro/) [VERIFICADO]
- **Precios publicados por SocietyWorks** (página "How to buy", consultada en 2026) — [SocietyWorks, "How to buy"](https://www.societyworks.org/how-to-buy/) [VERIFICADO]:
  | Plan | £/año | ≈ S/ al año [INFERENCIA, 4,50] | Incluye |
  |---|---|---|---|
  | Essential | 15 000 | 67 500 | Dominio y marca del council, enrutamiento de reportes, detección de duplicados, capacitación en línea; sin integraciones |
  | Advanced | 30 000 | 135 000 | + 1 integración con un sistema a elección (también Street Manager / GOV.UK Notify) |
  | Premium | 46 000 | 207 000 | + hasta 2 integraciones y hasta 10 capas de activos en el mapa; integración con contratistas |
  | Premium Plus | 56 000 | 252 000 | Hasta 3 sistemas, 20 capas de activos, triaje para parish/town councils, FixMyStreet Forms |
  | District councils (Essential adaptado) | 5 000–7 000 + **18 750 por integración** | 22 500–31 500 | Plan adaptado para autoridades pequeñas |
  | Housing associations | 23 750–30 000 | 106 900–135 000 | — |
  | Unitary/County councils | 15 000–36 000 | 67 500–162 000 | — |
  | Town & Parish councils | **£20 al mes** (suscripción a FixMyStreet.com) | ≈ S/ 90 al mes | Nivel de entrada |
  | Servicios extra: "Rapid Review" / "Deep Dive" | 6 750 / 13 500 al año | 30 400 / 60 800 | Consultoría de preparación del negocio |
  - La página no menciona tarifas de instalación (setup). El precio incluye incorporación, desarrollo, capacitación, hosting y mantenimiento — [SocietyWorks, "How to buy"](https://www.societyworks.org/how-to-buy/) [VERIFICADO]
- **G-Cloud (Digital Marketplace del gobierno británico):** FixMyStreet Pro se lista entre **£15 000 y £68 000 por instancia al año** — [Digital Marketplace, "FixMyStreet Pro"](https://www.digitalmarketplace.service.gov.uk/g-cloud/services/834603962570734) [SNIPPET]. Las compras se hacen mediante el marco G-Cloud — [SocietyWorks, "Buying via GCloud"](https://www.societyworks.org/how-to-buy/buying-via-gcloud/)
- **Argumento de ahorro que usa SocietyWorks:** un testimonio estima que gestionar un reporte por correo cuesta **£7,12**, frente a **9 peniques** con FixMyStreet Pro — [SocietyWorks, "FixMyStreet Pro"](https://www.societyworks.org/services/fixmystreet-pro/) [VERIFICADO: es una cita de un cliente, no un estudio independiente]

#### Go Vocal (antes CitizenLab, Bélgica): participación ciudadana, no reportes 311
- **Quién paga:** el gobierno local, con una licencia anual. Los tiers se segmentan por **población**: "S-M cities (<100K)" con planes Essential y Standard; "L-XL cities (>100K)" con Standard, Premium, Department y Enterprise. En su web **no publica precios**: hay que pedir una cotización — [Go Vocal, "Plans", 2026](https://www.govocal.com/plans) [VERIFICADO]
- **Precio público en G-Cloud 14:** **£12 500 a £36 500 por licencia al año** (≈ **S/ 56 000–164 000 al año** [INFERENCIA]). Ofrece un entorno de prueba gratuito y no tiene descuento educativo — [Digital Marketplace, G-Cloud 14, "Go Vocal (Previously CitizenLab)"](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/720131980361862) [VERIFICADO]
- **Argumento de valor de Go Vocal:** la participación presencial tradicional puede costar "hasta US$200 por residente involucrado" — [Go Vocal blog, 15/02/2023, "How much does a community engagement platform cost?"](https://www.govocal.com/blog/how-much-does-a-citizen-platform-cost) [VERIFICADO; es una afirmación del propio vendedor]
- Tiene una versión de código abierto (citizenlab-oss) — [GitHub, CitizenLabDotCo/citizenlab-oss](https://github.com/CitizenLabDotCo/citizenlab-oss)

#### Colab (colab.re / colab.com.br, Brasil): el comparable latinoamericano más cercano
- **Quién paga:** las **prefeituras**. El ciudadano no paga. El servicio empezó gratis para ganar adopción y luego pasó a contratos pagados con gobiernos locales — [Projeto Draft, 17/09/2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) [VERIFICADO]
- **Precio (2018):** **de R$38 000 a R$500 000 al año**, calculado según la **población de la ciudad y los módulos contratados**. Equivale a **R$0,40–1,50 por habitante al año**, con economías de escala para ciudades grandes — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) [VERIFICADO]
  - En soles: ≈ **S/ 25 300–332 500 al año**, o **≈ S/ 0,27–1,00 por habitante al año** [INFERENCIA: tipo de cambio de 2026 sobre precios de 2018]
- **Clientes (2018):** solo **unas 9–10 prefeituras con contrato pagado** (Teresina, Recife, Ipojuca, Niterói, Mesquita, Maceió, Aracaju, Cruz Alta, Santo André, Juiz de Fora) y **cerca de 100 municipios más en un nivel gratuito con funciones limitadas** (freemium) — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) [VERIFICADO]
- **Ingresos:** **R$1 millón en 2017**, con una proyección de R$2,5 millones para 2018 — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) [VERIFICADO; la proyección no está confirmada]
- **Contrato Santo André (2018):** se informó un monto de **R$390 000** para implementar Colab en la zeladoria — [Reporter Diário, 2018, "Santo André assina contrato para digitalizar zeladoria"](https://www.reporterdiario.com.br/noticia/2544056/santo-andre-assina-contrato-para-digitalizar-zeladoria/) [SNIPPET: la página dio 403; la nota oficial de la prefeitura del 02/08/2018 confirma la adopción y el plazo de 90 días, pero no el monto: [Prefeitura de Santo André, 2018](https://web.santoandre.sp.gov.br/portal/noticias/0/3/12211/moradores-de-santo-andre-terao-a-disposicao-aplicativo-para-solicitar-servicos-de-zeladoria)]
- **Modalidad de compra:** según el extracto de búsqueda, Colab contrata con el sector público por **inexigibilidad de licitación**, argumentando que no hay servicios comparables en el mercado [SNIPPET: no se pudo identificar la página exacta; tratar como no verificado]
- Otra cifra que circula, "contratos de R$3 000 a R$40 000 al mes según el tamaño de la ciudad", aparece solo en un resumen de búsqueda sin fuente clara [NO VERIFICADO]

#### Benchmarks de 311/CRM y de "escucha ciudadana" (breve)
- **Zencity (Israel/EE. UU.: análisis de opinión ciudadana y encuestas):**
  - North Port, Florida (2025): "Zencity 360 Essentials" con precio de lista de **US$38 000 al año** y **un descuento del 32 %**, de modo que se facturan **US$26 000 al año** (≈ S/ 89 300) — [City of North Port, SS 25-33, 2025](https://content.govdelivery.com/attachments/FLNORTHPORT/2025/03/18/file_attachments/3199984/SS25-33%20ZENCITY%20Technologies%20US%20Inc%20Notice%20of%20Intent%20Complete%20Packet.pdf) [SNIPPET]
  - San Diego: "precio bruto de lista" de **US$1 200 000** frente a **US$496 000 en tarifas totales**, facturadas a **US$248 000 al año** en un contrato de 2 años — [City of San Diego, Zencity Order Form](https://www.sandiego.gov/sites/default/files/zencity-cosd-community-agreement.pdf) [SNIPPET; año no confirmado]
  - Elk Grove (2019): licencia inicial de 12 meses por **US$30 000**, ampliada después hasta un tope de US$105 000 — [City of Elk Grove, Staff Report 7.9, 24/08/2022](https://elkgrove.gov/sites/default/files/city-files/cityclerk/citycouncil/2022/Attachments/08-24-22_7.9.pdf) [SNIPPET]
  - Minneapolis: un contrato de US$500 000 por 3 años para la policía (desde 2023) generó críticas públicas y pedidos de cancelarlo en 2025 — [Minnesota Reformer, 23/10/2025](https://minnesotareformer.com/2025/10/23/minneapolis-should-end-contract-with-zencity/) [SNIPPET]
- **Accela, Granicus, Citibeats:** no busqué contratos específicos por límite de tiempo (ver Gaps).

### Inferences
- [INFERENCIA] El "precio de mercado" internacional de una plataforma de reportes urbanos para una ciudad mediana está entre **US$15 000 y US$60 000 al año** (≈ S/ 50 000–200 000). Colab, con R$0,40–1,50 por habitante, es el único caso latinoamericano con precio público y es mucho más barato en términos absolutos.
- [INFERENCIA] Aplicando la tarifa per cápita de Colab a un distrito de unos 600 000 habitantes (cifra de población de Ate no verificada en esta investigación), saldría **R$240 000–900 000 al año** (≈ S/ 160 000–600 000). Eso es poco realista para un primer contrato de una startup peruana. Lo razonable es empezar debajo del umbral de contratación menor (ver sección 2).

### Gaps
- No obtuve el texto completo del PDF de Elk Grove (403) ni la lista de G-Cloud de FixMyStreet Pro (solo el snippet £15 000–68 000).
- No encontré una lista de precios pública de SeeClickFix. CivicPlus cotiza caso por caso.
- No investigué precios de Accela ni de Granicus 311.

---

## 2. ¿El precio depende de la población, de los usuarios o es una tarifa fija? ¿Hay costo de implementación?

### Takeaway
Conviven tres lógicas: **por población** (Colab, con R$ por habitante; Go Vocal, con tiers por debajo y por encima de 100 000 habitantes), **por número de usuarios internos o licencias de staff** (SeeClickFix, Zencity) y **tarifa plana por plan de funciones o integraciones** (FixMyStreet Pro, que cobra £18 750 por cada integración adicional en distritos). La implementación se cobra aparte o se mete en el año 1 (Bend), y los contratos suelen llevar **escalamiento anual** (2–5 %).

### Cited Findings
- **Por población:** Colab cobra R$0,40–1,50 por habitante al año, según el tamaño de la ciudad y los módulos contratados — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/)
- **Tiers por población:** Go Vocal separa ciudades de menos y de más de 100 000 habitantes — [Go Vocal, Plans](https://www.govocal.com/plans)
- **Por usuarios internos:** la licencia de SeeClickFix en Federal Way pasó de 120 usuarios internos a ilimitados — [CitizenPortal.ai, 2025](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000)
- **Por funciones e integraciones:** FixMyStreet Pro va de £15 000 a £56 000 según el número de integraciones y de capas de activos; en el plan para distritos, cada integración cuesta £18 750 — [SocietyWorks, How to buy](https://www.societyworks.org/how-to-buy/)
- **Implementación:** en Bend, el año 1 (US$55 000) incluye la implementación y la integración con el ERP Infor; el año 2 (US$57 750) es costo recurrente con un escalamiento anual del 5 % — [City of Bend, 2023](https://bend.granicus.com/MetaViewer.php?view_id=9&clip_id=750&meta_id=67117)
- **Escalamiento anual:** 2 % en Federal Way (2025) — [CitizenPortal.ai, 2025](https://citizenportal.ai/articles/5975753/Washington/King-County/Federal-Way/Committee-forwards-fiveyear-SeeClickFixCivicPlus-renewal-to-consent-agenda-city-will-pay-up-to-283000)
- **Descuentos sobre el precio de lista:** Zencity facturó a North Port un 32 % por debajo de lista — [City of North Port, 2025](https://content.govdelivery.com/attachments/FLNORTHPORT/2025/03/18/file_attachments/3199984/SS25-33%20ZENCITY%20Technologies%20US%20Inc%20Notice%20of%20Intent%20Complete%20Packet.pdf) [SNIPPET]
- **Contexto peruano de compras públicas:** con la Ley 32069, las contrataciones de hasta **8 UIT** son "contratos menores" y **no requieren procedimiento de selección**, pero deben registrarse en SEACE/Pladicop. Con la **UIT 2026 = S/ 5 500**, el tope es **S/ 44 000** (≈ US$12 800) — [LicitaLAB, 2026, "Contrataciones menores a 8 UIT en 2026: guía bajo Ley 32069"](https://www.licitalab.pe/blog/contrataciones-menores-8-uit-2026-ley-32069) [SNIPPET de un blog especializado; confirmar el valor de la UIT con el D.S. del MEF y el texto de la ley en [LP Derecho, Ley 32069 actualizada](https://lpderecho.pe/ley-general-de-contrataciones-publicas-actualizada/)]

### Inferences
- [INFERENCIA] Para una startup peruana, el umbral de **8 UIT (S/ 44 000)** funciona como un **techo de precio natural para el primer contrato**: permite vender a una municipalidad sin licitación. Un plan piloto anual de S/ 20 000–40 000 quedaría debajo del umbral y sería comparable al plan "District Essential" de FixMyStreet Pro (£5 000–7 000 ≈ S/ 22 500–31 500).
- [INFERENCIA] Un modelo combinado (tarifa base por población + un adicional por integración, p. ej., con el sistema de trámite documentario o el SIAF municipal) copia la lógica de FixMyStreet Pro y Colab y es fácil de justificar en un expediente de contratación.

### Gaps
- Falta confirmar la UIT 2026 en fuente oficial (MEF / El Peruano).
- No encontré cuánto pagan las municipalidades peruanas por software de atención ciudadana (habría que buscar en SEACE o en el Portal de Transparencia de Ate).

---

## 3. ¿Qué pasó comercialmente (adquisiciones, fracasos, pivotes) y por qué?

### Takeaway
El patrón dominante es la **consolidación**: las apps de reporte ciudadano terminan absorbidas por suites de govtech más grandes (SeeClickFix → CivicPlus), se financian con una filial comercial que sostiene a una ONG (FixMyStreet → SocietyWorks) o **pivotan de "red social ciudadana" a "software de gestión para gobiernos"** (Colab). El reporte ciudadano solo casi nunca sostiene el negocio: lo que se vende es el **back-office municipal** (flujos de trabajo, integraciones, analítica).

### Cited Findings
- **SeeClickFix:** fundada en New Haven, Connecticut. **CivicPlus la adquirió en octubre de 2019** (términos no revelados), nueve meses después de lanzar su propio 311 (CP Connect). Fue la cuarta adquisición de CivicPlus en tres años. Su razón: SeeClickFix aportaba la "experiencia del ciudadano" y CP Connect el lado administrativo — [GovTech, 11/10/2019, "CivicPlus Acquires 311 Software Company SeeClickFix"](https://www.govtech.com/biz/CivicPlus-Acquires-311-Software-Company-SeeClickFix.html) [VERIFICADO]
- **FixMyStreet (mySociety):** la ONG financia parte de su misión con la venta comercial vía SocietyWorks. En 2024/25, **31 autoridades** usaban FixMyStreet Pro como software principal y se reportaron **1 020 731** incidencias vecinales; el código abierto se usa en Australia, Croacia, Noruega y Zúrich — [mySociety, Impact report 2025](https://research.mysociety.org/html/impact-report-2025/) [VERIFICADO]
  - Los ingresos por "otras actividades comerciales" subieron 15 %, a **£1,503 millones** (2023/24: £1,302 m), impulsados por SocietyWorks. SocietyWorks Ltd tuvo una **utilidad neta de £0,299 m** en 2024/25 (2023/24: £0,159 m) — [mySociety, Impact report and audited accounts 2025](https://research.mysociety.org/html/impact-report-2025/) [SNIPPET: el fetch no mostró la sección financiera; verificar en el informe completo o en la [Charity Commission](https://register-of-charities.charitycommission.gov.uk/)]
- **Colab (Brasil):**
  - **2014:** aporte de **R$3,5 millones** de A5 Internet Investments (Paulo Humberg). Tenía ~50 000 ciudadanos registrados y mapeaba veredas en las 12 sedes del Mundial 2014 — [Startupi, 31/03/2014](https://startupi.com.br/colab-re-rede-voltada-melhorias-nas-cidades-ganha-aporte-de-r-35-milhoes/) [VERIFICADO]
  - **2017:** aporte de **R$4 millones** de **Omidyar Network** (fundador de eBay) y **MDIF**. Presente en 130 prefeituras con 150 000 usuarios. También vende "Orçamento Colaborativo Digital" (presupuesto participativo) — [Meio & Mensagem, 18/05/2017](https://www.meioemensagem.com.br/proxxima/arquivo/noticias/startup-colab-re-que-fiscaliza-servicos-publicos-recebe-r-4-milhoes) [VERIFICADO]
  - **Pivote de 2017:** dejó de posicionarse como "tecnología ciudadana" para presentarse como "innovación de gobierno", redirigió recursos a ventas y redujo costos — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/) [VERIFICADO]
  - **2020:** R$3 millones de Omidyar Network, MDIF, EDP Ventures y KPTL. Quiere ser un "super app" de servicios públicos y un hub entre govtechs y prefeituras. Su función "Brasil Sem Corona" llegó a más de 1 500 municipios — [Exame, 11/07/2020](https://exame.com/pme/este-empreendedor-quer-montar-o-super-app-dos-servicos-publicos/) [VERIFICADO]
  - Nota: los 130 "clientes/prefeituras" de 2017 incluían muchos en el nivel gratuito. En 2018 solo ~10 pagaban — [Projeto Draft, 2018](https://www.projetodraft.com/como-o-colab-uma-rede-social-focada-na-zeladoria-urbana-cresceu-e-se-tornou-um-negocio-lucrativo/)
- **Go Vocal:** cambió de marca (CitizenLab → Go Vocal), segmenta por población y vende por G-Cloud en el Reino Unido — [Digital Marketplace](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud/services/720131980361862); [Go Vocal Plans](https://www.govocal.com/plans)
- **Zencity:** muestra el riesgo reputacional del govtech. En Minneapolis (2025), concejales y activistas pidieron terminar el contrato con la policía — [Minnesota Reformer, 2025](https://minnesotareformer.com/2025/10/23/minneapolis-should-end-contract-with-zencity/) [SNIPPET]

### Inferences
- [INFERENCIA] Colab muestra que **la base de usuarios ciudadanos no se monetiza por sí sola**. El negocio despegó cuando empezó a vender a gobiernos como "innovación de gestión" y sumó módulos (presupuesto participativo, ouvidoria). Para FixMyCity, el pitch debería centrarse en el dashboard municipal y la IA de priorización, no en la app ciudadana.
- [INFERENCIA] Las salidas típicas son la adquisición por una suite (CivicPlus) o la sostenibilidad con un modelo híbrido ONG + empresa (mySociety). Ambas requieren varios años de contratos recurrentes.

### Gaps
- No encontré la valoración ni el precio de compra de SeeClickFix, ni datos financieros recientes de Colab (2021–2026).

---

## 4. ¿Son gratis para el ciudadano? ¿Cómo se sostienen? Casos latinoamericanos y peruanos (¿desarrollo propio o comprado?)

### Takeaway
**Todas las apps revisadas son gratis para el ciudadano.** Se sostienen de tres maneras: (1) **el gobierno paga una suscripción a un proveedor** (SeeClickFix, FixMyStreet Pro, Colab, Go Vocal); (2) **el gobierno desarrolla la app con su propio equipo y presupuesto** (BA 147 en Buenos Aires, Bache 24 en CDMX, Vecino Digital de Ate, apps de Miraflores y de la Municipalidad de Lima); o (3) **iniciativas independientes sin modelo de ingresos** (Asu Reclamos en Paraguay, Bacheame en Argentina, Reporte Vial en Chile), que suelen tener poca escala. En Perú predominan los desarrollos propios municipales, centrados en **seguridad ciudadana y tributos**. No encontré una app peruana de reportes de infraestructura urbana vendida como SaaS a municipalidades.

### Cited Findings

#### América Latina
- **Asu Reclamos (Asunción, Paraguay, enero de 2026):** iniciativa **independiente**, no municipal, creada por el desarrollador Éver Escalante, vecino de Asunción. Es gratuita en Play Store y sirve para baches, basura, iluminación y espacios públicos. No tiene modelo de ingresos ni financiamiento declarado. Busca **presionar** a la municipalidad, no asociarse con ella — [La Tribuna (Paraguay), 23/01/2026](https://www.latribuna.com.py/locales/287334-asu-reclamos-app-gestion-vecinal-asuncion-ever-escalante/) [VERIFICADO]; ver también [El Nacional (PY), 2026](https://elnacional.com.py/nacionales/lanzan-asu-reclamos-plataforma-ciudadana-canalizar-reclamos-asuncion-n99621). La Municipalidad de Asunción tiene su propio sistema web de "Reclamos Online" — [Municipalidad de Asunción](https://appserver.asuncion.gov.py/reclamosmca/faces/index.xhtml)
- **BA 147 (Buenos Aires):** la desarrolló el **Gobierno de la Ciudad**, que la compara con las apps de Nueva York, Barcelona y Hong Kong. Se lanzó en 2013 y luego se renovó para que los vecinos vean y "apoyen" los reclamos de otros (a más apoyos, más prioridad). Funciona por app, por web (gestioncolaborativa.buenosaires.gob.ar) y por la línea telefónica 147 — [Infobae, 17/12/2013](https://www.infobae.com/2013/12/17/1531531-la-app-la-ciudad-hacer-reclamos-el-smartphone/); [GCBA, BA 147](https://buenosaires.gob.ar/ba-147) [VERIFICADO vía extractos de las fuentes oficiales]
- **Bache 24 (Ciudad de México, 2016):** programa del **Gobierno de la CDMX** (gestión Mancera), operado por la Agencia de Gestión Urbana. Promete reparar en 24 horas los baches de la red vial primaria con 29 brigadas. En ocho meses atendió **50 380 solicitudes** y tuvo **52 793 descargas** — [NTCD Noticias, 2017](https://ntcd.mx/nota-ciudad-50-mil-solicitudes-de-baches-a-traves-de-la-aplicacion-bache-24-en-ocho-meses-de-operacion201710441); [Autocosmos, 02/08/2016](https://noticias.autocosmos.com.mx/2016/08/02/bache24-la-app-para-reportar-los-baches-de-la-cdmx) [SNIPPET]. Es un desarrollo público y está fuera del rango 2019–2026.
- **Bacheame (Argentina, 2025):** app independiente lanzada en febrero de 2025 para CABA y el Gran Buenos Aires. Al 20/08/2025 tenía "poco más de 120 reportes" y unos 15 baches reparados. No publica modelo de ingresos — [El Día (La Plata), 20/08/2025](https://www.eldia.com/nota/2025-8-20-11-24-0-bacheame-la-app-que-vincula-a-los-vecinos-con-los-municipios-para-poder-reportar-baches-informacion-general) [VERIFICADO]
- **Chile:** "Reporte Vial" (Chillán, 2026) es una plataforma gratuita e independiente, sin publicidad, creada por un egresado de la Universidad del Bío-Bío — [San Carlos Online, 09/2026](https://www.sancarlosonline.cl/2026/09/vecino-de-nuble-crea-plataforma.html) [SNIPPET]. "VECI STGO" es la app de reportes de la Municipalidad de Santiago — [Google Play, VECI STGO](https://play.google.com/store/apps/details?id=cl.munistgo.vecistgoia&hl=en_US) [SNIPPET]
- **Colombia:** "App Cali" es la app oficial de la Alcaldía de Santiago de Cali, con PQRS y reportes — [Google Play, App Cali](https://play.google.com/store/apps/details?id=com.cali.app&hl=en_US) [SNIPPET; no se determinó si es desarrollo propio o tercerizado]
- **Proyectos GitHub para "regalar a municipios"** (Argentina): por ejemplo, "reporte-vecino" y "reporte-ciudadano" (Gualeguaychú) — [GitHub, reporte-vecino](https://github.com/MatiasEzequielPereyra/reporte-vecino); [GitHub, reporte-ciudadano](https://github.com/Team-W0rk/reporte-ciudadano). Señal de la competencia gratuita u open source que puede encontrar FixMyCity.

#### Perú
- **Ate, "Vecino Digital":** app **desarrollada por la Gerencia de Tecnologías de la Información de la Municipalidad de Ate (desarrollo propio)**. Sirve para consultar predios, estados de cuenta, comprobantes, pagos digitales y el boletín virtual; **no** encontré una función de reporte de incidencias de infraestructura — [gob.pe, "Consultar información sobre tu predio… con la app Vecino Digital"](https://www.gob.pe/91382-consultar-informacion-sobre-tu-predio-y-tus-contribuciones-en-la-municipalidad-distrital-de-ate-con-la-app-vecino-digital); [MDA, Vecino Digital](https://www.muniate.gob.pe/vecino-digital/) [VERIFICADO vía extracto de gob.pe]
- **Municipalidad Metropolitana de Lima:** sus apps se concentran en seguridad y tránsito. "Lima Segura" (botón de pánico) ganó el Premio Nacional Democracia Digital 2024; "Lima Digital" sirve para denunciar delitos; "Lima Reporta" la usan **inspectores** (no vecinos) para registrar infracciones de tránsito en video, con convenios con 18 distritos, entre ellos Miraflores y San Isidro — [Panamericana, 2024](https://panamericana.pe/locales/430467-municipalidad-lima-gana-premio-nacional-democracia-digital-2024-plataforma-tecnologica-lima-segura); [Gestión, "Lima Digital"](https://gestion.pe/peru/lima-digital-habilitan-app-para-reportar-delitos-y-profugos-de-la-justicia-noticia/); [El Comercio, "Lima Reporta"](https://elcomercio.pe/lima/sucesos/lima-reporta-como-funciona-esta-app-de-imposicion-de-multas-a-cargo-de-inspectores-y-en-que-distritos-se-aplica-noticia/) [SNIPPET]
- **Miraflores:** "SOS Alerta Miraflores" es gratuita y está conectada con la PNP (emergencias, ruidos, vehículos mal estacionados, etc.). Hay también una app "Miraflores" desarrollada por la municipalidad con mapas para reportar limpieza pública, transporte, espacios públicos e infraestructura — [Municipalidad de Miraflores](https://www.miraflores.gob.pe/miraflores-presenta-aplicativo-para-reportar-emergencias-y-actos-delictivos-en-tiempo-real-desde-celulares/); [LATINNO, "Miraflores App"](https://latinno.wzb.eu/es/case/17016/) [SNIPPET]
- **"VIPA" (Lima Metropolitana):** no encontré ninguna fuente sobre una app llamada VIPA [NO VERIFICADO]
- **Ecosistema govtech peruano:** **GovLink**, startup peruana con un marketplace de soluciones govtech y un "sandbox" que propone pilotos a pequeña escala antes de la compra pública — [Andina](https://andina.pe/Agencia/noticia-startup-peruana-busca-transformar-compra-publica-soluciones-tecnologicas-863820.aspx); [Gestión](https://gestion.pe/tecnologia/govlink-la-startup-peruana-que-transforma-la-conexion-entre-el-gobierno-y-el-sector-tecnologico-noticia/). **Govtech Perú** es un centro sin fines de lucro que vincula startups con el sector público — [LinkedIn, Govtech Perú](https://pe.linkedin.com/company/govtechperu); también existe Axial GovTech — [Axial](https://estudiosaxial.com/en/) [SNIPPET]

### Inferences
- [INFERENCIA] En Perú, el "competidor" real de FixMyCity no es otra startup sino **el desarrollo propio municipal** (Vecino Digital, apps de Miraflores y de Lima) y el **canal informal** (WhatsApp, Facebook, mesa de partes). La propuesta de valor debe explicar por qué comprar sale mejor que desarrollar: costo total, IA de clasificación y tiempo de puesta en marcha.
- [INFERENCIA] Ate ya tiene una app para el vecino (Vecino Digital) enfocada en tributos. Una vía de entrada sería **integrarse o complementarla** con el módulo de reportes y el dashboard, en lugar de competir con una app separada. Habría que validarlo en una entrevista con la Gerencia de TI de Ate.
- [INFERENCIA] Las iniciativas independientes sin cliente pagador (Asu Reclamos, Bacheame, Reporte Vial) tienen poca tracción (p. ej., Bacheame con ~120 reportes en 6 meses). Es la advertencia para FixMyCity: sin la municipalidad como cliente y como respondedor, el ciudadano no ve resultados y abandona la app.
- [INFERENCIA] El freemium municipal de Colab (unos 100 municipios gratis y unos 10 pagando en 2018) es replicable: el piloto gratis en Ate genera un caso de éxito, y luego se pasa a un plan pagado debajo de 8 UIT.

### Gaps
- No pude confirmar si Ate tiene hoy algún canal digital específico para reportes de infraestructura (aparte de la app tributaria).
- No encontré contratos en SEACE de municipalidades peruanas por apps de reporte ciudadano, ni el costo del desarrollo propio de Vecino Digital. Sería útil revisar el Portal de Transparencia de Ate o pedirlo vía la Ley 27806.
- No se verificó "Denuncia Municipal" ni "SoyVecino" (Chile). No hubo resultados con esos nombres.
- Falta información sobre Accela, Granicus y Citibeats.

---

## Resumen tabular (para el informe)

| Producto | País | Quién paga | Modelo | Precio (año, fuente) | ≈ Soles al año [INFERENCIA] | Propiedad / financiamiento |
|---|---|---|---|---|---|---|
| SeeClickFix (CivicPlus) | EE. UU. | Municipalidad | SaaS anual + implementación; escalamiento 2–5 % | Bend: US$55 000 (año 1, con implementación) / 57 750 (año 2) (2023); Federal Way: ≤US$283 000 por 5 años (2025); Elk Grove: ≤US$207 959 por 7 años (2023, snippet) | ≈ 102 000–198 000 | Adquirida por CivicPlus (2019) |
| FixMyStreet Pro (SocietyWorks) | Reino Unido | Council | SaaS por plan e integraciones | £15 000–56 000; distritos £5 000–7 000 + £18 750 por integración; parish £20 al mes (precios publicados, consulta 2026) | ≈ 22 500–252 000 | Filial comercial de la ONG mySociety |
| FixMyStreet.com | Reino Unido | Nadie / donantes + filial | Gratis, open source | £0 | 0 | mySociety (charity) |
| Go Vocal (CitizenLab) | Bélgica | Gobierno local | Licencia anual con tiers por población | £12 500–36 500 por licencia al año (G-Cloud 14) | ≈ 56 000–164 000 | Privada |
| Colab | Brasil | Prefeitura | SaaS por población y módulos; freemium municipal | R$38 000–500 000 al año, R$0,40–1,50 por habitante (2018) | ≈ 25 000–333 000 | Venture: A5 (2014), Omidyar + MDIF (2017), + EDP Ventures y KPTL (2020) |
| Zencity (benchmark) | EE. UU./Israel | Municipalidad | Suscripción anual | North Port: US$26 000 facturado (lista 38 000) (2025, snippet) | ≈ 89 000 | Privada |
| BA 147 | Argentina | Gobierno de la Ciudad | Desarrollo propio | n/d | n/d | Pública |
| Bache 24 | México | Gobierno CDMX | Desarrollo propio | n/d | n/d | Pública |
| Asu Reclamos | Paraguay | Nadie (voluntario) | Gratis, sin ingresos | n/d | 0 | Desarrollador independiente (2026) |
| Vecino Digital (Ate) | Perú | Municipalidad de Ate | Desarrollo propio (Gerencia de TI) | n/d | n/d | Pública |
| Umbral peruano "contrato menor" | Perú | — | Sin licitación ≤ 8 UIT | S/ 44 000 (UIT 2026 = S/ 5 500, snippet) | 44 000 | Ley 32069 |
