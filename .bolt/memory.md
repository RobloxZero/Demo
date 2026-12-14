# Project memory

## Product intent & audience

- Web app branded around a rabbit logo artwork ("SI / CORE" label removed from UI).
- Evolving into a polished marketing/product landing experience: liquid chrome hero with WebGL (with fallback), motion effects, feature grid, and a scroll dock.
- Audience still unspecified; treat as production-ready.

## Brand personality & voice

- Logo-driven, minimal branding: the rabbit artwork carries identity; no text lockup, boxed logo, or framed panels.
- Voice: clean and uncluttered; brand imagery presented unframed and directly.

## Visual design & UX direction

- Header: rabbit logo only, no tile/box; rendered directly in nav.
- Hero: liquid chrome treatment of rabbit artwork, no frame, no label text.
- Avoid decorative boxes/tiles wrapping logo or artwork.
- Keep existing `/admin` and `/loader` routes intact when adding pages.
- Built with vite-react, Tailwind, lucide-react, `@/` alias (per `.bolt/prompt`; not restated further).

## Decisions, constraints & rationale

- Removed "SI / CORE" label and hero frame so artwork stands alone (user request).
- WebGL hero includes a fallback for environments without WebGL support.
- Admin login uses the existing account/auth flow; credentials are never hardcoded into the app.
- Style insertion must use unique breakpoint markers to avoid duplicating responsive CSS rules across locations.
- Project passes type checking, build, and lint.

## Open questions & assumptions

- Whether any brand name should display in UI now that the text label is gone.
- Product purpose and target pages beyond header/hero/feature grid not yet defined.
- No additional authentication requirements identified beyond the existing admin login flow.