<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-black?style=flat&logo=next.js&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white" />
  <img alt="JWT" src="https://img.shields.io/badge/JWT-black?style=flat&logo=jsonwebtokens&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white" />
</p>

# PRE_TESIS — Proyecto FixMyCity

**Portafolio de pre-tesis — 5.º ciclo, Diseño y Desarrollo de Software, TECSUP, 2026-2.**

Autores: Oscar Olano · Rony Quintana · [Repositorio](https://github.com/oscarjscom/PRE_TESIS)

Aplicación web con inteligencia artificial para clasificar y priorizar reportes ciudadanos de infraestructura urbana en la Municipalidad Distrital de Ate (inspirada en [FixMyStreet](https://www.fixmystreet.com/)). Al escalar, se ofrecerá a otros distritos de Lima.

> Repositorio **privado**. No compartir fuera del equipo.

---

## Contenido

- [Qué hace](#qué-hace)
- [Recorrido de la app](#recorrido-de-la-app)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Equipo](#equipo)

## Qué hace

El vecino reporta un problema urbano (bache, poste malogrado, basura, fuga de agua) con foto y ubicación. La municipalidad lo recibe clasificado y priorizado por IA, y le da seguimiento. El vecino ve el estado de su reclamo de forma pública y transparente.

## Recorrido de la app

![Recorrido de la app FixMyCity: portada, vista ciudadano, mapa público de Ate, panel municipal con clasificación IA, cola de prioridad y analíticas](fixmycity-peru/docs/recorrido-app.gif)

## Estructura del repositorio

| Carpeta / archivo | Contenido |
|---|---|
| [`fixmycity-app/`](fixmycity-app/) | **Sistema real** (no maqueta): backend Express + Supabase y frontend Next.js, conectados por API REST con JWT. Ver su [README](fixmycity-app/README.md) — incluye `docker compose up --build` para levantar ambos juntos. |
| [`fixmycity-peru/`](fixmycity-peru/) | Prototipo visual de referencia (React + TanStack, mapa con Leaflet, panel municipal con clasificación simulada). Sin relación de código con `fixmycity-app/`. Para correrlo: `cd fixmycity-peru`, `npm install` y `npm run dev`. |
| [`PROYECTO.md`](PROYECTO.md) | Todo el proyecto en un solo documento: qué pide el curso (cronograma, notas, rúbrica, APA) + plan semana por semana + avance del prototipo. |
| [`Capitulo_1_FixMyCity.docx`](Capitulo_1_FixMyCity.docx) | Capítulo 1 en Word, con el formato del manual APA de TECSUP (entrega de la semana 6). |

## Equipo

- Olano Paniora Oscar
- Quintana Llanque Rony Jhostin
