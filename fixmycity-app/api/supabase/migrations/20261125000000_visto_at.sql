-- Migración: aviso "La municipalidad vio tu reporte" (IDEAS-PENDIENTES.md).
-- Ver web/components/avisos.ts (TIPOS_AVISO_REPORTE.visto).

alter table report add column visto_at timestamptz;
