# FixMyCity Perú

> 🚧 Prototipo en desarrollo (~40% de avance) — proyecto de pre-tesis. Caso de estudio: Municipalidad de Ate, Lima.

Plataforma de reportes ciudadanos para municipalidades de Perú, con dos vistas: **Ciudadano** (reportar incidencias) y **Municipalidad** (gestionarlas).

## Vista previa

<!-- Reemplazar con el video o captura de pantalla -->
![Recorrido de la app FixMyCity: portada, vista ciudadano, mapa público de Ate, panel municipal con clasificación IA, cola de prioridad y analíticas](fixmycity-peru/docs/recorrido-app.gif)

## Qué funciona hoy

- Registro de reportes ciudadanos con foto y ubicación en mapa.
- Listado y detalle de reportes (`/reportes`, `/reporte/:id`).
- Panel municipal con cambio de estado e historial de seguimiento.
- Clasificación automática por IA (categoría y urgencia), con corrección manual y opción de restaurar la sugerencia original.
- Cola de prioridad ordenada por urgencia (`/cola-prioridad`).
- Vista de analíticas con gráficos (`/analiticas`).

## Qué falta

- Acceso municipal simulado y cierre de sesión.
- Gestión compartida y ficha ampliada de Clasificación IA.
- Iconos, accesibilidad, microinteracciones y estados vacíos.
- Responsive móvil/tablet y validación integral.

## Cómo correrlo localmente

```sh
git clone <url-del-repositorio>
cd fixmycity-peru
npm i
npm run dev
```
