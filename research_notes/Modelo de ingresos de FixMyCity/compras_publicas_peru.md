# Compras públicas y fuentes de financiamiento: cómo una municipalidad distrital de Lima (Ate) puede contratar un SaaS como FixMyCity

> Notas de investigación. Fecha de corte: 1 de octubre de 2026. Autor: agente de investigación (Claude) para el equipo de pre-tesis.
> Convención: **[Inferencia]** = razonamiento propio, no afirmado por la fuente. **[No verificado]** = no se pudo confirmar en fuente primaria durante esta sesión.
> Limitación de acceso: gob.pe (MEF, Perú Compras, PCM) y lpderecho.pe bloquearon la descarga automática (HTTP 418/403). Varias cifras se tomaron del resultado de búsqueda o de fuentes secundarias (estudios de abogados, prensa). Se indica en cada caso.

## 1. Marco legal vigente de contrataciones públicas (Ley 32069, reglamento, OECE, Pladicop)

### Takeaway
La norma vigente es la Ley N.º 32069, Ley General de Contrataciones Públicas (publicada el 24/06/2024), reglamentada por el D.S. N.º 009-2025-EF (publicado el 22/01/2025). Entró en vigor el 22/04/2025. El OSCE pasó a llamarse OECE, y todo el ciclo de compra se registra en la Pladicop, que integra el SEACE y el RNP.

