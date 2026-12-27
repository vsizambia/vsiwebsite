-- Apply with the database owner/migrator connection before deploying the app change.
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,
  ip_hash CHAR(64),
  user_agent_hash CHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  CONSTRAINT admin_sessions_expiry_after_creation CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS admin_sessions_active_expiry_idx
  ON public.admin_sessions (expires_at) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS admin_sessions_idle_lookup_idx
  ON public.admin_sessions (token_hash, last_seen_at)
  WHERE revoked_at IS NULL;
REVOKE ALL PRIVILEGES ON TABLE public.admin_sessions FROM PUBLIC;
REVOKE ALL PRIVILEGES ON SEQUENCE public.admin_sessions_id_seq FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE ON TABLE public.admin_sessions TO vsi_app;
GRANT USAGE, SELECT ON SEQUENCE public.admin_sessions_id_seq TO vsi_app;
