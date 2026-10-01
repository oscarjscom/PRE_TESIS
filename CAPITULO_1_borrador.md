# Capítulo 1 — Borrador (FixMyCity)

> Primer borrador de trabajo para el Capítulo 1 de la monografía. Escrito en base a todo
> lo ya definido en `PROYECTO.md` (justificación, Scoring, caso de estudio Ate, referentes).
> **Falta:** pasarlo al formato editorial exacto del Cap. IV de APA (Word, márgenes 2.54cm,
> Arial/Times 12pt, interlineado doble, numeración) antes de entregarlo — esto es solo
> el contenido, no el formato final. Rony puede revisar/ajustar el tono y completar.
>
> La sección 1.1 es el mismo texto de "Justificación del tema" del Word del plan de proyecto
> (versión revisada el 2026-09-28, con cifras verificadas en sus fuentes originales).

---

## 1.1 Introducción

En la actualidad, la mayoría de las municipalidades del Perú presenta un rezago en su
transformación digital, lo que dificulta la gestión de los reportes ciudadanos sobre
infraestructura urbana (baches, veredas dañadas, alumbrado público, acumulación de basura,
entre otros). Por ejemplo, apenas 199 de las 1891 municipalidades del país tenían
implementado en 2024 el Sistema Único de Trámites, plataforma oficial administrada por la
Presidencia del Consejo de Ministros (ComexPerú, 2025). Lima Metropolitana, que agrupa 43
distritos, no es ajena a esta situación: el 60,5% de sus municipalidades distritales no
permitía presentar de forma digital las solicitudes de acceso a la información pública
(Panizo Arana, 2023), y en noviembre de 2025 un relevamiento periodístico basado en reportes
de vecinos identificó vías con más de diez años de deterioro sin atención, evidenció la
confusión sobre qué entidad es responsable de cada vía y recogió el testimonio de vecinos de
Ate que señalan que una calle del distrito no se remodela desde hace veinte años (Ramírez
Mendoza, 2025). En Ate, los vecinos reportan estos problemas por la central telefónica, la
mesa de partes o la oficina de fiscalización, sin un canal que registre la ubicación exacta
del problema ni permita seguir el estado del reporte. En consecuencia, los reportes suelen
gestionarse de forma manual o dispersa, lo que genera pérdida de información, falta de
seguimiento y baja transparencia hacia el vecino.

A nivel internacional, plataformas como FixMyStreet (Reino Unido) y SeeClickFix (Estados
Unidos) permiten reportar incidencias con fotografía y ubicación; la segunda se comercializa
a los gobiernos locales como software de gestión de solicitudes ciudadanas, lo que valida la
viabilidad de este modelo de negocio (CivicPlus, s.f.). En Lima, la aplicación VIPA, lanzada
en 2018 y adoptada por municipalidades como San Isidro, Miraflores y la Municipalidad
Metropolitana de Lima, permite a los ciudadanos denunciar mediante video infracciones en la
vía pública; aunque la Municipalidad de Lima incorporó categorías para reportar el mal estado
de pistas, veredas y parques, la aplicación está orientada principalmente a la fiscalización
de infracciones de tránsito (Municipalidad Metropolitana de Lima, s.f.). Este antecedente
demuestra que las municipalidades limeñas adoptan soluciones digitales de participación
vecinal; sin embargo, en ellas cada reporte es revisado manualmente por el personal municipal
y el vecino no cuenta con un seguimiento público del estado de su caso. Cabe precisar que
estos reportes se diferencian de los reclamos regulados por el Decreto Supremo N.º
007-2020-PCM (2020), orientados a la insatisfacción con la atención de la entidad, y de los
procedimientos del TUPA regulados por la Ley N.º 27444 (2001); a diferencia de ambos, que
tienen plazos legales definidos, los reportes de infraestructura urbana no cuentan con un
plazo legal fijo de atención, por lo que su seguimiento suele carecer de transparencia.

