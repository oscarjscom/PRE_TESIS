# Seguimiento del Proyecto — Pre-Tesis

> Bitácora viva del proyecto. Aquí registramos **todo lo que avanzamos**: decisiones,
> tareas, entregables y estado por semana. Se actualiza en cada asesoría.
> **Este documento se comparte con el compañero de grupo.**
> Documento del proyecto: [PROYECTO.md](PROYECTO.md)

**Última actualización:** 2026-08-27 (Semana 2)

### 📌 Convención de registro (leer antes de escribir)
Cada avance se anota con **fecha (AAAA-MM-DD)** y **autor** (quién lo hizo).
Autores posibles:
- **Oscar** (Olano Paniora Oscar) — Integrante 1
- **Rony** (Quintana Llanque Rony Jhostin) — Integrante 2
- **Asesor (Claude)** — apoyo/asesoría

Todo cambio nuevo se apunta también en el **Registro de cambios** (sección 7).

---

## 0. Datos del proyecto

| Campo | Valor |
|---|---|
| Título del proyecto | FixMyCity — Plataforma de reclamos y seguimiento ciudadano para municipalidades |
| Idea / problema que resuelve | El vecino reporta un problema urbano (bache, poste malogrado, basura, fuga de agua, etc.) con foto y ubicación; la IA lo clasifica y prioriza; la municipalidad le da seguimiento; el vecino ve el estado de forma pública (Recibido / En proceso / Resuelto / Vencido) |
| Línea de titulación | **StartUp** (decidido, DEFINITIVO ✅) |
| Referente / inspiración | [FixMyStreet](https://www.fixmystreet.com/) (Reino Unido) — se construye una versión similar, adaptada y escalable para Perú, empezando por municipalidades |
| Enfoque | Producto **SaaS multi-cliente (GovTech)**: una sola plataforma que se vende a distintas municipalidades (personalizable por logo/datos). Dato real: solo 199 de 1,891 municipalidades del Perú tienen algo digital / solo 30% tiene mesa de partes virtual (fuente: ComexPerú / indicadores.digital.gob.pe, 2026) |
| Sector objetivo | Municipalidades distritales/provinciales del Perú |
| Nombre de la app | **FixMyCity** (decidido) |
| Área / temática | Desarrollo de Software / IA aplicada |
| Integrante 1 | Olano Paniora Oscar (oscarolano15@gmail.com) |
| Integrante 2 | Quintana Llanque Rony Jhostin |
| N.º de grupo (GXX) | *(por confirmar)* |
| Jefa de Departamento | Ingrid Ccoyllo |
| Stack tecnológica | *(por definir según la idea)* |
| Metodología de desarrollo | *(por definir)* |
| Asesor asignado | *(por confirmar)* |

---

## 1. Estado general (semáforo)

| Entregable | Semana | Estado |
|---|---|---|
| Aprobación del proyecto + línea de titulación | 3 | 🔴 Pendiente |
| E1 — Capítulo 1 + 50% prototipo Figma | 6 | 🔴 Pendiente |
| E2 — Capítulo 2 + 100% prototipo + 50% SW | 9 | 🔴 Pendiente |
| 3.er informe — Capítulo 3 (1 perfil 100%) | 11 | 🔴 Pendiente |
| Pre-sustentación (E3) | 12 | 🔴 Pendiente |
| Sustentación final (E4) | 16 | 🔴 Pendiente |

🔴 Pendiente · 🟡 En progreso · 🟢 Terminado

---

## 2. Tareas abiertas (lo próximo)

- [ ] El usuario pasa **su idea** de proyecto.
- [ ] Analizar la idea (línea de titulación + área + encaje con rúbrica).
- [ ] Revisar/llenar el **Plan de proyecto** (documento de semana 3).
- [ ] Definir **stack tecnológica** y **metodología**.
- [ ] Confirmar integrante 2 y número de grupo.
- [ ] Conseguir el **PDF completo de APA** (falta Cap. III y IV — formato editorial).
- [ ] Verificar el **5.º curso** y el prefijo del código `PFC_2026?_GXX`.

---

## 3. Decisiones tomadas

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-08-27 | Carpeta de trabajo `J:\pretesis` dedicada solo a la pre-tesis | Organización |
| — | *(aún sin decisiones de proyecto)* | — |

---

## 4. Bitácora por semana

### Semana 2 — 2026-08-27
- ✅ Leídos los documentos del profesor (PPTX) y el Manual APA TECSUP. — *Asesor (Claude), 2026-08-27*
- ✅ Generado el informe de análisis: qué pide el proyecto, cronograma, notas, rúbrica, APA. — *Asesor (Claude), 2026-08-27*
- ✅ Confirmado que el proyecto es **documentación + aplicativo** (Figma + código funcional). — *Asesor (Claude), 2026-08-27*
- ✅ Confirmado que **no exige lenguaje específico**; herramientas obligatorias: Figma, MS Project, PDF final, una metodología. — *Asesor (Claude), 2026-08-27*
- ⏳ En espera de la idea del usuario para arrancar el Plan de proyecto (semana 3).

### Semana 2 (cont.) — 2026-08-27 — Idea y revisión del plan
- ✅ Idea definida: plataforma de diagnóstico + modernización de software legado (Java) con IA para PYMEs. — *Oscar, 2026-08-27*
- ✅ Confirmado enfoque en **un solo lenguaje (Java)** este ciclo; escalar a otros en 6.º ciclo (sugerencia de un conocido de Oscar). — *Oscar, 2026-08-27*
- ✅ Investigación de mercado: existen piezas (SonarQube, CAST, CodeScene, IBM watsonx, Amazon Q) pero no un producto enfocado en PYMEs con lenguaje de negocio + migración incremental. El ángulo es válido. — *Asesor (Claude), 2026-08-27*
- ✅ Revisado el Word `00 formato-plan de proyecto de aplicación.docx`; detectadas correcciones antes de enviar (ver sección 8). — *Asesor (Claude), 2026-08-27*
- [ ] Oscar decide el alcance MVP recomendado y corrige el Word.
- ✅ Repositorio privado en GitHub creado y subido: https://github.com/oscarjscom/PRE_TESIS (rama `main`). — *Oscar, 2026-08-27*

### Semana 2 (cont.) — 2026-08-28 — Definición del proyecto
- ✅ Decidido: se continúa con la **app de diagnóstico de código legado**. — *Oscar, 2026-08-28*
- ✅ Línea de titulación: **StartUp**. — *Oscar, 2026-08-28*
- ✅ Enfoque acordado: el centro es **diagnosticar y guiar** (Índice de Riesgo + plan incremental en lenguaje de negocio); la IA solo **sugiere** modernización, no reescribe sola. Diferenciador vs SonarQube: público no técnico (dueño de empresa) + plan de acción + accesible. — *Asesor (Claude), 2026-08-28*
- ✅ Proyecto se construye **desde cero** (sin reutilizar código previo). — *Oscar, 2026-08-28*
- ✅ Confirmado modelo de negocio: producto **SaaS multi-cliente** (un solo motor, se vende a muchos clientes, con personalización básica tipo white-label como visión a futuro, no como requisito de código). — *Oscar / Asesor (Claude), 2026-08-28*
- [ ] Elaborar el **Business Model Canvas** completo (9 bloques) para la documentación StartUp.

### Semana 2 (cont.) — 2026-08-28 — CAMBIO DE PROYECTO: FixMyCity
- ⚠️ **Se reemplaza la idea de "Renova" (código legado) por FixMyCity.** Motivo: el profesor pidió que el proyecto resuelva un problema de industrias/sector real y concreto; se exploraron ~20 ideas (industria, agro, municipalidad, bomberos, etc.) con respaldo de fuentes reales, y se eligió esta por tener el hueco de mercado más grande y comprobado, ser más fácil de construir y explicar. — *Oscar, 2026-08-28*
- ✅ Nueva idea: **FixMyCity** — plataforma de reclamos y seguimiento ciudadano para municipalidades (vecino reporta con foto/ubicación → municipalidad clasifica y da seguimiento → vecino ve el estado). — *Oscar, 2026-08-28*
- ✅ Dato de mercado que respalda la idea: solo 199 de 1,891 municipalidades peruanas tienen algo digitalizado; solo 30% tiene mesa de partes virtual (fuentes: ComexPerú, indicadores.digital.gob.pe, 2026). — *Asesor (Claude), 2026-08-28*
- ✅ Investigado a fondo: modelo de negocio validado globalmente (SeeClickFix cobra $1,200-$20,000/año por municipalidad), sin competencia unificada en Perú (ni Lima la tiene), tendencia regional actual (Asu Reclamos, Paraguay, lanzada enero 2026). — *Asesor (Claude), 2026-08-28*
- ✅ Corregido el flujo de estados para que sea realista (no instantáneo): Recibido → En proceso → Resuelto/Vencido. Incorporado marco legal peruano (Ley 27444, TUPA, silencio administrativo) — un reporte de infraestructura no tiene plazo legal fijo, por eso se agrega alerta de "Vencido" como función de transparencia, no promesa de velocidad. — *Asesor (Claude), 2026-08-28*
- ✅ **DECISIÓN FINAL CONFIRMADA:** FixMyCity, inspirado en FixMyStreet.com, adaptado y escalable para Perú, empezando por municipalidades. — *Oscar, 2026-08-28*
- ✅ PLAN_DE_TRABAJO.md y README.md reescritos completos para FixMyCity (5 módulos: reporte ciudadano, panel municipal, clasificación IA, seguimiento de estado, mapa público). — *Asesor (Claude), 2026-08-28*
- [ ] Actualizar el Word del plan con FixMyCity (texto ya preparado, pendiente que Oscar lo pegue en el documento).
- [ ] Subir los cambios al repositorio (pendiente que Oscar lo pida).
- [ ] Elegir una municipalidad de referencia/piloto para el caso de estudio.
- [ ] Decidir **nombre** de la app.
- [ ] Corregir el Word del plan (campos cruzados + línea StartUp + Resultado 3 suavizado).

### Semana 3 — *(pendiente)* — Aprobación del proyecto
- [ ] Plan de proyecto de aplicación entregado y aprobado.
- [ ] Línea de titulación definida.

### Semana 4 — *(pendiente)*

### Semana 5 — *(pendiente)*

### Semana 6 — *(pendiente)* — E1: Capítulo 1 + 50% prototipo
- [ ] Capítulo 1 redactado.
- [ ] Prototipo Figma al 50%.

### Semana 7 — *(pendiente)*

### Semana 8 — *(pendiente)*

### Semana 9 — *(pendiente)* — E2: Capítulo 2 + 100% prototipo + 50% SW
- [ ] Capítulo 2 redactado.
- [ ] Prototipo Figma al 100%.
- [ ] Software al 50%.

### Semana 10 — *(pendiente)*

### Semana 11 — *(pendiente)* — 3.er informe: Capítulo 3
- [ ] Capítulo 3 (Aplicaciones) redactado.
- [ ] 1 perfil programado al 100%.

### Semana 12 — *(pendiente)* — Pre-sustentación (nota grupal)
- [ ] Capítulos 1, 2 y 3 al 100%.
- [ ] Prototipos 100% + 1 perfil programado 100%.
- [ ] Monografía + prototipo acabado (peso nota Teoría = 1).

### Semanas 13-15 — *(pendiente)* — Preparación de sustentación

### Semana 16 — *(pendiente)* — Sustentación final (nota individual)
- [ ] Exposición final.
- [ ] Video explicando la documentación y formato del PFC.
- [ ] Entrega final en PDF (`PFC_2026?_GXX.pdf`).

---

## 5. Registro de asesorías

| Fecha | Tema tratado | Acuerdos |
|---|---|---|
| 2026-08-27 | Lectura de documentos y análisis inicial | El usuario pasará su idea y el documento a llenar |

---

## 6. Enlaces y archivos del proyecto

- Documento del proyecto: `PROYECTO.md`
- *(prototipo Figma — pendiente)*
- *(cronograma MS Project — pendiente)*
- *(repositorio de código — pendiente)*

---

## 7. Registro de cambios (changelog)

Cada modificación del proyecto o de este documento se anota aquí: **fecha · autor · qué se hizo**.

| Fecha | Autor | Qué se hizo |
|---|---|---|
| 2026-08-27 | Asesor (Claude) | Creación del informe de análisis y del documento de seguimiento |
| 2026-08-27 | Asesor (Claude) | Añadida convención de registro (fecha + autor) para compartir con el compañero |
| 2026-08-27 | Oscar / Asesor (Claude) | Registrada la idea, nombres de integrantes, y análisis de mercado + revisión del Word del plan |
| 2026-08-27 | Oscar | Repositorio privado GitHub creado y primera subida (README, informe, seguimiento, .gitignore) |
| 2026-08-28 | Oscar / Asesor (Claude) | Definido el proyecto (app de código legado "Renova"), línea StartUp, enfoque diagnóstico |
| 2026-08-28 | Asesor (Claude) | Creado el plan de trabajo semana por semana (PLAN_DE_TRABAJO.md) con alcance MVP y reparto de roles (basado en Renova) |
| 2026-08-28 | Oscar | **Proyecto cambiado a FixMyCity** (reclamos ciudadanos para municipalidades), reemplaza a Renova. Pendiente: actualizar Word, informe y plan de trabajo con la nueva idea |
| 2026-08-28 | Oscar / Asesor (Claude) | **Decisión final confirmada.** Idea inspirada en FixMyStreet.com. Reescritos README.md y PLAN_DE_TRABAJO.md completos. Flujo de estados corregido con base legal peruana (Ley 27444, TUPA). Texto del Word preparado. |
| 2026-08-28 | Oscar | **Nombre final definitivo: FixMyCity.** Verificado sin presencia en Perú (más de 40 nombres evaluados en total durante el proceso: opciones en quechua, inglés, ruso/ucraniano, japonés e híbridos). Se eligió un nombre ya usado por apps del mismo rubro en otros países (Canadá, EE.UU.), pero inexistente en el mercado peruano. |
| 2026-09-02 | Oscar / Asesor (Claude) | Agregados 7 documentos oficiales del curso (Canvas → Material de Consulta) en `material_consulta/`: manual APA completo, plantilla SRS, ciclo de vida SDLC, método Scoring, plan de proyecto (formato oficial), versión anterior del PPTX (2025-1, solo referencia). Ampliado `INFORME_ANALISIS_PRETESIS.md` con formato editorial completo (Cap. III y IV de APA) y resumen de cada documento nuevo. |
| 2026-09-02 | Oscar | README.md reorganizado con mapa claro de la carpeta, para que Rony (compañero de grupo) pueda orientarse fácilmente al revisar el repositorio compartido. |
| 2026-09-02 | Oscar / Asesor (Claude) | Creado `CLAUDE.md` (instrucciones para Claude en el repo) — luego eliminado por decisión de Oscar. |
| 2026-09-02 | Oscar / Asesor (Claude) | Simplificada la carpeta: fusionados `INFORME_ANALISIS_PRETESIS.md` + `PLAN_DE_TRABAJO.md` en un solo archivo `PROYECTO.md` (Parte 1: qué exige el curso / Parte 2: nuestro plan de trabajo). Ahora quedan solo 3 archivos: `README.md`, `PROYECTO.md`, `SEGUIMIENTO_PROYECTO.md`. |
| 2026-09-02 | Oscar | Word del plan (`material_consulta/00 formato-plan de proyecto de aplicación .docx`) llenado con el texto final de FixMyCity — verificado alineado con `PROYECTO.md` (línea StartUp, título, justificación, 4 resultados, responsables). Falta solo Asesor y Fecha, pendiente de Oscar antes de enviar. |
| 2026-09-02 | Oscar | Revisión de pendientes: confirmado que son **4 cursos** (no 5, corregido en `PROYECTO.md`). **Número de grupo:** aún no lo asigna el curso, pendiente de que lo comuniquen. **Municipalidad piloto/referencia:** aún por definir. **Método Scoring:** aún por aplicar (para justificar la elección del proyecto en el Cap. 1). |
| 2026-09-02 | Oscar / Asesor (Claude) | **Municipalidad piloto elegida: Ate, Lima** (Oscar y Rony la conocen bien). Investigado y agregado a `PROYECTO.md` (sección 2.5): Ate tiene "Vecino Digital" pero sin reporte foto+GPS+seguimiento de infraestructura (el vacío sigue vigente); diagnóstico real de basura en Ate; estadísticas Ipsos/Perú21 ago. 2026 (18% pistas/veredas, 9% alumbrado deficiente como problemas de Lima). Queda pendiente aplicar el **Método Scoring**. |
| 2026-09-02 | Oscar / Asesor (Claude) | **Aplicado el Método Scoring** (`PROYECTO.md` sección 2.6) para justificar formalmente la elección del proyecto: se comparó FixMyCity contra Renova, Detección de EPP y Mantenimiento Predictivo, con 5 criterios ponderados. **FixMyCity gana con score 159/171**, principalmente por viabilidad técnica y acceso real al caso de estudio (Ate). Lista la tabla para citar en el Capítulo 1. |

---

## 8. Revisión del Word del plan (antes de enviar al profesor)

Archivo: `00 formato-plan de proyecto de aplicación.docx`

**Lo que está bien:** justificación clara y bien redactada; los 4 resultados esperados son concretos y medibles.

**A corregir antes de enviar:**
1. **Campos "Línea de titulación" y "Título" parecen intercambiados.** El nombre de la plataforma debe ir en *Título*; en *Línea de titulación* debe ir una de las 4 oficiales (Empresa / StartUp / Business Model Canvas / **Investigación aplicada**). Recomendado: **Investigación aplicada** (hay caso de estudio y validación).
2. **Asesor:** el nombre del asesor está en blanco → completar cuando se asigne.
3. **Fecha:** en blanco → completar.
4. **[VERIFICAR alcance]** El Resultado 3 (IA que traduce Java a Spring Boot) es la parte más ambiciosa; conviene dejarlo como *prototipo/demo* para no prometer de más.
