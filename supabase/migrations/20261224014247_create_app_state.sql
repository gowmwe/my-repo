/*
# Create app_state table (single-tenant, no auth)

1. New Tables
- `app_state`
  - `id` (integer, primary key, always 1 — a single row holds the app state)
  - `steps` (integer, current step count)
  - `age` (integer, user age in years)
  - `height_cm` (integer, user height in centimeters)
  - `weight_kg` (integer, user weight in kilograms)
  - `activity_level` (text, one of 'low' | 'normal' | 'high')
  - `updated_at` (timestamp, last update time)
2. Security
- Enable RLS on `app_state`.
- Grant SELECT / INSERT / UPDATE to `anon` + `authenticated` because this is a single-tenant, no-sign-in app and the data is intentionally shared.
- Allow anon + authenticated read/write via policies (4 separate verbs).
*/

CREATE TABLE IF NOT EXISTS app_state (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  steps integer NOT NULL DEFAULT 0 CHECK (steps >= 0),
  age integer NOT NULL DEFAULT 30,
  height_cm integer NOT NULL DEFAULT 160,
  weight_kg integer NOT NULL DEFAULT 60,
  activity_level text NOT NULL DEFAULT 'normal' CHECK (activity_level IN ('low', 'normal', 'high')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO app_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON app_state TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_app_state" ON app_state;
CREATE POLICY "anon_select_app_state" ON app_state FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_app_state" ON app_state;
CREATE POLICY "anon_insert_app_state" ON app_state FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_app_state" ON app_state;
CREATE POLICY "anon_update_app_state" ON app_state
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_app_state" ON app_state;
CREATE POLICY "anon_delete_app_state" ON app_state FOR DELETE
TO anon, authenticated USING (true);
