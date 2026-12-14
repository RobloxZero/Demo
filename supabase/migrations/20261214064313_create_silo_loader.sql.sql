/*
# Create the Silo loader record

1. New Tables
- silo_loader
- id (integer, fixed singleton key)
- script_content (text, the Lua source served by the public loader)
- updated_at (timestamp, last deployment time)

2. Data
- Adds one initial loader record with a safe starter script so the public loader has a valid response immediately.

3. Security
- Enables row level security.
- Allows public read access because the loader itself is intentionally public.
- Allows writes only to authenticated users so the admin workspace remains gated by sign-in.
- Grants only the privileges used by the browser client.

4. Important Notes
- This is intentionally a single-tenant table for one Silo deployment.
- The fixed key keeps the active loader stable across saves and reloads.
*/

CREATE TABLE IF NOT EXISTS public.silo_loader (
  id integer PRIMARY KEY CHECK (id = 1),
  script_content text NOT NULL DEFAULT '-- Silo loader is ready. return true',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.silo_loader ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.silo_loader TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.silo_loader TO authenticated;

DROP POLICY IF EXISTS "Public can read the active loader" ON public.silo_loader;
CREATE POLICY "Public can read the active loader"
ON public.silo_loader FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Signed in users can create the loader" ON public.silo_loader;
CREATE POLICY "Signed in users can create the loader"
ON public.silo_loader FOR INSERT
TO authenticated
WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Signed in users can update the loader" ON public.silo_loader;
CREATE POLICY "Signed in users can update the loader"
ON public.silo_loader FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Signed in users can delete the loader" ON public.silo_loader;
CREATE POLICY "Signed in users can delete the loader"
ON public.silo_loader FOR DELETE
TO authenticated
USING (true);

INSERT INTO public.silo_loader (id, script_content) VALUES (1, '-- Silo loader is ready. return true') ON CONFLICT (id) DO NOTHING;