Ante esta problemática, se propone el desarrollo de **FixMyCity**, una aplicación web que
permita a los vecinos reportar incidencias urbanas con fotografía, ubicación y descripción, y
que mediante inteligencia artificial clasifique automáticamente el tipo de incidencia y le
asigne un nivel de urgencia al momento de su recepción, de modo que la municipalidad atienda
primero los casos más urgentes sin tener que revisar y clasificar cada reporte de forma
manual. Un formulario con una lista de categorías permitiría registrar el tipo de problema,
pero no determinar su urgencia, que depende de lo que el vecino describe: si ya ocurrió un
accidente, si el problema está frente a un colegio o un hospital, o si afecta una avenida
principal. Esa evaluación es la que la inteligencia artificial realiza de forma automática y
con un mismo criterio para todos los reportes. Un estudio reciente muestra que los modelos de
lenguaje pueden clasificar automáticamente reclamos ciudadanos redactados en texto libre,
como los referidos al transporte público (Rakhimzhanov et al., 2025), lo que respalda la
viabilidad técnica de este enfoque. La aplicación ofrecerá además un seguimiento público del
estado de cada reporte y alertas de reportes con demora prolongada. Se plantea como un
producto StartUp bajo un modelo de software como servicio (SaaS), escalable a los distritos
de Lima Metropolitana, comenzando por el municipio piloto de Ate. Según un estudio de 2025
sobre planes de gobierno digital, Ate es la única municipalidad analizada que reporta avances
oficiales en su plan, con un 92% de cumplimiento (Guerrero et al., 2025); sin embargo, su
plataforma Vecino Digital no incluye el reporte georreferenciado de incidencias de
infraestructura (Municipalidad Distrital de Ate, s.f.).

## 1.2 Planteamiento del problema

### 1.2.1 Descripción de la realidad problemática
[Rony: desarrollar 1-2 párrafos adicionales aquí describiendo el contexto específico de Ate
—usar el diagnóstico de basura y las estadísticas de Ipsos/Perú21 que ya tenemos en
`PROYECTO.md` sección 2.5—, y cómo el vecino experimenta hoy el problema (sin canal claro
para reportar, reportes que se pierden, falta de transparencia).]

### 1.2.2 Formulación del problema
¿En qué medida una aplicación web de reportes ciudadanos, que clasifique y priorice
automáticamente las incidencias mediante inteligencia artificial, puede mejorar la gestión y
la transparencia de los reportes de infraestructura urbana en las municipalidades de Lima,
tomando como caso de estudio la Municipalidad Distrital de Ate?

## 1.3 Objetivos

### 1.3.1 Objetivo general
Desarrollar FixMyCity, una aplicación web StartUp de tipo SaaS que permita a los ciudadanos
reportar incidencias de infraestructura urbana, y que mediante inteligencia artificial
clasifique automáticamente el tipo de incidencia y le asigne un nivel de urgencia, para que
las municipalidades de Lima las gestionen de forma priorizada y transparente, validada
mediante un caso de estudio en la Municipalidad Distrital de Ate.

### 1.3.2 Objetivos específicos
1. Desarrollar un módulo ciudadano que permita reportar una incidencia urbana mediante
   fotografía, geolocalización y descripción en texto libre, sin que el vecino deba
   seleccionar la categoría, y consultar el estado de sus reportes.
2. Desarrollar un módulo de gestión municipal que centralice los reportes en un panel
   administrativo, con asignación, seguimiento de estado y una cola de atención ordenada
   según el nivel de urgencia asignado por la inteligencia artificial.
3. Desarrollar un motor de inteligencia artificial que, a partir de la descripción del
   reporte, clasifique automáticamente el tipo de incidencia y le asigne un nivel de urgencia
   según criterios definidos: riesgo para la integridad de las personas, cercanía a lugares
   sensibles mencionados en el reporte (colegios, hospitales, paraderos), tipo de vía afectada
   y magnitud del problema descrito.
4. Validar la aplicación mediante un caso de estudio en la Municipalidad Distrital de Ate,
   midiendo el porcentaje de coincidencia entre la categoría y el nivel de urgencia asignados
   por la inteligencia artificial y los asignados manualmente a un mismo conjunto de reportes
   de prueba, así como la usabilidad de la aplicación con vecinos del distrito.

