/*
# Restrict public loader writes

1. Changes
- Keeps public SELECT access to silo_loader so the loader can be read by the public endpoint.
- Removes INSERT, UPDATE, and DELETE privileges from the anon role.

2. Security
- Ensures unauthenticated visitors cannot write directly through the data API.
- Leaves authenticated admin workspace writes unchanged.

3. Important Notes
- The table remains single-tenant and intentionally public for reads.
- Row level security policies continue to require authentication for all write operations.
*/

REVOKE INSERT, UPDATE, DELETE ON public.silo_loader FROM anon;