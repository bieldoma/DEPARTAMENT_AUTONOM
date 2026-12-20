-- La tabla approvals no tenia el tipus d'acció sensible i el CHECK d'agents no incloïa l'espera d'instruccions.
ALTER TABLE approvals
  ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'expense'
  CHECK (type IN ('expense', 'credentials', 'publish', 'deploy', 'irreversible_delete', 'client_risk'));

ALTER TABLE agents DROP CONSTRAINT IF EXISTS agents_status_check;
ALTER TABLE agents
  ADD CONSTRAINT agents_status_check
  CHECK (status IN ('available', 'working', 'researching', 'coding', 'designing', 'reviewing', 'in_meeting', 'waiting', 'waiting_instructions', 'blocked', 'finished', 'error'));
