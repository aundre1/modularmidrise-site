# modularmidrise.com

Static Astro site plus a small Node server, hosted on Railway (D27). Project `modularmidrise`: service `web` (this repo, `main` branch, auto deploy) and `Postgres` (inquiries).

## Run

```sh
npm install
npm run dev          # http://localhost:4321 (pages only; the form needs the server)
npm run build        # static site to dist/
npm start            # server: dist/ plus /api/contact and /api/assistant on $PORT (default 8080)
npm run check        # astro check
npm run audit:claims # must print 0 hit(s) in site files
```

On this Windows machine run Astro with stdin closed (`node node_modules/astro/bin/astro.mjs build < /dev/null`): `npx astro build` can hang waiting on a prompt.

`postcss.config.cjs` must stay in the site root: a parent folder has a Tailwind PostCSS config that breaks the build otherwise.

## Server environment (Railway service `web`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}`; the `inquiries` table is created on start |
| `SMTP_USER` | aundre@modularmidrise.com |
| `SMTP_PASS` | Google app password, entered by Aundre in Railway only. Without it inquiries are saved, not emailed |
| `NOTIFY_TO` | Where inquiry emails go (aundre@modularmidrise.com) |
| `CANONICAL_HOST` | www.modularmidrise.com; other hostnames redirect 301 (Railway preview domains excepted) |
| `ANTHROPIC_API_KEY`, `ASSISTANT_ENABLED=1` | Turn on `/api/assistant` (D17). Off by default |
| `ASSISTANT_MONTHLY_CAP` | Requests per month before the assistant stops (default 2000) |
| `PUBLIC_ASSISTANT_ENABLED=1` | Build time flag that renders the "Ask the factory" button |

`GET /healthz` reports database, email and assistant state without values.

## Content

- Numbers: `src/content/facts.ts` only. Structured content: `src/content/site.ts`.
- Images: `npm run images` rebuilds `public/img` from the source art (paths in `scripts/optimize-images.mjs`).
- 3D posters: serve the site, open each scene page with `?poster`, call `window.__mmSnapshot('<scene>')`, save the WebP data to `poster-<scene>.raw`, then `node scripts/make-posters.mjs <dir>`.

## Deploy

Push to `main`; Railway builds (`npm run build`) and starts (`npm start`). Domain: www is canonical (CNAME to Railway); the apex forwards 301 to https://www at GoDaddy (D30). MX and TXT records are never touched.

Design rules: `DESIGN.md`. Plan and decisions: `../PLAN.md`.