## 1.4 Justificación

### 1.4.1 Justificación tecnológica
El proyecto emplea inteligencia artificial para automatizar la clasificación y priorización
de los reportes —tarea que, hecha manualmente sobre un alto volumen de reportes, es lenta e
inconsistente—, apoyándose en la capacidad demostrada de los modelos de lenguaje para
clasificar reclamos redactados en texto libre (Rakhimzhanov et al., 2025). Además, usa un
modelo de datos geoespaciales (ubicación exacta de cada reporte, mapa público por sector)
poco explotado aún en las plataformas municipales peruanas.

### 1.4.2 Justificación económica / de negocio
FixMyCity se plantea como un producto StartUp bajo modelo SaaS: un solo desarrollo,
vendible por suscripción a los distritos de Lima Metropolitana. El modelo está validado
internacionalmente —SeeClickFix se comercializa a los gobiernos locales como software de
gestión de solicitudes ciudadanas (CivicPlus, s.f.)— y localmente, ya que municipalidades
como San Isidro, Miraflores y la Municipalidad Metropolitana de Lima adoptaron la aplicación
VIPA (Municipalidad Metropolitana de Lima, s.f.), lo que demuestra la disposición de las
entidades municipales limeñas a incorporar este tipo de soluciones.

### 1.4.3 Justificación social
El rezago digital de las municipalidades hace que los reportes de infraestructura se
gestionen por canales manuales o informales, sin seguimiento para el vecino (ComexPerú, 2025;
Panizo Arana, 2023). FixMyCity da al ciudadano una vía transparente y con seguimiento real
para hacer escuchar sus reportes, y mejora la capacidad de respuesta de la municipalidad ante
problemas que afectan la seguridad y calidad de vida del vecino (pistas y veredas en mal
estado citadas como problema principal por el 18% de limeños; alumbrado deficiente, por el
9%, según Ipsos/Perú21, agosto 2026).

## 1.5 Alcances y limitaciones

**Alcances:**
- La aplicación cubrirá el registro, clasificación, priorización y seguimiento de reportes
  de infraestructura urbana (baches, veredas, alumbrado, basura, fugas de agua).
- Se construirá un perfil completo y funcional: el del ciudadano/vecino.
- El panel de gestión municipal se desarrollará como prototipo funcional parcial.
- La validación se realizará mediante caso de estudio con datos públicos de la Municipalidad
  de Ate; no implica un convenio formal de implementación con dicha entidad.

**Limitaciones:**
- No se garantiza un tiempo de resolución de los reportes, dado que los reportes de
  infraestructura no cuentan con plazo legal fijo (a diferencia de trámites TUPA); la
  aplicación aborda esto mediante transparencia (estado "Vencido"), no mediante promesa de
  velocidad.
- La inteligencia artificial clasifica a partir de la descripción en texto; no analiza la
  fotografía adjunta.
- La inteligencia artificial apoya la clasificación y priorización; no reemplaza la decisión
  final del personal municipal.
- El alcance del proyecto corresponde a un prototipo académico (pre-tesis), no a una
  implementación productiva desplegada en producción.

## 1.6 Justificación de la metodología / selección del proyecto

Se aplicó el **Método Scoring** (suma ponderada) para justificar formalmente la elección de
FixMyCity frente a otras tres alternativas evaluadas: una plataforma de diagnóstico de riesgo
de código legado (Renova), un sistema de detección de EPP con IA para seguridad industrial, y
un sistema de mantenimiento predictivo de maquinaria. Evaluados 5 criterios ponderados
(innovación, viabilidad técnica, alineación con la rúbrica de sustentación, acceso a un caso
de estudio real, y facilidad de explicar el proyecto), FixMyCity obtuvo el mayor puntaje
(159 de 171 posibles), principalmente por su viabilidad técnica para un equipo de 2 personas
en el tiempo disponible y por el acceso real a un caso de estudio (Ate). El detalle completo
de la tabla de evaluación se encuentra en `PROYECTO.md`, sección 2.6, y debe incluirse en este
capítulo como Tabla 1, siguiendo el formato APA (numeración, título en cursiva, fuente propia).

