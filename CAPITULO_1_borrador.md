# Capítulo 1 — Borrador (FixMyCity)

> Texto fuente del Capítulo 1. Versión revisada el 2026-10-02 con el manual APA de TECSUP
> (citas, referencias, tabla y redacción). El documento para entregar es
> `Capitulo_1_FixMyCity.docx` (formato editorial del Cap. IV del manual: portada, índice,
> numeración, interlineado). Si se cambia algo aquí, hay que regenerar también el Word.

---

## 1.1 Introducción

En la actualidad, la mayoría de las municipalidades del Perú presenta un rezago en su transformación digital, lo que dificulta la gestión de los reportes ciudadanos sobre infraestructura urbana (baches, veredas dañadas, alumbrado público, acumulación de basura, entre otros). Por ejemplo, apenas 199 de las 1891 municipalidades del país tenían implementado en 2024 el Sistema Único de Trámites, plataforma oficial administrada por la Presidencia del Consejo de Ministros (ComexPerú, 2025). Lima Metropolitana, que agrupa 43 distritos, no es ajena a esta situación: el 60,5% de sus municipalidades distritales no permitía presentar de forma digital las solicitudes de acceso a la información pública (Panizo, 2023). Asimismo, en noviembre de 2025, un relevamiento periodístico basado en reportes de vecinos identificó vías con más de diez años de deterioro sin atención, evidenció la confusión sobre qué entidad es responsable de cada vía y recogió el testimonio de vecinos de Ate que señalan que una calle del distrito no se remodela desde hace veinte años (Ramírez, 2025). En consecuencia, los reportes suelen gestionarse de forma manual o dispersa, lo que genera pérdida de información, falta de seguimiento y baja transparencia hacia el vecino.

A nivel internacional, plataformas como FixMyStreet (Reino Unido) y SeeClickFix (Estados Unidos) permiten reportar incidencias con fotografía y ubicación; la segunda se comercializa a los gobiernos locales como software de gestión de solicitudes ciudadanas, lo que evidencia la viabilidad de este modelo de negocio (CivicPlus, s.f.). En Lima, la aplicación VIPA, lanzada a fines de 2018, permite a los ciudadanos denunciar mediante video infracciones en la vía pública (López, 2022). La Municipalidad Metropolitana de Lima incorporó en ella categorías para reportar el mal estado de pistas, veredas y parques (Perú. Municipalidad Metropolitana de Lima, s.f.), y en Miraflores los inspectores de tránsito generan alrededor de 250 denuncias mensuales mediante esta aplicación (Perú. Municipalidad Distrital de Miraflores, 2023); no obstante, VIPA está orientada principalmente a la fiscalización de infracciones de tránsito (López, 2022). Este antecedente demuestra que las municipalidades limeñas adoptan soluciones digitales de participación vecinal; sin embargo, en ellas cada reporte es revisado manualmente por el personal municipal y el vecino no cuenta con un seguimiento público del estado de su caso. Cabe precisar que estos reportes se diferencian de los reclamos regulados por el Decreto Supremo N.º 007-2020-PCM (2020), orientados a la insatisfacción con la atención de la entidad, y de los procedimientos del Texto Único de Procedimientos Administrativos (TUPA), regulados por la Ley del Procedimiento Administrativo General N.º 27444 (2001). A diferencia de ambos, que tienen plazos legales definidos, los reportes de infraestructura urbana no cuentan con un plazo legal fijo de atención, por lo que su seguimiento suele carecer de transparencia.

Ante esta problemática, se propone el desarrollo de FixMyCity, una aplicación web que permita a los vecinos reportar incidencias urbanas con fotografía, ubicación y descripción, y que mediante inteligencia artificial clasifique automáticamente el tipo de incidencia y le asigne un nivel de urgencia al momento de su recepción, de modo que la municipalidad atienda primero los casos más urgentes sin tener que revisar y clasificar cada reporte de forma manual. Un formulario con una lista de categorías permitiría registrar el tipo de problema, pero no determinar su urgencia, que depende de lo que el vecino describe: si ya ocurrió un accidente, si el problema está frente a un colegio o un hospital, o si afecta una avenida principal. Esa evaluación es la que la inteligencia artificial realiza de forma automática y con un mismo criterio para todos los reportes. Un estudio reciente muestra que los modelos de lenguaje pueden clasificar automáticamente reclamos ciudadanos redactados en texto libre, como los referidos al transporte público (Rakhimzhanov et al., 2025), lo que respalda la viabilidad técnica de este enfoque. La aplicación ofrecerá además un seguimiento público del estado de cada reporte y alertas de reportes con demora prolongada. Se plantea como un producto StartUp bajo un modelo de software como servicio (SaaS), escalable a los distritos de Lima Metropolitana, comenzando por el municipio piloto de Ate. Según un estudio de 2025 sobre planes de gobierno digital, Ate es la única municipalidad analizada que reporta avances oficiales en su plan, con un 92% de cumplimiento (Guerrero et al., 2025); sin embargo, su plataforma Vecino Digital no incluye el reporte georreferenciado de incidencias de infraestructura (Perú. Municipalidad Distrital de Ate, s.f.).

