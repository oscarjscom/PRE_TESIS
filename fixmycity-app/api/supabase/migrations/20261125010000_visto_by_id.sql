-- Migración: Nivel 2 del aviso "visto" — quién del personal lo vio (IDEAS-PENDIENTES.md).

alter table report add column visto_by_id uuid references "user"(id);
