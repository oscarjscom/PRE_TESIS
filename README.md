# PRE_TESIS — Pre-Proyecto de Aplicación

Repositorio del proyecto de pre-tesis (5.º ciclo, Diseño y Desarrollo de Software — TECSUP, 2026-2).

**Proyecto: FixMyCity** — aplicación web con inteligencia artificial para clasificar y priorizar reportes ciudadanos de infraestructura urbana en la Municipalidad Distrital de Ate (inspirada en [FixMyStreet](https://www.fixmystreet.com/)). Al escalar, se ofrecerá a otros distritos de Lima.

## Qué hace
El vecino reporta un problema urbano (bache, poste malogrado, basura, fuga de agua) con foto y ubicación. La municipalidad lo recibe clasificado y priorizado por IA, y le da seguimiento. El vecino ve el estado de su reclamo de forma pública y transparente.

## Recorrido de la app

![Recorrido de la app FixMyCity: portada, vista ciudadano, mapa público de Ate, panel municipal con clasificación IA, cola de prioridad y analíticas](fixmycity-peru/docs/recorrido-app.gif)

## Integrantes
- Olano Paniora Oscar
- Quintana Llanque Rony Jhostin

## Contenido del repositorio

1. [`Capitulo_1_FixMyCity.docx`](Capitulo_1_FixMyCity.docx) — Capítulo 1 en Word, con el formato del manual APA de TECSUP (entrega de la semana 6).
2. [`PROYECTO.md`](PROYECTO.md) — todo el proyecto en un solo documento: qué pide el curso (cronograma, notas, rúbrica, APA) + nuestro plan semana por semana + avance del prototipo.
3. [`fixmycity-peru/`](fixmycity-peru/) — código y diseño de la app (React + TanStack, mapa con Leaflet, panel municipal con clasificación IA). El código de la app vive solo en este repositorio. Para correrla: `cd fixmycity-peru`, `npm install` y `npm run dev`.
4. [`fixmycity-app/`](fixmycity-app/) — sistema real (no maqueta): backend Express + Supabase y frontend Next.js conectados por API REST con JWT. `fixmycity-peru/` queda solo como prototipo visual de referencia, sin relación de código con esto. Para correrlo, ver [`fixmycity-app/README.md`](fixmycity-app/README.md) (incluye `docker compose up --build` para levantar ambos juntos).

> Repositorio **privado**. No compartir fuera del equipo.
