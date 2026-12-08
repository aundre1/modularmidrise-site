// Modular Midrise web service (Railway, D27 to D29).
// Serves the static Astro build from ./dist and handles POST /api/contact:
// every inquiry is saved to Postgres first, then emailed to the owner when SMTP is configured.
import express from 'express';
import compression from 'compression';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';
import nodemailer from 'nodemailer';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 8080);
const NOTIFY_TO = process.env.NOTIFY_TO || 'aundre@modularmidrise.com';
const CANONICAL_HOST = process.env.CANONICAL_HOST || ''; // e.g. www.modularmidrise.com

const TYPES = ['Investor brief', 'Pilot', 'Partner', 'Press', 'Other'];
const TYPE_ALIASES = { investor: 'Investor brief', pilot: 'Pilot', partner: 'Partner', press: 'Press', other: 'Other' };
const LIMITS = { name: 120, email: 200, organization: 200, role: 120, location: 200, units: 40, timing: 120, message: 4000 };

// ---------- database ----------
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4, idleTimeoutMillis: 30000 })
  : null;

async function migrate() {
  if (!pool) { console.warn('db: DATABASE_URL not set; inquiries cannot be saved'); return; }
  await pool.query(`CREATE TABLE IF NOT EXISTS inquiries (
    id          bigserial PRIMARY KEY,
    created_at  timestamptz NOT NULL DEFAULT now(),
    type        text NOT NULL,
    name        text NOT NULL,
    email       text NOT NULL,
    org         text,
    role        text,
    location    text,
    units       text,
    timing      text,
    message     text,
    ip_hash     text,
    user_agent  text,
    emailed_at  timestamptz,
    email_error text
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON inquiries (created_at DESC)');
  console.log('db: inquiries table ready');
}

// ---------- email ----------
const mailer = process.env.SMTP_USER && process.env.SMTP_PASS
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: true,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    })
  : null;
if (!mailer) console.warn('email: not configured (SMTP_USER or SMTP_PASS missing); inquiries are saved only');

const sent = []; // global send cap: at most 40 notification emails per hour
async function notify(row) {
  if (!mailer) return;
  const now = Date.now();
  while (sent.length && now - sent[0] > 3600000) sent.shift();
  if (sent.length >= 40) {
    await pool?.query('UPDATE inquiries SET email_error = $2 WHERE id = $1', [row.id, 'hourly cap']).catch(() => {});
    return;
  }
  sent.push(now);
  const lines = [
    `Type: ${row.type}`, `Name: ${row.name}`, `Email: ${row.email}`,
    row.org && `Organization: ${row.org}`, row.role && `Role: ${row.role}`,
    row.location && `Location: ${row.location}`, row.units && `Units: ${row.units}`, row.timing && `Timing: ${row.timing}`,
    '', row.message || '(no message)', '', `Inquiry #${row.id}, ${new Date(row.created_at).toISOString()}`,
  ].filter((l) => l !== null && l !== undefined && l !== false);
  try {
    await mailer.sendMail({
      from: `"modularmidrise.com" <${process.env.SMTP_USER}>`,
      to: NOTIFY_TO,
      replyTo: row.email,
      subject: `[modularmidrise.com] ${row.type}: ${row.name}${row.org ? `, ${row.org}` : ''}`,
      text: lines.join('\n'),
    });
    await pool?.query('UPDATE inquiries SET emailed_at = now(), email_error = NULL WHERE id = $1', [row.id]);
  } catch (err) {
    const code = String(err?.code || err?.responseCode || 'send failed').slice(0, 80);
    console.error(`email: inquiry ${row.id} not sent (${code})`);
    await pool?.query('UPDATE inquiries SET email_error = $2 WHERE id = $1', [row.id, code]).catch(() => {});
  }
}

// ---------- helpers ----------
const salt = process.env.IP_HASH_SALT || createHash('sha256').update(String(process.env.DATABASE_URL || 'mm')).digest('hex');
const ipHash = (ip) => createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);

const hits = new Map(); // ip hash -> timestamps (ms)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
function rateLimited(key) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  if (hits.size > 20000) hits.clear(); // hard cap under a flood of distinct addresses
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v, max) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '');
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;