## 1.2 Planteamiento del problema

### 1.2.1 Descripción de la realidad problemática

El distrito de Ate concentra una parte importante de los problemas urbanos de Lima. Según datos del Instituto Nacional de Estadística e Informática (citado por Dipas-Aliaga et al., 2024), Ate ocupa el tercer lugar entre los distritos de Lima en generación total de residuos sólidos, detrás de San Juan de Lurigancho y San Martín de Porres. En la localidad de Huaycán, Dipas-Aliaga et al. (2024) describen la presencia de múltiples botaderos en avenidas principales, faldas de los cerros, mercados y alrededores de instituciones educativas, e identificaron 44 puntos críticos de acumulación de residuos cercanos a la ruta de recolección existente. Los autores señalan, además, que el servicio de recolección, aunque cuenta con un cronograma establecido, muchas veces no cubre la cantidad de residuos producida ni la que se genera fuera del horario previsto, pese a que la municipalidad destina aproximadamente 31 millones de soles solo a la recolección y el transporte de residuos.

Esta situación coincide con la percepción de los vecinos de la capital. En una encuesta aplicada en agosto de 2026 a 505 residentes de Lima, el 18% señaló el mal estado de las pistas entre los principales problemas de la ciudad, el 20% mencionó la contaminación ambiental y el saneamiento deficiente, y el 9%, el alumbrado público deficiente (Ipsos Perú, 2026).

A ello se suma que la responsabilidad sobre la infraestructura urbana está repartida entre distintas entidades. Por ejemplo, el alumbrado de las vías públicas corresponde a la empresa concesionaria de distribución eléctrica, que está obligada a proveer el servicio y a corregir el alumbrado deficiente (Perú. Ministerio de Energía y Minas, 2002), mientras que otros problemas, como la acumulación de residuos, dependen de la municipalidad. En el caso de las vías, el relevamiento periodístico citado en la introducción evidenció la confusión de los vecinos sobre qué entidad es responsable de cada una (Ramírez, 2025). En este escenario, el vecino de Ate no dispone de un canal único donde reportar un problema con su ubicación exacta y conocer si fue atendido, ya que, como se indicó, la plataforma Vecino Digital no incluye el reporte georreferenciado de incidencias de infraestructura (Perú. Municipalidad Distrital de Ate, s.f.). A su vez, la municipalidad no cuenta con un registro ordenado de estos reportes que le permita identificar cuáles requieren atención prioritaria.

### 1.2.2 Formulación del problema

¿En qué medida una aplicación web de reportes ciudadanos, que clasifique y priorice automáticamente las incidencias mediante inteligencia artificial, puede mejorar la gestión y la transparencia de los reportes de infraestructura urbana en las municipalidades de Lima, tomando como caso de estudio la Municipalidad Distrital de Ate?

## 1.3 Objetivos

### 1.3.1 Objetivo general

Desarrollar FixMyCity, una aplicación web StartUp de tipo SaaS que permita a los ciudadanos reportar incidencias de infraestructura urbana, y que mediante inteligencia artificial clasifique automáticamente el tipo de incidencia y le asigne un nivel de urgencia, para que las municipalidades de Lima las gestionen de forma priorizada y transparente, validada mediante un caso de estudio en la Municipalidad Distrital de Ate.

### 1.3.2 Objetivos específicos

1. Desarrollar un módulo ciudadano que permita reportar una incidencia urbana mediante fotografía, geolocalización y descripción en texto libre, sin que el vecino deba seleccionar la categoría, y consultar el estado de sus reportes.

2. Desarrollar un módulo de gestión municipal que centralice los reportes en un panel administrativo, con asignación, seguimiento de estado y una cola de atención ordenada según el nivel de urgencia asignado por la inteligencia artificial.

3. Desarrollar un motor de inteligencia artificial que, a partir de la descripción del reporte, clasifique automáticamente el tipo de incidencia y le asigne un nivel de urgencia según criterios definidos: riesgo para la integridad de las personas, cercanía a lugares sensibles mencionados en el reporte (colegios, hospitales, paraderos), tipo de vía afectada y magnitud del problema descrito.

4. Validar la aplicación mediante un caso de estudio en la Municipalidad Distrital de Ate, midiendo el porcentaje de coincidencia entre la categoría y el nivel de urgencia asignados por la inteligencia artificial y los asignados manualmente a un mismo conjunto de reportes de prueba, así como la usabilidad de la aplicación con vecinos del distrito.

