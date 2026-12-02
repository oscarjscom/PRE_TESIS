# Para Oscar: el backend de "La municipalidad vio tu reporte" ya está listo

**Para:** Oscar · **De:** Rony · **Fecha:** 25 de noviembre de 2026

Ya puedes conectar en el front el aviso "visto" que faltaba en `web/components/avisos.ts` (`TIPOS_AVISO_REPORTE.visto`).

## Qué hay en el backend

- Cada reporte trae un campo nuevo: **`visto_at`** (`null` hasta que se marca, luego una fecha). Viene en `GET /api/reports` y `GET /api/reports/:id` igual que cualquier otro campo, no hace falta pedir nada aparte.
- Ruta nueva: **`PATCH /api/reports/:id/visto`** — requiere token de `administrador`, sin body. Marca `visto_at` **solo la primera vez** que se llama (si ya tenía fecha, no la cambia). Documentada en `README.md` sección 6.

## Qué faltaba del lado del front — **HECHO el 1-dic-2026** (`PanelExpediente.tsx`, `NotificacionesView` web y celular, `avisos.ts`)

1. Llamar ese `PATCH` **una vez** cuando el personal abre el expediente (`PanelExpediente.tsx`) — no hace falta esperar respuesta para seguir mostrando el panel, es "fire and forget".
2. En `NotificacionesView` (web y app), agregar el aviso "visto" a partir de `report.visto_at` — a diferencia de "Recibido/En proceso/Resuelto/Vencido", este **no sale del historial** (`report.history`/`status_event`), porque abrir el expediente no es un cambio de estado.
3. Cuando esté conectado, cambiar `TIPOS_AVISO_REPORTE.visto.disponible` a `true` en `web/components/avisos.ts` (ahí mismo dejé un comentario con estos mismos pasos).

## Un aviso, no uno por cada reapertura

Como `visto_at` solo se marca la primera vez, el vecino nunca va a recibir el aviso más de una vez aunque el personal reabra el expediente varias veces — eso ya lo resuelve el backend, no hace falta nada especial en el front para evitar duplicarlo.

---

Ya estamos viendo un "Nivel 2" de esto (quién lo vio, no solo cuándo) — si cambia algo que te afecte del lado del front, lo aviso aparte.
