-- Migración: clasificador en el servidor (criterios de urgencia guardados) y descarte de reportes
-- (separar o eliminar un reporte mal hecho o fuera del distrito).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

-- 1) Los cuatro criterios de urgencia. report_criterion(criterion_key) los referencia y la tabla estaba vacía.
insert into urgency_criterion (key, label, hint) values
  ('riesgo', 'Riesgo para las personas', 'Puede causar accidentes, caídas o inseguridad.'),
  ('sensible', 'Cerca de un lugar sensible', 'Colegio, hospital, mercado o paradero mencionado.'),
  ('via', 'Tipo de vía', 'Avenida o vía principal con tránsito alto.'),
  ('magnitud', 'Magnitud del daño', 'Daño grande, profundo o que afecta toda la cuadra.')
on conflict (key) do nothing;

-- 2) Descarte. Un reporte descartado deja de verse en las listas, el mapa, los duplicados y los vencidos,
--    pero no se pierde: el personal puede verlo, restaurarlo o eliminarlo del todo. Solo lo siguen viendo
--    quien lo reportó (con el motivo) y el personal. nota_descarte es solo para el personal.
alter table report
  add column if not exists descartado_at timestamptz,
  add column if not exists descartado_by_id uuid references "user"(id),
  add column if not exists motivo_descarte text
    check (motivo_descarte in ('fuera_de_distrito', 'invalido', 'duplicado', 'prueba', 'otro')),
  add column if not exists nota_descarte text;
