-- Reuniones internas: participantes, conversación, decisiones y tareas resultantes.
-- Se ordena antes que 002_projects_plan.sql: depende solo de 001_init.sql.

CREATE TABLE IF NOT EXISTS meetings (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT REFERENCES projects(id) ON DELETE SET NULL,
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  objective TEXT NOT NULL,
  reason TEXT,
  context TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  conclusions TEXT,
  decisions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_meetings_project_id ON meetings (project_id);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON meetings (status);

CREATE TABLE IF NOT EXISTS meeting_participants (
  id BIGSERIAL PRIMARY KEY,
  meeting_id BIGINT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  agent_id BIGINT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  previous_status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (meeting_id, agent_id)
);
CREATE INDEX IF NOT EXISTS idx_meeting_participants_meeting_id ON meeting_participants (meeting_id);

CREATE TABLE IF NOT EXISTS meeting_messages (
  id BIGSERIAL PRIMARY KEY,
  meeting_id BIGINT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  sender_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_meeting_messages_meeting_id ON meeting_messages (meeting_id, created_at);

-- Las tareas resultantes viven en `tasks` y se enlazan con la reunión que las originó.
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS meeting_id BIGINT REFERENCES meetings(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_tasks_meeting_id ON tasks (meeting_id);

-- Clientes y catálogo de servicios de la agencia.
CREATE TABLE IF NOT EXISTS clients (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  contact TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Catálogo inicial en catalán; se puede editar después desde /api/services.
INSERT INTO services (name) VALUES
  ('Llocs web corporatius'),
  ('Landing pages'),
  ('Frontend'),
  ('Backend'),
  ('Formularis'),
  ('Integracions'),
  ('Automatitzacions'),
  ('Identitat creativa'),
  ('Recursos'),
  ('Experiències 3D')
ON CONFLICT (name) DO NOTHING;

-- Un proyecto pertenece a un cliente; al borrar el cliente queda sin asignar.
ALTER TABLE projects ADD COLUMN IF NOT EXISTS client_id BIGINT REFERENCES clients(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_projects_client_id ON projects (client_id);

-- Documentación y entregables del proyecto. Ambos comparten el ciclo de estados;
-- validated_by registra al agente de Calidad cuando se valida un documento.
CREATE TABLE IF NOT EXISTS documents (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'document',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'validated', 'delivered')),
  validated_by BIGINT REFERENCES agents(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_documents_project_id ON documents (project_id);
CREATE INDEX IF NOT EXISTS idx_documents_project_status ON documents (project_id, status);

CREATE TABLE IF NOT EXISTS deliverables (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  path TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'validated', 'delivered')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_deliverables_project_id ON deliverables (project_id);
CREATE INDEX IF NOT EXISTS idx_deliverables_project_status ON deliverables (project_id, status);

-- Avisos para el propietario: autorizaciones, bloqueos, finalización y revisiones.
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('approval_pending', 'task_blocked', 'project_finished', 'revision_pending')),
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  project_id BIGINT REFERENCES projects(id) ON DELETE CASCADE,
  agent_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
  task_id BIGINT REFERENCES tasks(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read_created_at ON notifications (is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_project_id ON notifications (project_id);
