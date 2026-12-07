# website

Static viewer for the 40 held-out seeds. Vite and TypeScript, no runtime dependencies.

- `npm ci`, then `npm run build` (runs build/project_data.py, then vite build, into dist/).
- `npm run check`: build/check_projection.py compares dist/data.json with results/extension/rows.jsonl and claims.json.
- `npm run preview`: serves dist/ on 127.0.0.1.
- SITE_BASE sets the base path at build time (default "./").
- tools/check_export.py checks an exported seed record against data.json.
