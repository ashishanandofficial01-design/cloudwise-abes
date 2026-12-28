CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  roll_no TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  workload JSONB NOT NULL,
  estimate JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS scenarios_created_at_idx ON scenarios(created_at DESC);