### Cited Findings
- La Ley N.º 32069 se publicó en *El Peruano* el 24 de junio de 2024. La mayoría de sus disposiciones rigen a los 90 días calendario de publicado el reglamento. Algunas disposiciones transitorias (arts. 13, 16, 19, 28) rigieron desde su publicación. Los procedimientos convocados antes siguen con la norma anterior. — [PPU Legal (2024), "Ley N.° 32069, Ley General de Contrataciones Públicas"](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/)
- El reglamento (D.S. N.º 009-2025-EF) se publicó en edición extraordinaria de *El Peruano* el 22 de enero de 2025. La Ley 32069 entró en vigencia el 22 de abril de 2025, es decir, 90 días después de la publicación del reglamento. — [LP Derecho (2026), "Reglamento de la Ley 32069 (DS 009-2025-EF) [actualizado 2026]"](https://lpderecho.pe/reglamento-de-la-ley-32069-ley-general-de-contrataciones-publicas/) (dato tomado del resultado de búsqueda; la página bloqueó la descarga); norma oficial en [MEF (2025), "Decreto Supremo N.° 009-2025-EF"](https://www.gob.pe/institucion/mef/normas-legales/6401561-009-2025-ef)
- El Organismo Supervisor de las Contrataciones del Estado (OSCE) pasa a llamarse Organismo Especializado para las Contrataciones Públicas Eficientes (OECE). — [PPU Legal (2024)](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/)
- La Plataforma Digital para las Contrataciones Públicas (Pladicop) integra la información de todas las fases de la contratación, incluidos el SEACE, el RNP y otros sistemas. El OECE la implementa de forma progresiva. — [PPU Legal (2024)](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/)
- La ley incluye como principio que las entidades promuevan la innovación mediante la contratación de bienes, servicios u obras. — [PPU Legal (2024)](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/)
- Los catálogos electrónicos de acuerdo marco están integrados en la Pladicop. Perú Compras aprobó su directiva de implementación y operación mediante la R.J. N.º 000052-2025-PERÚ COMPRAS-JEFATURA, publicada el 21/04/2025, en vísperas de la entrada en vigor de la ley. — [El Peruano (2025), R.J. N.° 000052-2025-PERÚ COMPRAS-JEFATURA](https://busquedas.elperuano.pe/dispositivo/NL/2392151-1)
- La Ley de Presupuesto 2026 (Ley N.º 32513, art. 14) fija los montos que separan cada procedimiento para el año fiscal 2026:
  - Servicios: Concurso Público desde S/ 485 000; por debajo, Concurso Público Abreviado.
  - Bienes: Licitación Pública desde S/ 485 000; por debajo, Licitación Pública Abreviada.
  - Obras: Licitación Pública desde S/ 5 000 000.

  — [Rubio Leguía Normand (04/12/2025), "Ley de Presupuesto del Sector Público para el Año Fiscal 2026 fija nuevos montos…"](https://www.rubio.pe/alerta/ley-de-presupuesto-del-sector-publico-para-el-ano-fiscal-2026-fija-nuevos-montos-para-determinar-los-procedimientos-de-seleccion-bajo-la-ley-32069-ley-general-de-contrataciones-publicas/)

### Inferences
- **[Inferencia]** La Ley 32069 lleva poco más de un año aplicándose (abril 2025 a octubre 2026). Es probable que el OECE siga emitiendo directivas y opiniones que la complementan. Antes de citar un artículo en la tesis, conviene revisar el texto actualizado en El Peruano o en gob.pe/oece.
- **[Inferencia]** Una suscripción SaaS es un **servicio**. Para FixMyCity solo importan dos tramos en 2026: el contrato menor (≤ 8 UIT, ver sección 2) y el Concurso Público Abreviado (entre 8 UIT y S/ 485 000). Un piloto o una suscripción municipal de una startup difícilmente llegaría al Concurso Público.

### Gaps
- No se pudo leer el texto oficial completo de la Ley 32069 ni del D.S. 009-2025-EF: gob.pe y lpderecho.pe bloquearon el acceso. No se verificó si hubo modificaciones legales a la Ley 32069 en 2025-2026.
- No se confirmó la fecha exacta de publicación de la Ley 32513 (la alerta de Rubio es del 04/12/2025).
- No se encontró una fuente sobre el estado de implementación de la Pladicop a octubre de 2026 (qué módulos reemplazan ya al SEACE).

## 2. Umbral para compras pequeñas (contratos menores ≤ 8 UIT) y valor de la UIT 2026

### Takeaway
La Ley 32069 mantiene el umbral de 8 UIT, pero ahora las llama **"contratos menores"** (art. 34 de la Ley; arts. 226-229 del Reglamento). No requieren procedimiento de selección, aunque sí deben registrarse en la Pladicop y están bajo supervisión del OECE. Con la UIT 2026 en S/ 5 500, el tope es **S/ 44 000** por contratación.

### Cited Findings
- Son contratos menores los que celebran las entidades por montos iguales o inferiores a 8 UIT vigentes al momento de contratar. No requieren procedimiento de selección y están sujetos a supervisión del OECE. — [PPU Legal (2024)](https://ppulegal.com/ppu-legal/ley-n-32069-ley-general-de-contrataciones-publicas/); [LicitaLab (05/06/2026), "Contrataciones menores a 8 UIT en 2026: guía bajo Ley 32069"](https://www.licitalab.pe/blog/contrataciones-menores-8-uit-2026-ley-32069)
- Base legal precisa: los contratos menores son procedimientos de contratación **no competitivos**, regulados por el **artículo 34 de la Ley** y los **artículos 226 a 229 del Reglamento**. Deben registrarse en la Pladicop según la **Directiva N.º 007-2025-OECE/CD**, y el fraccionamiento está prohibido (art. 45 del Reglamento; art. 50 de la Ley). — [Gobierno Regional Cajamarca (2025), Directiva N.° 006-2025-GR.CAJ-DRA-DA, num. 8.1-8.4](https://www.regioncajamarca.gob.pe/media/portal/KJDIG/documento/82744/Directiva_GORECAJ_3.pdf?r=1761344053). InfoContrataciones coincide con el art. 34.1 y los arts. 226-229: [InfoContrataciones, "Contratos menores en la Ley 32069 y su Reglamento"](https://www.infocontrataciones.com/articulosynoticias/contratos-menores-ley-32069-reglamento.html)
- En un contrato menor, el órgano de contrataciones (DEC) pide cotizaciones a través de la Pladicop y elige con el criterio de "valor por dinero". En la etapa de contrato, las controversias se resuelven solo por conciliación (art. 330.1 del Reglamento). — [InfoContrataciones](https://www.infocontrataciones.com/articulosynoticias/contratos-menores-ley-32069-reglamento.html) (fuente secundaria)
- Ejemplo de regla interna que fija cada entidad (GORE Cajamarca):
  - 1 cotización válida hasta 3 UIT.
  - 2 cotizaciones válidas entre más de 3 UIT y 8 UIT.
  - Proveedor con RNP vigente, salvo contrataciones de hasta 1 UIT.

  — [GORE Cajamarca (2025), Directiva 006-2025, num. 9.2.4 y 9.2.6](https://www.regioncajamarca.gob.pe/media/portal/KJDIG/documento/82744/Directiva_GORECAJ_3.pdf?r=1761344053)
- Siguen excluidas de la ley, aparte de los contratos menores, las compras con caja chica y con encargos al personal de hasta 8 UIT. — [Resultado de búsqueda sobre LP Derecho, "Ley General de Contrataciones Públicas (Ley 32069) [actualizada 2026]"](https://lpderecho.pe/ley-general-de-contrataciones-publicas-actualizada/) **[No verificado en texto oficial]**
- UIT 2026 = **S/ 5 500**, vigente desde el 01/01/2026. En 2025 era S/ 5 350 (+2,8 %). — [MEF (2025), "MEF establece en S/ 5500 el valor de la UIT para el año 2026"](https://www.gob.pe/institucion/mef/noticias/1314665-mef-establece-en-s-5500-el-valor-de-la-uit-para-el-ano-2026); [El Peruano (2026), "Ya rige la UIT 2026 en S/ 5 500"](https://elperuano.pe/noticia/286277-ya-rige-la-uit-2026-en-s-5-500-revisa-como-impacta-en-tus-impuestos-y-obligaciones-tributarias); [Infobae (17/12/2025)](https://www.infobae.com/peru/2025/12/17/uit-2026-mef-oficializa-en-s5500-la-unidad-impositiva-tributaria-para-el-proximo-ano-cuanto-afecta-las-multas-y-sueldos/)
- **Discrepancia sobre el número del decreto:** LP Derecho titula su nota "Decreto Supremo 301-2025-EF", pero el PDF que aloja se llama "Decreto-Supremo-302-2025-EF". Es posible que el 302 sea otra norma publicada el mismo día. — [LP Derecho, "Aprueban valor de la UIT para el año 2026 [Decreto Supremo 301-2025-EF]"](https://lpderecho.pe/valor-uit-2026-decreto-supremo-301-2025-ef/) vs. [PDF LP Derecho](https://img.lpderecho.pe/wp-content/uploads/2025/12/Decreto-Supremo-302-2025-EF-LPDerecho.pdf). La mayoría de las fuentes secundarias indican **D.S. N.º 301-2025-EF** **[Verificar en El Peruano antes de citar]**.

### Cálculo (propio)
| Concepto | Fórmula | Monto 2026 |
|---|---|---|
| 1 UIT | — | S/ 5 500 |
| 3 UIT (tramo de 1 cotización, solo como ejemplo de Cajamarca) | 3 × 5 500 | S/ 16 500 |
| **Tope de contrato menor (8 UIT)** | 8 × 5 500 | **S/ 44 000** |
| Tope de Concurso Público Abreviado (servicios) | Ley 32513 | < S/ 485 000 |

### Inferences
- **[Inferencia]** Un piloto o una suscripción anual de FixMyCity por **hasta S/ 44 000 (IGV incluido)** podría contratarse como contrato menor. Sería un trámite rápido: requerimiento del área usuaria, cotización(es) en la Pladicop y orden de servicio.
- **[Inferencia]** El monto que se compara con el tope es el valor total de la contratación. Si el contrato abarca varios años, o si la municipalidad divide el mismo servicio en órdenes sucesivas en el mismo año, el área de abastecimiento podría ver fraccionamiento (art. 45 del Reglamento). En la práctica, conviene un precio anual de S/ 44 000 o menos por año fiscal.
- **[Inferencia]** FixMyCity necesitará inscripción vigente en el RNP como proveedor de servicios para cualquier contrato mayor a 1 UIT. Ese es el umbral típico de las directivas internas; cada municipalidad puede tener reglas propias.

### Gaps
- No se leyó el texto literal de los arts. 226-229 del Reglamento ni de la Directiva 007-2025-OECE/CD. La regla de número de cotizaciones citada es de una entidad (GORE Cajamarca), no nacional. No se encontró la directiva interna de contratos menores de la Municipalidad de Ate.

## 3. ¿Puede una municipalidad contratar software como servicio por suscripción anual? (Gobierno Digital, nube, Ley 28612, software público)

### Takeaway
Sí. La regulación de gobierno digital **ordena preferir los servicios en la nube** (art. 92.2 del D.S. 029-2021-PCM) y da preferencia al software público o de código abierto. Antes de contratar, la Ley 28612 exige un **Informe Técnico Previo de Evaluación de Software**, emitido por la oficina de TI de la entidad. Varias entidades ya lo aplican a **suscripciones** de software.

### Cited Findings
- El D.S. N.º 029-2021-PCM, Reglamento del D.L. 1412 (Ley de Gobierno Digital), se publicó en *El Peruano* el viernes 19/02/2021. — [D.S. 029-2021-PCM, El Peruano 19/02/2021 (copia ONPE)](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)
- **Art. 92.2** del D.S. 029-2021-PCM: las entidades que requieran infraestructura o plataformas tecnológicas para sus funciones y para desplegar sus servicios digitales "utilizan de forma preferente infraestructuras tecnológicas o plataformas provistas por proveedores de servicios en la nube". — [D.S. 029-2021-PCM, art. 92](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)
- **Art. 92.4:** la PCM, a través de la Secretaría de Gobierno Digital (hoy SGTD), dicta las directivas o lineamientos para determinar, adquirir y usar infraestructura o plataforma como servicio ("NUBE PERÚ"). La 44.ª Disposición Complementaria Final le dio 6 meses para emitirlas. — [D.S. 029-2021-PCM](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)
- **Art. 92.5:** para las municipalidades de ciudades principales tipo F y G (clasificación del Programa de Incentivos), la PCM-SGD provee directamente infraestructura y plataformas como servicio. Otras municipalidades pueden pedirlo si lo sustentan técnicamente. — [D.S. 029-2021-PCM](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)
- **Art. 80, lit. e (principio de "Apertura"):** se debe "asegurar y dar preferencia al uso de software público o de código abierto" y de estándares abiertos. **Art. 90.3:** las entidades reutilizan el Software Público Peruano disponible en el Catálogo de Software Público cuando cubra total o parcialmente sus necesidades de digitalización. — [D.S. 029-2021-PCM, arts. 80 y 90](https://www.onpe.gob.pe/modTransparencia/programa-inversiones/normas/DS-029-2021-PCM-REGLAMENTO-LEY-DE-GOBIERNO-DIGITAL.pdf)
- Lineamientos sobre la nube:
  - Lineamientos para el Uso de Servicios en la Nube, aprobados por la R.S.G.D. N.º 001-2018-PCM/SEGDI (12/01/2018). — [PCM-SEGDI (2018), "Lineamientos para el Uso de Servicios en la Nube…"](https://cdn.www.gob.pe/uploads/document/file/302115/Lineamientos_Nube.PDF)
  - La SGTD emitió además "Lineamientos para la contratación de infraestructura de nube". La guía de servicios digitales de gob.pe los menciona y cita la Directiva N.º 001-2021-PCM/SGD. — [PCM-SGTD, Guía de creación de servicios digitales, "Computación en la nube"](https://guias.servicios.gob.pe/creacion-servicios-digitales/tecnologia/nube)
- La **Ley N.º 28612** (uso, adquisición y adecuación del software en la administración pública) tiene reglamento en el **D.S. N.º 024-2006-PCM** (24/05/2006). Toda adquisición o uso de licencias de software requiere un **Informe Técnico Previo de Evaluación de Software**, que emite la oficina de informática y que forma parte del requerimiento. La metodología es la "Guía Técnica sobre Evaluación de Software en la Administración Pública" (R.M. N.º 139-2004-PCM). — [D.S. 024-2006-PCM (copia SENASA)](https://www.senasa.gob.pe/senasa/descargasarchivos/2015/07/Reglamento-PCM.pdf); [SNI, "Uso, adquisición y adecuación del software… D.S. 024-2006-PCM"](https://sni.org.pe/uso-adquisicion-y-adecuacion-del-software-en-la-administracion-publica-d-s-n-024-2006-pcm/)
- Las entidades aplican este informe a **suscripciones** de software. Ejemplos: OSITRAN publicó en 2025 un "informe técnico previo de evaluación de suscripción" ([OSITRAN (2025)](https://www.ositran.gob.pe/anterior/wp-content/uploads/2025/07/informe-tecnico-previo-evaluacion-software-cc.pdf)); también hay informes de SENACE ([SENACE (2018), ITPES 010-2018](https://www.senace.gob.pe/wp-content/uploads/filebase/senacetransparencia/INF-TEC-PREVIO-EVALUACION-SOFTWARE-010-2018-SENACE-GG.pdf)) y de ONPE ([ONPE (2022), Informe Técnico 023-2022-GITE](https://www.onpe.gob.pe/modTransparencia/Transparencia-Gestion/ley-uso-software/2022/INFORME_TECNICO_023_2022_GITE.pdf)).
- Hay demanda pública previa de nube: las entidades contrataron servicios cloud por S/ 77,7 millones (2019), S/ 140,2 millones (2020) y S/ 21,8 millones (enero-agosto 2021). — [Brújula Económica (12/11/2022), citando a Perú Compras](https://www.brujulaeconomica.com/peru-compras-inicia-recopilacion-de-informacion-para-el-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube/)

### Inferences
- **[Inferencia]** No hay ninguna prohibición de contratar SaaS por suscripción anual. Al contrario, el art. 92.2 da a la municipalidad un argumento normativo a favor de la nube. Para FixMyCity, el Informe Técnico Previo (Ley 28612) es un requisito práctico: la oficina de TI de Ate tendría que compararlo con alternativas, incluido el software público, y justificar la elección. FixMyCity debería entregar una ficha técnica que facilite ese informe (funcionalidades, costo total, seguridad, interoperabilidad, propiedad de los datos).
- **[Inferencia]** Por la preferencia por el software público o de código abierto (arts. 80 y 90), la municipalidad podría preguntar si existe un SPP equivalente en el Catálogo de Software Público Peruano. Conviene revisar ese catálogo y diferenciarse por la IA de clasificación y priorización. Otra opción es ofrecer un componente abierto.
- **[Inferencia]** Ate es una municipalidad de Lima Metropolitana, no de tipo F/G, así que no recibe por defecto la nube de PCM según el art. 92.5. Igual podría pedirla.

### Gaps
- No se verificó si el D.S. 029-2021-PCM fue modificado después de 2021 (por ejemplo, numeración del art. 92). Tampoco se ubicó el texto vigente de los lineamientos SGTD de contratación de nube (número y año) ni si incluyen reglas de localización de datos.
- No se verificó si la Ley 28612 sigue sin modificaciones ni si el informe previo se exige igual para SaaS por debajo de 8 UIT. La práctica de OSITRAN sugiere que sí, pero no es una regla confirmada.

## 4. Perú Compras: ¿existen catálogos electrónicos / acuerdos marco para software o servicios de TI?

### Takeaway
No se encontró evidencia de un catálogo electrónico vigente para software SaaS municipal o plataformas de atención ciudadana. Perú Compras trabajó en un catálogo de "soluciones en la nube" (desde 2022) y en catálogos de "implementación de software y licencias", pero no se pudo confirmar que estén vigentes a octubre de 2026. Los catálogos cuyo plazo se prorrogó en septiembre de 2026 son de bienes y servicios genéricos.

### Cited Findings
- Perú Compras inició en noviembre de 2022 la recopilación de información para un nuevo Catálogo Electrónico de "servicio de soluciones en la nube" (servidores, aplicaciones, almacenamiento, redes y similares). — [Brújula Económica (12/11/2022)](https://www.brujulaeconomica.com/peru-compras-inicia-recopilacion-de-informacion-para-el-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube/); [Perú Compras, nota 668726](https://www.gob.pe/institucion/perucompras/noticias/668726-peru-compras-inicia-recopilacion-de-informacion-para-el-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube)
- Una nota posterior de Perú Compras informa que "avanza implementación" de ese catálogo con participación de la SGTD-PCM. — [Perú Compras, nota 698699](https://www.gob.pe/institucion/perucompras/noticias/698699-peru-compras-avanza-implementacion-del-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube) (contenido tomado del resultado de búsqueda; fecha no verificada)
- Según el resultado de búsqueda, Perú Compras recopila información para próximos catálogos de "implementación de software y sus respectivas licencias". — [Andina / resultado de búsqueda (2026)](https://andina.pe/agencia/noticia-peru-compras-extiende-vigencia-26-catalogos-electronicos-1093433.aspx) **[No verificado: el texto del artículo de Andina no menciona software]**
- El 25/09/2026, Perú Compras extendió por cuatro meses la vigencia de 26 catálogos. Incluyen pilas, equipos multimedia, computadoras, impresoras, útiles, limpieza, mobiliario, llantas, pinturas, tuberías, aire acondicionado, luminarias, boletos aéreos, bebidas y alimentos. No se menciona software ni nube. — [Andina (25/09/2026), "Perú Compras extiende la vigencia de 26 Catálogos Electrónicos"](https://andina.pe/agencia/noticia-peru-compras-extiende-vigencia-26-catalogos-electronicos-1093433.aspx)
- Cuando un catálogo electrónico entra en vigencia, las entidades deben contratar a través de él los productos y servicios que contiene. — [Perú Compras, nota 698699 (resultado de búsqueda)](https://www.gob.pe/institucion/perucompras/noticias/698699-peru-compras-avanza-implementacion-del-nuevo-catalogo-electronico-de-servicio-de-soluciones-en-la-nube)

### Inferences
- **[Inferencia]** Hoy, un SaaS especializado como FixMyCity se contrataría por contrato menor o por Concurso Público Abreviado, no por catálogo. Si en el futuro se aprueba un catálogo de software o SaaS que cubra este tipo de solución, su uso sería obligatorio. FixMyCity tendría que postular como proveedor en el procedimiento de implementación de ese catálogo. Conviene vigilar los anuncios de Perú Compras.

### Gaps
- No se pudo acceder a la lista oficial de catálogos vigentes (gob.pe/perucompras devolvió error 418; perucompras.gob.pe devolvió 404). No se confirmó si el catálogo de nube llegó a operar ni si está vigente.

## 5. Fuentes de presupuesto municipal y Programa de Incentivos (PI) 2026

### Takeaway
Ate financia su gasto con cinco rubros: Impuestos Municipales, FONCOMUN, Recursos Directamente Recaudados (RDR), Recursos Ordinarios y una porción mínima de Canon. Los servicios contratados (genérica "Bienes y Servicios") se pagan sobre todo con impuestos municipales, FONCOMUN y RDR. El PI 2026 no tiene una meta específica de "gobierno digital", pero sí metas de **seguridad ciudadana** y de **gestión de trámites municipales**.

### Cited Findings
- **PIA 2026 de Ate por fuente** (S/), aprobado por Acuerdo de Concejo N.º 058-2025-MDA del 17/12/2025:

  | Fuente | Monto (S/) |
  |---|---|
  | Recursos Ordinarios | 24 612 081 |
  | FONCOMUN | 68 274 648 |
  | Impuestos Municipales | 101 556 933 |
  | Recursos Directamente Recaudados | 85 672 595 |
  | Canon, sobrecanon, regalías, rentas de aduanas y participaciones | 632 554 |
  | **Total** | **280 748 811** |

  — [Municipalidad Distrital de Ate (2026), Resumen Ejecutivo, 1.ª Audiencia Pública de Rendición de Cuentas 2026, num. 4.1.4](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- La ejecución de gastos de Ate se financia con impuestos municipales, FONCOMUN y RDR. Con ellos se paga la planilla (CAS, D.L. 276 y "DL 278" según el documento, probablemente errata de D.L. 728), los servicios públicos municipales, la inversión y los gastos administrativos. — [Muni Ate (2026), Resumen Ejecutivo APRC, num. 4.1.3 y 4.1.6](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- El PIM de 2026 subió por tres razones: saldos de balance de 2025, el incremento del FONCOMUN dispuesto por el **D.S. N.º 029-2026-EF** y transferencias de partidas por el Plan de Incentivos. — [Muni Ate (2026), num. 4.1.5](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- PI 2026: el MEF aprobó metas y procedimientos mediante la **R.D. N.º 0003-2026-EF/50.01** (*El Peruano*, enero de 2026). Los compromisos son:
  1. Prevención de anemia (prácticas de alimentación y suplementación con hierro).
  2. Recaudación del impuesto predial.
  3. Registro de Información Social.
  4. Agua y saneamiento rural.
  5. **Fortalecer el rol de los gobiernos locales en seguridad ciudadana.**
  6. Seguridad vial en entornos de riesgo.
  7. **Fortalecer la gestión de trámites municipales.**

  — [Andina (29/01/2026), "MEF aprueba metas del Programa de incentivos a la mejora de la gestión municipal 2026"](https://andina.pe/agencia/noticia-mef-aprueba-metas-del-programa-incentivos-a-mejora-de-gestion-municipal-2026-1061112.aspx); [MEF (2026), documento PI 2026](https://www.mef.gob.pe/contenidos/presu_publ/migl/2026_MC_I11.pdf)
- El PI busca mejorar la eficacia y eficiencia del gasto local. Vincula transferencias a las municipalidades con el cumplimiento de metas en tres etapas: diseño, implementación y verificación. — [MEF, "Programa de Incentivos a la Mejora de la Gestión Municipal - PI"](https://www.mef.gob.pe/es/incentivos-para-gobiernos-locales-y-regionales/programa-de-incentivos-a-la-mejora-de-la-gestion-municipal)

### Inferences
- **[Inferencia]** Un SaaS como FixMyCity se registraría en la genérica 2.3 "Bienes y Servicios", que en Ate tuvo un PIM 2026 de S/ 126,8 millones (ver sección 6). Lo más probable es que se pague con **Impuestos Municipales o RDR**, que son recursos de libre disponibilidad, o con **FONCOMUN**. No se confirmó si hay restricciones de uso del FONCOMUN para gasto corriente en Lima Metropolitana; verificar.
- **[Inferencia]** El argumento de venta más fuerte frente al PI 2026 sería conectar FixMyCity con la meta de **seguridad ciudadana** (reportes de alumbrado, puntos críticos) y con la de **gestión de trámites municipales** (canal digital de reclamos). Antes de usar esto en la tesis, hay que revisar las fichas técnicas de esas metas en el documento del MEF para ver si exigen algo que un SaaS pueda acreditar.
- **[Inferencia]** No se encontró un fondo específico del MEF o la PCM que financie suscripciones de software municipal. El apoyo central a la transformación digital local llega sobre todo **en especie** (por ejemplo, nube PCM para municipalidades F/G, art. 92.5), no como transferencias para comprar SaaS.

### Gaps
- No se pudo abrir el PDF del PI 2026 del MEF (excede el tamaño de descarga). Faltan las fichas de las metas de trámites y seguridad ciudadana, la clasificación de Ate y los montos de incentivo.
- No se encontraron fuentes sobre un programa MEF/PCM de financiamiento para la transformación digital municipal en 2025-2026.
- No se pudo sustentar con fuente primaria la definición legal de FONCOMUN ni sus reglas de uso (Ley de Tributación Municipal, D.Leg. 776).

## 6. Tamaño del presupuesto de Ate (PIA/PIM 2025-2026) y gasto en TI

### Takeaway
En 2026, el PIA de Ate es S/ 280,7 millones y el PIM al 30/04/2026 llegó a S/ 339,0 millones. En 2025, el PIA fue S/ 248,1 millones, el PIM S/ 302,4 millones y la ejecución del 86,6 %. Una suscripción de S/ 44 000 equivale a cerca del **0,013 % del PIA 2026** (cálculo propio). No se encontró ninguna cifra del gasto de Ate en TI.

### Cited Findings
- **2025.** PIA de S/ 248 144 883, aprobado por Acuerdo de Concejo N.º 083-2024-MDA (27/12/2024). El texto del documento dice "248,144,833"; la tabla dice 248 144 883. Al cierre de 2025: PIM de S/ 302 398 813, certificado de S/ 283 693 743, devengado de S/ 261 887 312 (86,6 %). — [Muni Ate (2026), Resumen Ejecutivo APRC, num. 4.1.1 y 4.1.3](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- **Bienes y Servicios 2025:** PIA de S/ 109 146 878, PIM de S/ 127 459 010, devengado de S/ 119 146 984 (93,5 %). — [Muni Ate (2026), num. 4.1.3](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- **2026 al 30/04/2026:** PIA de S/ 280 748 811, PIM de S/ 338 963 277, certificado de S/ 270 938 709 y devengado de S/ 93 849 898 (27,7 %). Bienes y Servicios: PIA de S/ 130 947 316, PIM de S/ 126 793 490, devengado de S/ 35 477 196 (28,0 %). — [Muni Ate (2026), num. 4.1.6](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- **Ingresos 2025:** recaudación al 104,58 % del PIM (excluye Recursos Ordinarios). Impuestos municipales recaudados: S/ 116,3 millones (109,7 %). — [Muni Ate (2026), num. 4.1.2](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- El documento tiene una errata: dice que el PIA 2026 se promulgó por "Resolución de Alcaldía N.º 1116-2025-MDA de fecha 23/12/2026"; por contexto, la fecha correcta sería 23/12/2025. — [Muni Ate (2026), num. 4.1.4](https://www.muniate.gob.pe/ate/files/documentosPlaneamientoOrganizacion/RENDICION_CUENTAS/2026/ResumenEjecut-1raAPRC-2026.pdf)
- Ate publica también su PIA 2025 en su portal. — [Muni Ate, "Presupuesto Institucional de Apertura PIA - 2025"](https://www.muniate.gob.pe/ate/files/documentosPresupuesto/2025/PIA-2025-MDA.pdf)

### Inferences
- **[Inferencia]** Proporciones (cálculo propio):
  - S/ 44 000 / S/ 280 748 811 ≈ 0,0157 % del PIA 2026.
  - S/ 44 000 / S/ 130 947 316 ≈ 0,034 % del PIA de Bienes y Servicios.

  El costo no es el obstáculo presupuestal. Las barreras reales son el trámite (requerimiento, informe de software, RNP) y que la contratación quede programada en el PIA o en una modificación presupuestaria del área usuaria.
- **[Inferencia]** En 2025, la ejecución baja (86,6 %), sobre todo en inversiones (60,4 %), muestra holgura de caja. Esto no implica que haya presupuesto asignado a TI.

### Gaps
- No se consultó directamente la Consulta Amigable del MEF (sitio no accesible desde la herramienta). Las cifras vienen del documento oficial de Ate, no del MEF.
- No se encontró ninguna cifra del gasto de Ate (ni de municipalidades limeñas en general) en tecnologías de información, software o servicios informáticos. Una vía posible: la Consulta Amigable por clasificador de gasto 2.3.2 7.1 / "servicios de informática" o por función. No se intentó por falta de acceso.

## 7. Elecciones municipales 2026 y continuidad: implicancias para vender a municipalidades

### Takeaway
Las Elecciones Regionales y Municipales son el **domingo 4 de octubre de 2026** (convocadas por el D.S. N.º 001-2026-PCM). Los alcaldes electos asumen el **1 de enero de 2027** para el periodo 2027-2030. Cualquier venta firmada en el último trimestre de 2026 queda en manos de una gestión saliente y de un presupuesto 2027 que se aprobó en diciembre de 2026.

### Cited Findings
- El Ejecutivo convocó a Elecciones Regionales y Municipales 2026 mediante el **D.S. N.º 001-2026-PCM**, publicado el 07/01/2026. — [LP Derecho (2026), "Decreto Supremo que convoca a Elecciones Regionales y Municipales 2026 [DS 001-2026-PCM]"](https://lpderecho.pe/decreto-supremo-convoca-elecciones-regionales-municipales-2026-ds-001-2026-pcm/) (dato del resultado de búsqueda)
- La fecha de la elección es el **4 de octubre de 2026**. — [El Peruano (2026), D.S. que dispone medidas laborales para la participación ciudadana en las ERM del 4 de octubre de 2026](https://busquedas.elperuano.pe/dispositivo/NL/2556360-1); [IusLatin, D.S. N.º 014-2026-TR](https://iuslatin.pe/elecciones-regionales-y-municipales-2026-disponen-hasta-cuatro-dias-libres-para-quienes-voten-fuera-de-su-domicilio-el-4-de-octubre-decreto-supremo-no-014-2026-tr/)
- El cronograma electoral se aprobó con la Resolución N.º 0003-2026-JNE. La inscripción de candidatos venció el 16 de junio de 2026. — [IusLatin (2026)](https://iuslatin.pe/cronograma-electoral-para-el-proceso-de-elecciones-regionales-y-municipales-2026-resolucion-n-0003-2026-jne/); [El Comercio (2026)](https://elcomercio.pe/elecciones/erm-2026-plazo-para-inscribir-candidatos-vence-el-16-de-junio-segun-cronograma-del-jne-ultimas-noticia/)
- Se elige a autoridades para el periodo 2027-2030. Según la Ley de Elecciones Municipales, los alcaldes y regidores electos asumen el 1 de enero del año siguiente a la elección, es decir, el 1/01/2027. Se elegirán 196 alcaldes provinciales y 1 696 distritales. — [Gestión (2026), "Elecciones regionales y municipales 2026: ¿qué se juega Perú este domingo 4 de octubre?"](https://gestion.pe/peru/elecciones-regionales-y-municipales-2026-que-se-juega-peru-este-domingo-4-de-octubre-noticia/); [PUCP – Votar es Clave (2026), "Preguntas frecuentes…"](https://votaresclave.pucp.edu.pe/articulos/preguntas-frecuentes-todo-lo-que-debes-saber-para-votar-este-4-de-octubre/); [Infobae (04/09/2026)](https://www.infobae.com/peru/2026/09/04/elecciones-municipales-cuantos-alcaldes-y-regiodres-provinciales-y-distritales-elegiremos/) (datos del resultado de búsqueda)
- El JNE señaló que el MEF emitiría un decreto supremo para cubrir la brecha presupuestaria de las ERM 2026. — [Gestión (2026)](https://gestion.pe/peru/politica/roberto-burneo-de-la-jne-mef-emitira-decreto-supremo-para-cubrir-brecha-presupuestaria-para-elecciones-municipales-y-regionales-2026-noticia/)

### Inferences
- **[Inferencia] Año presupuestal.** El año fiscal coincide con el calendario. La gestión saliente aprueba el PIA 2027 en diciembre de 2026, y la nueva gestión lo modifica desde enero de 2027. Un contrato firmado en el cuarto trimestre de 2026 debería terminar o renovarse dentro de 2026. Si se extiende a 2027, requiere previsión presupuestal para ese año, que la nueva gestión puede no respetar en sus prioridades.
- **[Inferencia] Continuidad.** Hay riesgo de que la nueva gestión no renueve, cambie a los gerentes de TI o de atención al ciudadano, o prefiera sus propias herramientas. Mitigaciones posibles: piloto corto (de 3 a 6 meses) o gratuito durante la transición; métricas públicas de impacto (reportes resueltos, tiempos) que cualquier gestión quiera conservar; contratos anuales ≤ 8 UIT renovables; y planear la venta formal para el primer semestre de 2027, una vez instaladas las nuevas autoridades y con el PI 2027 publicado.
- **[Inferencia]** Mientras dura el proceso electoral (hasta la proclamación), suelen restringirse la publicidad estatal y las inauguraciones. No se verificó qué restricciones aplican a la difusión de una plataforma ciudadana nueva. Revisar las normas del JNE sobre neutralidad y publicidad estatal.

### Gaps
- No se leyeron directamente el texto de la Ley de Elecciones Municipales (Ley 26864) ni la resolución JNE con el cronograma. La fecha de asunción del 1/01/2027 viene de prensa y de una fuente académica (PUCP).
- No se investigaron las reglas de transferencia de gestión municipal (Ley 30204) ni las restricciones a contrataciones o publicidad en periodo electoral.
