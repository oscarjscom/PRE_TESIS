<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-black?style=flat&logo=next.js&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white" />
  <img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white" />
  <img alt="JWT" src="https://img.shields.io/badge/JWT-black?style=flat&logo=jsonwebtokens&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-black?style=flat&logo=vercel&logoColor=white" />
</p>

# PRE_TESIS — Proyecto FixMyCity

**Portafolio de pre-tesis — 5.º ciclo, Diseño y Desarrollo de Software, TECSUP, 2026-2.**

Autores: Oscar Olano · Rony Quintana · [Repositorio](https://github.com/oscarjscom/PRE_TESIS)

Aplicación web con inteligencia artificial para clasificar y priorizar reportes ciudadanos de infraestructura urbana en la Municipalidad Distrital de Ate (inspirada en [FixMyStreet](https://www.fixmystreet.com/)). Al escalar, se ofrecerá a otros distritos de Lima.

### 🌐 Pruébala en línea: **[fixmycity-ate.vercel.app](https://fixmycity-ate.vercel.app)**

La versión publicada está conectada a la base de datos real (API en Vercel + Supabase), no es una demostración: puedes crear tu cuenta de vecino y reportar.

> Repositorio público de la pre-tesis del curso (TECSUP, 2026-2). Las claves y datos sensibles no se guardan en el repositorio.

---

## Contenido

- [Qué hace](#qué-hace)
- [Recorrido de la app](#recorrido-de-la-app)
- [Pantallas](#pantallas)
- [Cómo está hecha](#cómo-está-hecha)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Cómo correrla en tu PC](#cómo-correrla-en-tu-pc)
- [Equipo](#equipo)

## Qué hace

El vecino reporta un problema urbano (bache, vereda rota, poste apagado, basura, fuga de agua) con foto y ubicación. La municipalidad lo recibe clasificado y priorizado, y le da seguimiento. El vecino ve el estado de su reporte de forma pública y transparente.

**Para el vecino**

- **Reportar en 3 pasos** (ubicación → problema → foto y envío), con el punto marcado por GPS en un mapa oscuro donde aparecen los reportes cercanos, para no repetir uno que ya existe.
- **Botones por tipo de problema** (pista, vereda, escalera, luz, basura, agua) y una vista previa de cómo aparecerá su reporte en el mapa; la categoría y la urgencia las sugiere el clasificador a partir de lo que escribe.
- **Mis reportes**: todos sus reportes con buscador, filtro por estado y un aviso con número cuando hay novedades.
- **Seguimiento** de cada reporte (Recibido → En proceso → Resuelto), con los avances que escribe la municipalidad.
- **Cuenta verificada con DNI (RENIEC)**, perfil y notificaciones.

**Para la municipalidad**

- **Bandeja** con todos los expedientes, filtros, cambio de estado y notas de avance para el vecino.
- **Mapa** de los reportes del distrito, con leyenda por tipo y estado.
- **Cola de prioridad** ordenada por urgencia, **analíticas** y **configuración** del panel.

## Recorrido de la app

![Recorrido de la app FixMyCity: inicio, reporte del vecino en 3 pasos con mapa, Mis reportes, seguimiento, ingreso municipal, bandeja, mapa municipal, cola de prioridad y analíticas](fixmycity-app/docs/recorrido-app.webp)

## Pantallas

| Vecino | Municipalidad |
|---|---|
| ![Reportar un problema: ubicación con el mapa oscuro](fixmycity-app/web/public/images/inicio/paso-1-ubicacion.jpg) | ![Bandeja de reportes del panel municipal](fixmycity-app/web/public/images/inicio/paso-3-municipalidad.jpg) |
| ![Foto y envío del reporte](fixmycity-app/web/public/images/inicio/paso-2-reporte.jpg) | ![Detalle y seguimiento de un reporte](fixmycity-app/web/public/images/inicio/paso-4-seguimiento.jpg) |

## Cómo está hecha

```
Next.js (web)  --HTTP + JWT-->  Express (api)  -->  Supabase (Postgres)
   Vercel                          Vercel
```

- **Frontend** (`fixmycity-app/web`): Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 4, Leaflet (mapas), Recharts (gráficos) y Motion (animaciones).
- **Backend** (`fixmycity-app/api`): Node + Express con autenticación propia por JWT, verificación de DNI con RENIEC y acceso a Supabase solo desde el servidor. La API clasifica y prioriza cada reporte, deriva a la entidad responsable, marca los vencidos y avisa por correo al personal.
- El frontend **nunca** habla directo con la base de datos: todo pasa por la API.

## Estructura del repositorio

| Carpeta / archivo | Contenido |
|---|---|
| [`fixmycity-app/`](fixmycity-app/) | **Sistema real**: frontend Next.js (`web/`), backend Express (`api/`) y esquema de la base de datos (`db/`). Ver su [README](fixmycity-app/README.md): endpoints, variables de entorno y `docker compose up --build`. |
| [`fixmycity-app/web/`](fixmycity-app/web/) | Frontend: inicio de una sola página, vista del vecino (reportar, Mis reportes, perfil, notificaciones) y panel municipal (bandeja, mapa, cola, analíticas, configuración). |
| [`fixmycity-app/api/`](fixmycity-app/api/) | Backend: rutas, controladores, servicios y modelos; 201 pruebas de integración (Vitest + Supertest) que corren en GitHub en cada push, y colección Bruno. Los flujos de la API están en la [sección 11 de su README](fixmycity-app/README.md#11-flujos-del-backend). |
| [`fixmycity-app/db/`](fixmycity-app/db/) | `schema.sql` (generado desde las migraciones) y diagrama entidad-relación de las 12 tablas. |
| [`fixmycity-app/docs/`](fixmycity-app/docs/) | Recorrido animado de la app que se ve arriba. |
| [`fixmycity-peru/`](fixmycity-peru/) | Prototipo visual de referencia (React + TanStack). Sin relación de código con `fixmycity-app/`. |
| [`PROYECTO.md`](PROYECTO.md) | Todo el proyecto en un solo documento: qué pide el curso (cronograma, notas, rúbrica, APA) + plan semana por semana + avance. |
| [`Capitulo_1_FixMyCity.docx`](Capitulo_1_FixMyCity.docx) | Capítulo 1 en Word, con el formato del manual APA de TECSUP. |

## Cómo correrla en tu PC

1. Crea `fixmycity-app/api/.env` y `fixmycity-app/web/.env.local` a partir de sus `.env.example` (las claves no se suben al repositorio).
2. Instala dependencias en `fixmycity-app/api` y `fixmycity-app/web` (`npm install`).
3. En Windows, `fixmycity-app/iniciar.bat` levanta la API (puerto 4000) y la web (puerto 3000) a la vez. También: `npm run dev` en cada carpeta, o `docker compose up --build` desde `fixmycity-app/`.
4. Abre [http://localhost:3000](http://localhost:3000).

Las cuentas municipales las crea el administrador del sistema; las de vecino, cada persona desde **Crear cuenta**.

## Equipo

- Olano Paniora Oscar
- Quintana Llanque Rony Jhostin