## 1.4 Justificación

### 1.4.1 Justificación tecnológica

El proyecto emplea inteligencia artificial para automatizar la clasificación y priorización de los reportes —tarea que, hecha manualmente sobre un alto volumen de reportes, es lenta e inconsistente—, apoyándose en la capacidad demostrada de los modelos de lenguaje para clasificar reclamos redactados en texto libre (Rakhimzhanov et al., 2025). Además, usa un modelo de datos geoespaciales (ubicación exacta de cada reporte y mapa público por sector) que no ofrece la plataforma Vecino Digital de Ate (Perú. Municipalidad Distrital de Ate, s.f.).

### 1.4.2 Justificación económica y de negocio

FixMyCity se plantea como un producto StartUp bajo modelo SaaS: un solo desarrollo, vendible por suscripción a los distritos de Lima Metropolitana. El modelo está validado internacionalmente —SeeClickFix se comercializa a los gobiernos locales como software de gestión de solicitudes ciudadanas (CivicPlus, s.f.)— y localmente, ya que la Municipalidad Metropolitana de Lima y la Municipalidad Distrital de Miraflores emplean la aplicación VIPA (López, 2022; Perú. Municipalidad Distrital de Miraflores, 2023), lo que demuestra la disposición de las entidades municipales limeñas a incorporar este tipo de soluciones.

### 1.4.3 Justificación social

El rezago digital de las municipalidades hace que los reportes de infraestructura se gestionen por canales manuales o informales, sin seguimiento para el vecino (ComexPerú, 2025; Panizo, 2023). FixMyCity da al ciudadano una vía transparente y con seguimiento real para hacer escuchar sus reportes, y mejora la capacidad de respuesta de la municipalidad ante problemas que afectan la seguridad y la calidad de vida del vecino: el mal estado de las pistas fue señalado entre los principales problemas de Lima por el 18% de los encuestados, y el alumbrado deficiente, por el 9% (Ipsos Perú, 2026).

## 1.5 Alcances y limitaciones

**Alcances:**

- La aplicación cubrirá el registro, clasificación, priorización y seguimiento de reportes de infraestructura urbana (baches, veredas, alumbrado, basura, fugas de agua).

- Se construirá un perfil completo y funcional: el del ciudadano o vecino.

- El panel de gestión municipal se desarrollará como prototipo funcional parcial.

- La validación se realizará mediante caso de estudio con datos públicos de la Municipalidad de Ate; no implica un convenio formal de implementación con dicha entidad.

**Limitaciones:**

- No se garantiza un tiempo de resolución de los reportes, dado que los reportes de infraestructura no cuentan con plazo legal fijo (a diferencia de los trámites del TUPA); la aplicación aborda esto mediante transparencia (estado “Vencido”), no mediante una promesa de velocidad.

- La inteligencia artificial clasifica a partir de la descripción en texto; no analiza la fotografía adjunta.

- La inteligencia artificial apoya la clasificación y priorización; no reemplaza la decisión final del personal municipal.

- El alcance del proyecto corresponde a un prototipo académico (pre-tesis), no a un sistema desplegado en producción.

## 1.6 Selección del proyecto mediante el Método Scoring

Se aplicó el Método Scoring (suma ponderada) para justificar formalmente la elección de FixMyCity frente a otras tres alternativas evaluadas: una plataforma de diagnóstico de riesgo de código legado (Renova), un sistema de detección de equipos de protección personal (EPP) mediante inteligencia artificial para seguridad industrial y un sistema de mantenimiento predictivo de maquinaria. Se evaluaron cinco criterios ponderados (innovación, viabilidad técnica, alineación con la rúbrica de sustentación, acceso a un caso de estudio real y facilidad de explicar el proyecto). FixMyCity obtuvo el mayor puntaje (159 de 171 posibles), principalmente por su viabilidad técnica para un equipo de dos personas en el tiempo disponible y por el acceso real a un caso de estudio (Ate). La Tabla 1 presenta las ponderaciones, las calificaciones y el puntaje de cada alternativa.

**Tabla 1**

*Evaluación de alternativas de proyecto mediante el Método Scoring*

| Criterio | Ponderación | A. Renova | B. FixMyCity | C. Detección de EPP | D. Mant. predictivo |
|---|---|---|---|---|---|
| Innovación | 4 | 7 | 8 | 7 | 6 |
| Viabilidad técnica | 5 | 5 | 8 | 4 | 4 |
| Alineación con la rúbrica | 4 | 7 | 9 | 7 | 6 |
| Acceso a mercado y caso de estudio | 3 | 4 | 8 | 3 | 3 |
| Facilidad de explicar y sustentar | 3 | 5 | 9 | 6 | 6 |
| **Puntaje total (Σ ponderación × calificación)** |  | **108** | **159** | **103** | **95** |

