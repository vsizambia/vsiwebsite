-- Apply to the VSI Neon database using its owner/migrator.
-- Runtime access is limited to the dedicated safeguarding DB role, while the general app role receives none.
CREATE TABLE IF NOT EXISTS public.safeguarding_sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES public.safeguarding_users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  ip_hash CHAR(64) NOT NULL,
  user_agent_hash CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  CONSTRAINT safeguarding_sessions_expiry_after_creation CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS safeguarding_sessions_active_expiry_idx
  ON public.safeguarding_sessions (expires_at) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS safeguarding_sessions_user_active_idx
  ON public.safeguarding_sessions (user_id, last_seen_at)
  WHERE revoked_at IS NULL;
REVOKE ALL PRIVILEGES ON public.safeguarding_sessions FROM PUBLIC, vsi_app;
REVOKE ALL PRIVILEGES ON SEQUENCE public.safeguarding_sessions_id_seq FROM PUBLIC, vsi_app;
ALTER TABLE public.safeguarding_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vsi_safeguarding_sessions_access ON public.safeguarding_sessions;
CREATE POLICY vsi_safeguarding_sessions_access ON public.safeguarding_sessions
  FOR ALL TO vsi_safeguarding_access USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE ON public.safeguarding_sessions TO vsi_safeguarding_access;
GRANT USAGE, SELECT ON SEQUENCE public.safeguarding_sessions_id_seq TO vsi_safeguarding_access;