---

## Referencias (borrador, formato APA — completar/verificar antes de entregar)

CivicPlus. (s.f.). *311 CRM request management software for government*. https://www.civicplus.com/seeclickfix-311-crm/

ComexPerú. (2025, 26 de septiembre). Transformación digital del Gobierno: retos y compromisos no atendidos. *Semanario ComexPerú*, (1274). https://www.comexperu.org.pe/articulo/transformacion-digital-del-gobierno-retos-y-compromisos-no-atendidos

Decreto Supremo N.º 007-2020-PCM. (2020, 17 de enero). *Decreto Supremo que establece disposiciones para la gestión de reclamos en las entidades de la Administración Pública*. Diario Oficial El Peruano.

Guerrero, O. L., Medina Marchena, A., & Paiva Ayala, W. R. (2025). Políticas de transformación digital: planes de gobierno digital en las regiones de la costa peruana y Cajamarca. *Telos: Revista de Estudios Interdisciplinarios en Ciencias Sociales, 27*(3), 855-866.

Ipsos Perú. (2026, agosto). *Problemas de Lima — Encuesta Perú21*. https://www.ipsos.com/es-pe/problemas-de-lima-encuesta-peru21-ipsos-agosto-2026

Ley N.º 27444. (2001). *Ley del Procedimiento Administrativo General*. Congreso de la República del Perú.

Municipalidad Distrital de Ate. (s.f.). *Vecino Digital*. https://www.muniate.gob.pe/vecino-digital/

Municipalidad Metropolitana de Lima. (s.f.). *Vecinos podrán reportar manejo inadecuado de residuos sólidos y mal estado de espacios públicos mediante aplicativo VIPA*. https://www.gob.pe/institucion/munilima/noticias/300917-vecinos-podran-reportar-manejo-inadecuado-de-residuos-solidos-y-mal-estado-de-espacios-publicos-mediante-aplicativo-vipa

Panizo Arana, M. (2023, 23 de septiembre). Más del 60% de municipios no tienen plataformas virtuales de acceso a la información pública operativas. *El Comercio*. https://elcomercio.pe/lima/sucesos/mas-del-60-de-municipios-no-tienen-plataformas-virtuales-de-acceso-a-la-informacion-publica-operativas-informe-formularios-digitales-municipalidades-alcaldes-noticia/

Programa Presupuestal Concertado de Ate. (s.f.). *Diagnóstico sobre la basura y el desorden en el distrito de Ate*. https://ppcate.org.pe/diagnostico-basura.html

Rakhimzhanov, D., Belginova, S., & Yedilkhan, D. (2025). Automated classification of public transport complaints via text mining using LLMs and embeddings. *Information, 16*(8), 644. https://doi.org/10.3390/info16080644

Ramírez Mendoza, S. (2025, 10 de noviembre). Baches eternos en Lima: los 15 puntos más críticos reportados por usuarios, algunos con hasta 10 años de deterioro. *El Comercio*. https://elcomercio.pe/lima/baches-eternos-en-lima-los-15-puntos-mas-criticos-reportados-por-usuarios-algunos-con-hasta-10-anos-de-deterioro-tlcnota-noticia/

> ⚠️ Pendientes antes de entregar:
> - Verificar contra el manual APA TECSUP (`material_consulta/`) la sangría francesa, el orden
>   alfabético y el formato de normas legales.
> - Confirmar la fecha de la noticia de VIPA en gob.pe (figura como "s.f." porque no se pudo
>   leer la página).
> - Confirmar con Oscar que los canales de Ate descritos (central telefónica, mesa de partes,
>   oficina de fiscalización) son los que usan hoy los vecinos.
> - Se retiraron de esta versión: el dato "30% con mesa de partes virtual" (no se encontró
>   fuente) y el rango de precios de SeeClickFix (US$ 1,200–20,000, sin fuente verificable).