*Nota.* La ponderación se expresa en una escala de 1 a 5 (5 = muy importante) y la calificación, en una escala de 1 a 9 (9 = extra alto).

---

## Referencias bibliográficas

CivicPlus. (s.f.). *311 CRM request management software for government*. https://www.civicplus.com/seeclickfix-311-crm/

ComexPerú. (2025, 26 de septiembre). Transformación digital del Gobierno: retos y compromisos no atendidos. *Semanario ComexPerú*, (1274). https://www.comexperu.org.pe/articulo/transformacion-digital-del-gobierno-retos-y-compromisos-no-atendidos

Decreto Supremo N.º 007-2020-PCM, que establece disposiciones para la gestión de reclamos en las entidades de la Administración Pública (2020, 17 de enero). Presidencia del Consejo de Ministros. https://www.gob.pe/institucion/pcm/normas-legales/412651-007-2020-pcm

Dipas-Aliaga, J., Sánchez-García, A. y Wong-Jo, L. (2024). Propuesta de ruta de recolección de residuos sólidos mediante ArcGIS Network Analyst en la localidad de Huaycán del distrito de Ate, 2023. En *Proceedings of the 22nd LACCEI International Multi-Conference for Engineering, Education, and Technology*. LACCEI. https://doi.org/10.18687/LACCEI2024.1.1.583

Guerrero, O., Medina, A. y Paiva, W. (2025). Políticas de transformación digital: planes de gobierno digital en las regiones de la costa peruana y Cajamarca. *Telos: Revista de Estudios Interdisciplinarios en Ciencias Sociales*, *27*(3), 855-866.

Ipsos Perú. (2026, 26 de agosto). *Problemas de Lima — Encuesta Perú21*. https://www.ipsos.com/es-pe/problemas-de-lima-encuesta-peru21-ipsos-agosto-2026

Ley del Procedimiento Administrativo General N.º 27444 (2001, 11 de abril). Congreso de la República. https://www.leyes.congreso.gob.pe/Documentos/Leyes/27444.pdf

López, K. (2022, 9 de enero). VIPA: la app que te permite denunciar carros mal estacionados y reportar violencia pública. *La República*. https://larepublica.pe/tecnologia/2022/01/09/vipa-la-app-que-te-permite-denunciar-carros-mal-estacionados-y-reportar-violencia-publica

Panizo, M. (2023, 23 de septiembre). Más del 60% de municipios no tienen plataformas virtuales de acceso a la información pública operativas. *El Comercio*. https://elcomercio.pe/lima/sucesos/mas-del-60-de-municipios-no-tienen-plataformas-virtuales-de-acceso-a-la-informacion-publica-operativas-informe-formularios-digitales-municipalidades-alcaldes-noticia/

Perú. Ministerio de Energía y Minas. (2002). *Norma Técnica DGE “Alumbrado de vías públicas en zonas de concesión de distribución”*. Dirección General de Electricidad. http://www.osinerg.gob.pe/newweb/uploads/Publico/8.Normatecnicaalumbrado.pdf

Perú. Municipalidad Distrital de Ate. (s.f.). *Vecino Digital*. https://www.muniate.gob.pe/vecino-digital/

Perú. Municipalidad Distrital de Miraflores. (2023, 15 de junio). *Subgerencia de Movilidad Urbana de Miraflores genera unas 250 denuncias mensuales por infracciones de tránsito a través del aplicativo VIPA*. https://www.miraflores.gob.pe/subgerencia-de-movilidad-urbana-de-miraflores-genera-unas-250-denuncias-mensuales-por-infracciones-de-transito-a-traves-del-aplicativo-vipa/

Perú. Municipalidad Metropolitana de Lima. (s.f.). *Vecinos podrán reportar manejo inadecuado de residuos sólidos y mal estado de espacios públicos mediante aplicativo VIPA*. https://www.gob.pe/institucion/munilima/noticias/300917-vecinos-podran-reportar-manejo-inadecuado-de-residuos-solidos-y-mal-estado-de-espacios-publicos-mediante-aplicativo-vipa

Rakhimzhanov, D., Belginova, S. y Yedilkhan, D. (2025). Automated classification of public transport complaints via text mining using LLMs and embeddings. *Information*, *16*(8), 644. https://doi.org/10.3390/info16080644

Ramírez, S. (2025, 10 de noviembre). Baches eternos en Lima: los 15 puntos más críticos reportados por usuarios, algunos con hasta 10 años de deterioro. *El Comercio*. https://elcomercio.pe/lima/baches-eternos-en-lima-los-15-puntos-mas-criticos-reportados-por-usuarios-algunos-con-hasta-10-anos-de-deterioro-tlcnota-noticia/
