# Capítulo 1 — Borrador (FixMyCity)

> Primer borrador de trabajo para el Capítulo 1 de la monografía. Escrito en base a todo
> lo ya definido en `PROYECTO.md` (justificación, Scoring, caso de estudio Ate, referentes).
> **Falta:** pasarlo al formato editorial exacto del Cap. IV de APA (Word, márgenes 2.54cm,
> Arial/Times 12pt, interlineado doble, numeración) antes de entregarlo — esto es solo
> el contenido, no el formato final. Rony puede revisar/ajustar el tono y completar.

---

## 1.1 Introducción

En la actualidad, la gran mayoría de las municipalidades del Perú no cuenta con canales
digitales adecuados para la gestión de reclamos ciudadanos relacionados con infraestructura
urbana: baches, veredas dañadas, alumbrado público deficiente y acumulación de basura, entre
otros. Según cifras del Gobierno Digital del Perú, únicamente 199 de las 1,891 municipalidades
del país implementaron sistemas digitales durante el año 2024, y solo el 30% cuenta con una
mesa de partes virtual (indicadores.digital.gob.pe, 2026). Como consecuencia, los reclamos
ciudadanos suelen gestionarse de forma manual y dispersa —llamadas telefónicas, papel,
publicaciones informales en redes sociales—, lo que genera pérdida de información, ausencia
de seguimiento y baja transparencia hacia el vecino.

Esta problemática no es exclusiva del Perú. Experiencias internacionales como FixMyStreet
(Reino Unido) y SeeClickFix (Estados Unidos) han demostrado que es posible resolverla mediante
una plataforma digital que permita al ciudadano reportar incidencias con fotografía y
ubicación geográfica, y a la municipalidad gestionarlas de forma centralizada y transparente.
El modelo de negocio de estas plataformas está validado: SeeClickFix, por ejemplo, cobra entre
US$ 1,200 y US$ 20,000 anuales por municipalidad según su tamaño (gov.seeclickfix.com, 2009).
En la región, Paraguay lanzó en enero de 2026 una plataforma similar, "Asu Reclamos", para la
ciudad de Asunción, lo que evidencia que se trata de una necesidad vigente y de tendencia
actual en Latinoamérica.

Cabe precisar que, a diferencia de los procedimientos administrativos regulados por el Texto
Único de Procedimientos Administrativos (TUPA) y la Ley N.º 27444 —que establecen plazos
legales definidos y la figura del silencio administrativo—, los reportes de infraestructura
urbana no cuentan con un plazo legal fijo de atención, por lo que su seguimiento suele carecer
de transparencia para el ciudadano.

Ante esta problemática, el presente proyecto propone el desarrollo de **FixMyCity**, una
plataforma que permite a los vecinos reportar incidencias urbanas de forma sencilla, a las
municipalidades gestionarlas de forma priorizada mediante inteligencia artificial, y a ambas
partes contar con un seguimiento transparente del estado de cada reclamo, incluyendo alertas
de reclamos con demora prolongada. Se plantea como un producto de tipo StartUp, bajo un
modelo de software como servicio (SaaS), escalable a distintas municipalidades del país,
comenzando por un municipio piloto: la Municipalidad Distrital de Ate, Lima.

## 1.2 Planteamiento del problema

### 1.2.1 Descripción de la realidad problemática
[Rony: desarrollar 1-2 párrafos adicionales aquí describiendo el contexto específico de Ate
—usar el diagnóstico de basura y las estadísticas de Ipsos/Perú21 que ya tenemos en
`PROYECTO.md` sección 2.5—, y cómo el vecino experimenta hoy el problema (sin canal claro
para reportar, reclamos que se pierden, falta de transparencia).]

### 1.2.2 Formulación del problema
¿En qué medida el desarrollo de una plataforma digital de reportes ciudadanos, asistida por
inteligencia artificial, puede mejorar la gestión y transparencia de los reclamos de
infraestructura urbana en las municipalidades del Perú, tomando como caso de estudio la
Municipalidad Distrital de Ate?

## 1.3 Objetivos

### 1.3.1 Objetivo general
Desarrollar FixMyCity, una plataforma StartUp de tipo SaaS que permita a los ciudadanos
reportar incidencias de infraestructura urbana y a las municipalidades gestionarlas de forma
priorizada y transparente mediante inteligencia artificial, validada mediante un caso de
estudio en la Municipalidad Distrital de Ate.

### 1.3.2 Objetivos específicos
1. Diseñar un módulo de registro de reclamos ciudadanos que permita reportar una incidencia
   urbana mediante fotografía, geolocalización y descripción del problema.
