/**
 * Prüft, ob es die Domain einer E-Mail-Adresse gibt (src/lib/emailCheck.js).
 *
 * Vercel Serverless Function, Node Runtime, Region fra1.
 *
 * Grundregeln:
 * - Angenommen wird nur die Domain ({ "domain": "gmx.de" }), nie die ganze
 *   Adresse. Andere Felder führen zur Ablehnung.
 * - Gefragt wird das DNS nach MX-Einträgen, ersatzweise nach A- oder
 *   AAAA-Einträgen (RFC 5321: ohne MX gilt der A-Eintrag als Mailserver).
 *   Ein „Null-MX“ (RFC 7505) heißt: Die Domain nimmt keine Mail an.
 * - ok:false gibt es nur, wenn das DNS klar sagt, dass es die Domain oder
 *   einen Mailweg nicht gibt. Zeitüberschreitung oder Serverfehler ergeben
 *   ok:true: Eine echte Anfrage darf nie an der Prüfung scheitern.
 * - Es wird nichts geloggt, auch nicht die Domain.
 * - Nur POST, nur kleine Körper, Bremse je Anschluss gegen Schleifen.
 */

import crypto from 'node:crypto';
import { Resolver } from 'node:dns/promises';
import { istGueltigeDomain } from '../src/lib/emailCheck.js';

const ALLOWED_ORIGINS = new Set(['https://healio.de', 'https://www.healio.de']);
const VERCEL_PREVIEW_ORIGIN = /^https:\/\/[a-z0-9][a-z0-9-]{0,200}\.vercel\.app$/;
const MAX_BODY_BYTES = 512;
export const PRUEF_TIMEOUT_MS = 2500;

// 30 Prüfungen je Minute und Anschluss reichen für jedes echte Ausfüllen.
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_BUCKETS = 5000;
const INSTANCE_SALT = crypto.randomBytes(16).toString('hex');
const rateLimitBuckets = new Map();

// Antworten, die klar „gibt es nicht“ bedeuten. Alles andere gilt als offen.
const NICHT_VORHANDEN = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN']);

const istErlaubteHerkunft = (origin, host) => {
  if (typeof origin !== 'string' || origin === '') return false;
  if (ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_ORIGIN.test(origin)) return true;
  // Eigene Adresse dieses Deployments (zum Beispiel eine Vorschau mit eigener Domain).
  try { return typeof host === 'string' && new URL(origin).host === host; } catch { return false; }
};

const readClientKey = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const first = typeof value === 'string' ? value.split(',')[0].trim() : '';
  const ip = first && first.length <= 64 ? first : req.socket?.remoteAddress || '';
  if (!ip) return null;
  return crypto.createHash('sha256').update(`${INSTANCE_SALT}:${ip}`).digest('hex');
};

const isRateLimited = (key) => {
  if (!key) return false;
  const now = Date.now();
  if (rateLimitBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
    for (const [bucketKey, bucket] of rateLimitBuckets) {
      if (now - bucket.startedAt > RATE_LIMIT_WINDOW_MS) rateLimitBuckets.delete(bucketKey);
    }
  }
  const bucket = rateLimitBuckets.get(key);
  if (!bucket || now - bucket.startedAt > RATE_LIMIT_WINDOW_MS) {
    rateLimitBuckets.set(key, { startedAt: now, count: 1 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT_MAX;
};

const parseBody = (body) => {
  if (!body) return null;
  if (typeof body === 'object' && !Buffer.isBuffer(body)) return body;
  try {
    const text = Buffer.isBuffer(body) ? body.toString('utf8') : String(body);
    if (text.length > MAX_BODY_BYTES) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const readRawBody = (req) => new Promise((resolve) => {
  if (typeof req.on !== 'function' || req.readable === false || req.complete === true) {
    resolve(null);
    return;
  }
  let raw = '';
  let tooLarge = false;
  const timer = setTimeout(() => resolve(null), 1500);
  const finish = (value) => {
    clearTimeout(timer);
    resolve(value);
  };
  req.on('data', (chunk) => {
    if (tooLarge) return;
    raw += chunk;
    if (raw.length > MAX_BODY_BYTES) {
      tooLarge = true;
      raw = '';
    }
  });
  req.on('end', () => finish(tooLarge ? null : raw));
  req.on('error', () => finish(null));
});

/** Domain aus dem Körper, klein geschrieben, oder null. */
export const leseDomain = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const keys = Object.keys(payload);
  if (keys.length !== 1 || keys[0] !== 'domain' || typeof payload.domain !== 'string') return null;
  const domain = payload.domain.trim().toLowerCase().replace(/\.$/, '');
  return istGueltigeDomain(domain) ? domain : null;
};

const fehlerCode = (error) => (error && typeof error.code === 'string' ? error.code : '');

/**
 * true: Domain hat einen Mailweg oder die Prüfung ist offen geblieben.
 * false: Domain gibt es nicht, oder sie hat weder MX noch A/AAAA, oder Null-MX.
 */
export const pruefeDomain = async (domain, { resolver, timeoutMs = PRUEF_TIMEOUT_MS } = {}) => {
  if (!istGueltigeDomain(domain)) return false;
  const dns = resolver || new Resolver({ timeout: Math.min(timeoutMs, 2000), tries: 1 });
  let timer;
  const zeitUm = new Promise((resolve) => { timer = setTimeout(() => resolve(true), timeoutMs); });
  const ablauf = (async () => {
    try {
      const mx = await dns.resolveMx(domain);
      if (Array.isArray(mx) && mx.length > 0) {
        // Null-MX: genau ein Eintrag mit leerem Ziel.
        const nullMx = mx.length === 1 && (mx[0]?.exchange === '' || mx[0]?.exchange === '.');
        return !nullMx;
      }
    } catch (error) {
      if (!NICHT_VORHANDEN.has(fehlerCode(error))) return true;
      if (fehlerCode(error) === 'ENOTFOUND' || fehlerCode(error) === 'NXDOMAIN') return false;
    }
    // Kein MX: ersatzweise A oder AAAA.
    for (const abfrage of ['resolve4', 'resolve6']) {
      try {
        const eintraege = await dns[abfrage](domain);
        if (Array.isArray(eintraege) && eintraege.length > 0) return true;
      } catch (error) {
        if (!NICHT_VORHANDEN.has(fehlerCode(error))) return true;
      }
    }
    return false;
  })();
  try {
    return await Promise.race([ablauf, zeitUm]);
  } catch {
    return true;
  } finally {
    clearTimeout(timer);
    if (!resolver && typeof dns.cancel === 'function') {
      try { dns.cancel(); } catch { /* nichts zu tun */ }
    }
  }
};

export default async function handler(req, res, { resolver } = {}) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const lengthHeader = Number(req.headers['content-length'] || 0);
  if (lengthHeader > MAX_BODY_BYTES) {
    res.status(413).json({ error: 'too_large' });
    return;
  }

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (!istErlaubteHerkunft(origin, req.headers.host)) {
    res.status(403).json({ error: 'forbidden_origin' });
    return;
  }

  const domain = leseDomain(parseBody(req.body) || parseBody(await readRawBody(req)));
  if (!domain) {
    res.status(400).json({ error: 'invalid_domain' });
    return;
  }

  if (isRateLimited(readClientKey(req))) {
    res.status(429).json({ error: 'too_many_requests' });
    return;
  }

  const ok = await pruefeDomain(domain, { resolver });
  res.status(200).json({ ok });
}
