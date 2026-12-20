-- Trazabilidad del flujo: quién encargó, quién ejecutó y quién validó tareas y eventos.
-- `tasks.validated_by` ya existe como FK a agents; el nombre del validador se guarda aparte.
ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS requested_by TEXT,
  ADD COLUMN IF NOT EXISTS executed_by TEXT,
  ADD COLUMN IF NOT EXISTS validated_by_name TEXT;

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS requested_by TEXT,
  ADD COLUMN IF NOT EXISTS executed_by TEXT,
  ADD COLUMN IF NOT EXISTS validated_by TEXT;