2. Diseñar un módulo de gestión municipal que centralice los reclamos en un panel
   administrativo, con asignación y seguimiento de estado.
3. Desarrollar un motor de clasificación y priorización basado en inteligencia artificial que
   categorice automáticamente el tipo de incidencia y le asigne un nivel de urgencia.
4. Validar el modelo propuesto mediante un caso de estudio aplicado a la Municipalidad
   Distrital de Ate, evaluando la usabilidad de la plataforma y la efectividad de la
   clasificación automática frente a una revisión manual.

## 1.4 Justificación

### 1.4.1 Justificación tecnológica
El proyecto emplea inteligencia artificial para automatizar la clasificación y priorización
de reclamos —tarea que, hecha manualmente sobre un alto volumen de reportes, es lenta e
inconsistente—, y usa un modelo de datos geoespaciales (ubicación, mapa de calor por zona)
poco explotado aún en plataformas municipales peruanas.

### 1.4.2 Justificación económica / de negocio
FixMyCity se plantea como un producto StartUp bajo modelo SaaS: un solo desarrollo,
vendible por suscripción a cualquiera de las 1,891 municipalidades del país. El modelo está
validado internacionalmente (SeeClickFix factura entre US$ 1,200 y US$ 20,000 anuales por
municipalidad), lo que demuestra la disposición real de pago de entidades gubernamentales
por este tipo de solución.

### 1.4.3 Justificación social
Solo 199 de 1,891 municipalidades peruanas cuentan con algún sistema digital, y la mayoría
de reclamos de infraestructura se pierden en canales informales. FixMyCity da al ciudadano
una vía transparente y con seguimiento real para hacer escuchar sus reclamos, y mejora la
capacidad de respuesta de la municipalidad ante problemas que afectan la seguridad y calidad
de vida del vecino (pistas y veredas en mal estado citadas como problema principal por el 18%
de limeños; alumbrado deficiente, por el 9%, según Ipsos/Perú21, agosto 2026).

## 1.5 Alcances y limitaciones

**Alcances:**
- La plataforma cubrirá el registro, clasificación, priorización y seguimiento de reclamos
  de infraestructura urbana (baches, veredas, alumbrado, basura, fugas de agua).
- Se construirá un perfil completo y funcional: el del ciudadano/vecino.
- El panel de gestión municipal se desarrollará como prototipo funcional parcial.
- La validación se realizará mediante caso de estudio con datos públicos de la Municipalidad
  de Ate; no implica un convenio formal de implementación con dicha entidad.

**Limitaciones:**
- No se garantiza un tiempo de resolución de reclamos, dado que los reportes de infraestructura
  no cuentan con plazo legal fijo (a diferencia de trámites TUPA); la plataforma aborda esto
  mediante transparencia (estado "Vencido"), no mediante promesa de velocidad.
- El asistente de inteligencia artificial apoya la clasificación y priorización; no reemplaza
  la decisión final del personal municipal.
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

indicadores.digital.gob.pe. (2026). *Reporte de avances en gobierno y transformación digital*. Plataforma del Estado Peruano. https://indicadores.digital.gob.pe/

SeeClickFix. (2009). *SeeClickFix and Respect to FixMyStreet*. https://gov.seeclickfix.com/2009/06/26/seeclickfix-and-respect-to-fixmystreet/

Diario HOY. (2026, 22 de enero). *Lanzan la app "Asu Reclamos" para que ciudadanos reporten denuncias o quejas vecinales*. https://www.hoy.com.py/nacionales/2026/01/22/lanzan-la-app-asu-reclamos-para-que-ciudadanos-reporten-denuncias-o-quejas-vecinales

Ley N.º 27444. (2001). *Ley del Procedimiento Administrativo General*. Congreso de la República del Perú.

Ipsos Perú. (2026, agosto). *Problemas de Lima — Encuesta Perú21*. https://www.ipsos.com/es-pe/problemas-de-lima-encuesta-peru21-ipsos-agosto-2026

Programa Presupuestal Concertado de Ate. (s.f.). *Diagnóstico sobre la basura y el desorden en el distrito de Ate*. https://ppcate.org.pe/diagnostico-basura.html

Municipalidad Distrital de Ate. (s.f.). *Vecino Digital*. https://www.muniate.gob.pe/vecino-digital/

> ⚠️ Nota: estas referencias están en formato preliminar. Antes de entregar, verificar cada
> una contra las reglas exactas del manual APA TECSUP (`material_consulta/MANUAL ADAPTADO Y
> ACTUALIZADO NORMAS APA 2022-CORREGIDO (1).pdf`) — especialmente sangría francesa, orden
> alfabético, y si corresponde autor institucional vs. "s.f.".
