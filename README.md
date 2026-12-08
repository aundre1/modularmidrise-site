# Modular Midrise

Astro frontend and Railway Express service, developed from the existing repository. The public site uses the 80/80 targets and proposed site labels. The staging target is a separate private ChatGPT Site.

## Run locally

- Node 22 or later. Run `npm ci` and `npm run check`.
- `npm run dev` serves the frontend. `npm run build && npm start` also serves the live API.
- In an approved Railway environment, configure Postgres via `DATABASE_URL`, mail via `SMTP_USER` / `SMTP_PASS` and a verified shared `NOTIFY_TO`. Follow `.env.example`. Use the Railway proxy only with the intended deployment topology. Verify the form under real email configuration before public cutover.
- Private Sites staging uses `PUBLIC_STAGING=1 npm run build` followed by `node scripts/build-sites.mjs`. It stores test IDs, type, timestamp and rate identifiers in its own D1 database. It discards the name, organization, email and message. It does not send to the live inbox. Old test records age out opportunistically on submission.
- Run `node --test scripts/site.test.mjs` after building the private staging artifact. The test runs the Worker against isolated SQLite. The stage targets a separate private repository. Do not push staging source to a public branch unless explicitly approved.
- To regenerate responsive imagery, extract the artwork pack then run `npm run images -- /absolute/path/to/extracted-art`.

## Launch checklist

1. Review the private staging site, concept imagery, founder and contact copy, and publicly visible milestone status.
2. Verify the inbox owner, SMTP delivery and reply-to on a non-production service. Review saved-but-unnotified records, access and retention.
3. Protect and snapshot current DNS, especially MX and TXT. Verify apex and www, HTTPS, canonical redirects, caching, and any known legacy routes. Use Railway with the existing production services and approved build. Only remove staging indexing controls for the approved production build.
4. After owner approval, change the intended web DNS records. Verify pages and submit a real pilot test using a team mailbox. Roll back to the prior Railway deploy and DNS records if the cutover fails.
