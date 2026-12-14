# Project memory

## Product intent & audience

- Web app branded as **AEONX** (rebranded from "SILO"); rabbit logo artwork carries the identity.
- Polished marketing/product landing experience: liquid chrome hero with WebGL (with fallback), motion effects, feature grid, and a scroll dock.
- Admin sign-in page leads to an admin workspace; admin account was created via the built-in account/auth system (credentials created at runtime, not stored in code).
- Loader URL is `https://aeonx.bond/loader` — requires the aeonx.bond domain to be connected when published.
- Keep existing `/admin` and `/loader` routes intact when adding pages.

## Brand personality & voice

- Logo-driven, minimal branding: rabbit artwork carries identity; no text lockup, boxed logo, or framed panels.
- Voice: clean and uncluttered; brand name "AEONX" appears in header and hero, artwork presented unframed.

## Visual design & UX direction

- Header: AEONX name plus rabbit logo, no tile/box around either.
- Hero: liquid chrome treatment of rabbit artwork, no frame.
- Avoid decorative boxes/tiles wrapping logo or artwork.
- Built with vite-react, Tailwind, lucide-react, `@/` alias (per `.bolt/prompt`; not restated further).

## Decisions, constraints & rationale

- Rebranded all "Silo"/"SILO" references to "AEONX" across header, hero, sign-in page, and workspace (user request).
- Removed earlier "SI / CORE" label and hero frame so artwork stands alone.
- Admin credentials are managed through the existing auth system; never hardcoded into the app or memory. User advised to change password after first sign-in.
- WebGL hero includes a fallback for environments without WebGL support.
- Style insertion must use unique breakpoint markers to avoid duplicating responsive CSS rules.
- Project passes type checking, build, and lint.

## Open questions & assumptions

- aeonx.bond domain connection status for production (needed for the loader link to work).
- Product purpose and target pages beyond header/hero/feature grid not yet fully defined.
- Assumed audience is general/public-facing; no specifics given.