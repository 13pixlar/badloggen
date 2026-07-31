<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Git commits

Never add `Co-authored-by` trailers to commit messages, including lines such as `Co-authored-by: Cursor Agent <cursoragent@cursor.com>` or similar bot attributions.

## Cursor Cloud specific instructions

- Standard setup: `npm install` then `npm run dev` (Next.js dev server on port 3000). Lint with `npm run lint`; there is no test script. See `README.md`/`package.json` for the full script list.
- Running lint currently reports pre-existing errors (e.g. `react-hooks/set-state-in-effect`); these are not caused by environment setup.
- All app data lives in the browser (SQLite via `sql.js`, persisted in IndexedDB). There is no server database, so no DB setup, migrations, or seeding are needed for local dev.
- Weather, water-temperature, and location data are fetched from external APIs (Open-Meteo, SMHI, OpenStreetMap/Nominatim) from the browser while logging a swim. Under the restricted cloud network these calls can fail with a "Failed to fetch" overlay; swim logging still succeeds (the enrichment is best-effort). If this data is required, ask the user to allowlist `api.open-meteo.com`, `marine-api.open-meteo.com`, `nominatim.openstreetmap.org`, and the relevant SMHI opendata host.