function validate(body) {
  const rawType = clean(body.type, 40);
  const type = TYPES.includes(rawType) ? rawType : TYPE_ALIASES[rawType.toLowerCase()] || 'Other';
  const v = {
    type,
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email).toLowerCase(),
    org: clean(body.organization ?? body.org, LIMITS.organization),
    role: clean(body.role, LIMITS.role),
    location: clean(body.location, LIMITS.location),
    units: clean(body.units, LIMITS.units),
    timing: clean(body.timing, LIMITS.timing),
    message: clean(body.message, LIMITS.message),
  };
  const errors = {};
  if (v.name.length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(v.email)) errors.email = 'Please enter a valid email address.';
  if (typeof body.message === 'string' && body.message.length > LIMITS.message) errors.message = 'Message is too long.';
  return { v, errors };
}

// ---------- app ----------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Railway's edge is the single proxy hop; never trust client supplied hops
app.use(compression());

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000',
  });
  if (CANONICAL_HOST && req.hostname && req.hostname !== CANONICAL_HOST && !req.hostname.endsWith('.railway.app') && req.method === 'GET') {
    return res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
  }
  next();
});

app.get('/healthz', async (_req, res) => {
  let db = 'off';
  if (pool) { try { await pool.query('SELECT 1'); db = 'ok'; } catch { db = 'error'; } }
  res.json({ ok: true, db, email: mailer ? 'configured' : 'not configured' });
});

const bodyLimit = '20kb';
app.post('/api/contact',
  express.json({ limit: bodyLimit }),
  express.urlencoded({ extended: false, limit: bodyLimit }),
  async (req, res) => {
    const wantsHtml = !req.is('application/json');
    const done = (status, payload) => wantsHtml
      ? res.redirect(303, status < 300 ? '/contact/thanks/' : `/contact/?error=${encodeURIComponent(payload.error || 'invalid')}`)
      : res.status(status).json(payload);

    const body = req.body || {};
    // Honeypot: bots fill the hidden "company_site" field. Pretend success.
    if (clean(body.company_site, 200)) return done(200, { ok: true });

    const key = ipHash(req.ip || 'unknown');
    if (rateLimited(key)) return done(429, { ok: false, error: 'rate_limited' });

    const { v, errors } = validate(body);
    if (Object.keys(errors).length) return done(400, { ok: false, error: 'invalid', fields: errors });
    if (!pool) return done(503, { ok: false, error: 'unavailable' });

    try {
      const { rows } = await pool.query(
        `INSERT INTO inquiries (type, name, email, org, role, location, units, timing, message, ip_hash, user_agent)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id, created_at`,
        [v.type, v.name, v.email, v.org || null, v.role || null, v.location || null, v.units || null, v.timing || null,
          v.message || null, key, clean(req.get('user-agent') || '', 300) || null],
      );
      const row = { ...v, ...rows[0] };
      console.log(`contact: inquiry ${row.id} saved (${row.type})`);
      notify(row); // background; the visitor never waits on email
      return done(200, { ok: true, id: Number(row.id) });
    } catch (err) {
      console.error(`contact: save failed (${err?.code || 'error'})`);
      return done(500, { ok: false, error: 'save_failed' });
    }
  });

app.all('/api/{*rest}', (_req, res) => res.status(404).json({ ok: false, error: 'not_found' }));

if (existsSync(DIST)) {
  app.use('/_astro', express.static(path.join(DIST, '_astro'), { immutable: true, maxAge: '1y', index: false }));
  app.use(express.static(DIST, {
    extensions: ['html'],
    setHeaders(res, file) {
      if (file.endsWith('.html')) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      else if (/\/(img|fonts)\//.test(file.replace(/\\/g, '/'))) res.setHeader('Cache-Control', 'public, max-age=604800');
    },
  }));
}
app.use((_req, res) => {
  const notFound = path.join(DIST, '404.html');
  if (existsSync(notFound)) res.status(404).sendFile(notFound);
  else res.status(404).type('text').send('Not found');
});

migrate()
  .catch((err) => console.error(`db: migrate failed (${err?.code || 'error'})`))
  .finally(() => app.listen(PORT, () => console.log(`web: listening on ${PORT}`)));
