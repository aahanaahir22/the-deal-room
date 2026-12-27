CREATE TABLE IF NOT EXISTS dr_users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), handle text UNIQUE NOT NULL CHECK(handle ~ '^[a-z0-9][a-z0-9_.-]{2,39}$'), password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS dr_orgs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK(length(name) BETWEEN 2 AND 100), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS dr_members (
 org_id uuid NOT NULL REFERENCES dr_orgs(id), user_id uuid NOT NULL REFERENCES dr_users(id), role text NOT NULL CHECK(role IN ('owner','seller','finance','technical','procurement','buyer')), deal_id uuid, active boolean NOT NULL DEFAULT true, PRIMARY KEY(org_id,user_id), CHECK ((role='buyer')=(deal_id IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS dr_deals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES dr_orgs(id), title text NOT NULL CHECK(length(title) BETWEEN 2 AND 150), state jsonb NOT NULL, version integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(org_id,id)
);
CREATE INDEX IF NOT EXISTS dr_deals_org ON dr_deals(org_id,updated_at DESC);
CREATE TABLE IF NOT EXISTS dr_sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES dr_users(id), expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS dr_sessions_user ON dr_sessions(user_id);
CREATE TABLE IF NOT EXISTS dr_invites (
 token_hash text PRIMARY KEY, org_id uuid NOT NULL REFERENCES dr_orgs(id), deal_id uuid, role text NOT NULL CHECK(role IN ('seller','finance','technical','procurement','buyer')), expires_at timestamptz NOT NULL, used_at timestamptz, revoked boolean NOT NULL DEFAULT false, created_by uuid NOT NULL REFERENCES dr_users(id), FOREIGN KEY(org_id,deal_id) REFERENCES dr_deals(org_id,id), CHECK ((role='buyer')=(deal_id IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS dr_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL, hits integer NOT NULL);
