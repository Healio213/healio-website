/**
 * Eintragung /check/bonus mit Bestätigungsmail (09.12.2026).
 *
 * Eine Funktion für alle Schritte, damit keine weiteren Vercel-Funktionen
 * entstehen (Auswahl über ?schritt=):
 *
 *   POST ?schritt=eintragen    Formular. Antwortet immer gleich (202), egal ob
 *                              die Adresse neu, schon bestätigt oder gesperrt ist.
 *   POST ?schritt=bestaetigen  Seite /check/bonus/bestaetigt mit dem Schlüssel
 *                              aus der Bestätigungsmail. Danach geht Mail 1 mit
 *                              dem Ergebnis hinaus.
 *   POST ?schritt=abmelden     Seite /check/bonus/abmelden oder Ein-Klick-
 *                              Abmeldung des Mailprogramms (RFC 8058).
 *   GET  ?schritt=serie        Täglicher Vercel-Cron mit CRON_SECRET: Mails 2
 *                              bis 5 nach Plan und Nachholung von Mail 1.
 *
 * Grundregeln wie beim Kurzcheck (api/kurzcheck-lead.js):
 * - Ohne CHECK_BONUS_AKTIV=true, Speicher und Versandweg passiert nichts.
 * - Gespeichert wird nur über token-geschützte Datenbankfunktionen
 *   (docs/supabase/2026-12-09_check_bonus_eintragungen.sql).
 * - Nichts mit Personenbezug im Log, nur feste Ereignisnamen.
 * - Bestätigungsschlüssel: 32 Zufallsbytes, in der Datenbank nur als SHA-256,
 *   48 Stunden gültig. Abmeldeschlüssel: HMAC über die Kennung mit
 *   CHECK_BONUS_LINK_SECRET, damit er in jeder Mail ohne Speicherung stimmt.
 * - Von den Rechnerangaben kommen nur drei Beträge an, nie die Aktivitäten.
 * - Eintragen antwortet sofort einheitlich mit 202; die Bestätigungsmail geht
 *   danach hinaus (Vercel waitUntil), damit Laufzeit und Status nicht verraten,
 *   ob eine Adresse schon bekannt ist.
 * - Jede Serienmail wird vor dem Senden reserviert (check_bonus_reservieren).
 *   Nur wer reserviert hat, sendet. nachricht_id ist je Eintrag und Mail fest,
 *   damit der Weiterleiter eine Wiederholung verwirft.
 */

import crypto from 'node:crypto';
import { isCleanText, isValidKurzcheckEmail } from '../shared/kurzcheck.js';
import { callRpc, readStorageConfig } from '../shared/kurzcheck-server.js';
import { CHECK_BONUS_FASSUNG } from '../shared/check-bonus-einwilligung.js';
import { baueBestaetigungsmail, baueSerienmail } from '../shared/check-bonus-mails.js';
import { createVersand } from '../shared/check-bonus-versand.js';
import { buildUtm, readClientKey } from './kurzcheck-lead.js';

const MAX_BODY_BYTES = 4096;
const SPEICHER_ZEITLIMIT_MS = 5000;
const RATE_MAX = 5;
const RATE_FENSTER_MS = 10 * 60 * 1000;
const MAX_BUCKETS = 2048;
// Je Lauf höchstens so viele Mails und höchstens LAUF_BUDGET_MS Laufzeit, damit der
// Cron sicher unter maxDuration (vercel.json, 60 s) bleibt. Rest folgt am nächsten Tag.
const SERIE_GRENZE = 50;
const LAUF_BUDGET_MS = 40000;
const VERMERK_VERSUCHE = 3;
const MIN_AUSFUELLZEIT_MS = 2000;

const FELDER = new Set(['first_name', 'email', 'serie', 'einwilligung_fassung', 'ergebnis', 'utm', 'website', 'elapsed_ms']);
const ERGEBNIS_FELDER = ['zuschuss', 'jahresbeitrag', 'geldbonus'];
const VORNAME = /^[\p{L}][\p{L}\s'-]{0,39}$/u;
const SCHLUESSEL = /^[A-Za-z0-9_-]{43}$/;
const ABMELDE_SCHLUESSEL = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([A-Za-z0-9_-]{43})$/;

export const EREIGNISSE = Object.freeze([
  'check_bonus_nicht_eingerichtet',
  'check_bonus_speichern_fehlgeschlagen',
  'check_bonus_versand_fehlgeschlagen',
  'check_bonus_vermerk_fehlgeschlagen',
]);

const melde = (logger, ereignis, status = null) => {
  if (!EREIGNISSE.includes(ereignis)) return;
  logger.error(JSON.stringify({ event: ereignis, status: Number.isInteger(status) ? status : null }));
};

export const istAktiv = (environment) => environment.CHECK_BONUS_AKTIV === 'true';

/** Basisadresse für Links in Mails. Außerhalb der Produktion auch lokal. */
export const leseBasisUrl = (environment) => {
  const wert = typeof environment.CHECK_BONUS_BASIS_URL === 'string' ? environment.CHECK_BONUS_BASIS_URL.trim().replace(/\/+$/, '') : '';
  if (!wert || environment.VERCEL_ENV === 'production') return 'https://healio.de';
  // Vorschau auf Vercel: nur die feste Zweig-Adresse dieses Deployments (VERCEL_BRANCH_URL).
  if (environment.VERCEL_ENV === 'preview' && typeof environment.VERCEL_BRANCH_URL === 'string'
    && /^[a-z0-9][a-z0-9-]{0,200}\.vercel\.app$/.test(environment.VERCEL_BRANCH_URL)
    && wert === `https://${environment.VERCEL_BRANCH_URL}`) return wert;
  return /^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(wert) ? wert : 'https://healio.de';
};

const leseSalz = (environment) => {
  const wert = typeof environment.LEAD_IP_SALT === 'string' ? environment.LEAD_IP_SALT.trim() : '';
  return wert !== '' ? wert : null;
};

/** Hintergrundarbeit nach der Antwort: auf Vercel über waitUntil, sonst direkt. */
const standardNachLaufen = (aufgabe) => {
  const kontext = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  if (typeof kontext?.waitUntil === 'function') { kontext.waitUntil(aufgabe()); return undefined; }
  return aufgabe();
};

const leseLinkGeheimnis = (environment) => {
  const wert = typeof environment.CHECK_BONUS_LINK_SECRET === 'string' ? environment.CHECK_BONUS_LINK_SECRET.trim() : '';
  return wert.length >= 32 && !/[\r\n]/.test(wert) ? wert : null;
};

export const abmeldeSignatur = (id, geheimnis) => crypto.createHmac('sha256', geheimnis).update(`abmelden:${id}`).digest('base64url');
export const sha256Hex = (wert) => crypto.createHash('sha256').update(wert).digest('hex');

const gleich = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const runde = (wert) => Math.round(wert * 100) / 100;

/** Prüft die Eintragung. Ergebnis: { ok, eintrag } | { ok: false, status, error } | { ok: true, still: true }. */
export const pruefeEintragung = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((key) => !FELDER.has(key))) {
    return { ok: false, status: 400, error: 'invalid_request' };
  }
  // Honigtopf oder zu schnell ausgefüllt: still annehmen, nichts tun.
  if (typeof body.website === 'string' && body.website.trim() !== '') return { ok: true, still: true };
  if (!Number.isFinite(body.elapsed_ms) || body.elapsed_ms < MIN_AUSFUELLZEIT_MS) return { ok: true, still: true };

  const vorname = typeof body.first_name === 'string' ? body.first_name.trim() : '';
  if (!VORNAME.test(vorname) || !isCleanText(vorname)) return { ok: false, status: 400, error: 'invalid_name' };
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!isValidKurzcheckEmail(email)) return { ok: false, status: 400, error: 'invalid_email' };
  if (typeof body.serie !== 'boolean') return { ok: false, status: 400, error: 'invalid_request' };
  if (body.einwilligung_fassung !== CHECK_BONUS_FASSUNG) return { ok: false, status: 400, error: 'consent_version' };

  const ergebnis = body.ergebnis;
  if (!ergebnis || typeof ergebnis !== 'object' || Array.isArray(ergebnis)
    || Object.keys(ergebnis).some((key) => !ERGEBNIS_FELDER.includes(key))
    || ERGEBNIS_FELDER.some((key) => !Number.isFinite(ergebnis[key]) || ergebnis[key] < 0 || ergebnis[key] > 5000)) {
    return { ok: false, status: 400, error: 'invalid_result' };
  }

  return {
    ok: true,
    eintrag: {
      first_name: vorname,
      email,
      serie: body.serie,
      einwilligung_fassung: CHECK_BONUS_FASSUNG,
      zuschuss: runde(ergebnis.zuschuss),
      jahresbeitrag: runde(ergebnis.jahresbeitrag),
      geldbonus: runde(ergebnis.geldbonus),
      utm: buildUtm(body.utm),
    },
  };
};

const isAllowedOrigin = (req, environment) => {
  const origin = req.headers.origin;
  if (origin === 'https://healio.de' || origin === 'https://www.healio.de') return true;
  for (const hostname of [environment.VERCEL_URL, environment.VERCEL_BRANCH_URL]) {
    if (typeof hostname === 'string' && /^[a-z0-9][a-z0-9-]{0,200}\.vercel\.app$/.test(hostname)
      && origin === `https://${hostname}`) return true;
  }
  // Lokaler Durchlauf: nur außerhalb der Produktion und nur mit gesetzter lokaler Basisadresse.
  const basis = leseBasisUrl(environment);
  return basis.startsWith('http://') && origin === basis;
};

const leseRoh = async (req) => {
  if (req.body !== undefined) {
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
    const roh = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body ?? '');
    if (Buffer.byteLength(roh, 'utf8') > MAX_BODY_BYTES) return null;
    return roh;
  }
  if (typeof req.on !== 'function') return null;
  return new Promise((resolve) => {
    const teile = [];
    let bytes = 0;
    const timer = setTimeout(() => resolve(null), 2000);
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) { clearTimeout(timer); resolve(null); return; }
      teile.push(Buffer.from(chunk));
    });
    req.on('end', () => { clearTimeout(timer); resolve(Buffer.concat(teile).toString('utf8')); });
    req.on('error', () => { clearTimeout(timer); resolve(null); });
  });
};

const leseJson = async (req) => {
  const roh = await leseRoh(req);
  if (roh && typeof roh === 'object') return roh;
  if (typeof roh !== 'string' || roh === '') return null;
  try { return JSON.parse(roh); } catch { return null; }
};

/** Dependency-Injektion nur für Tests und den lokalen Durchlauf. */
export const createCheckBonusHandler = ({
  environment = process.env,
  fetchImpl = (...args) => fetch(...args),
  versand = null,
  now = Date.now,
  randomBytes = (n) => crypto.randomBytes(n),
  randomUUID = () => crypto.randomUUID(),
  logger = console,
  nachLaufen = standardNachLaufen,
  uhr = () => Date.now(),
} = {}) => {
  const buckets = new Map();
  const sender = versand || createVersand({ environment, fetchImpl });
  const basis = leseBasisUrl(environment);

  const gebremst = (key) => {
    const zeit = now();
    for (const [k, b] of buckets) if (zeit - b.start >= RATE_FENSTER_MS) buckets.delete(k);
    const bucket = buckets.get(key);
    if (!bucket) {
      if (buckets.size >= MAX_BUCKETS) buckets.delete(buckets.keys().next().value);
      buckets.set(key, { start: zeit, count: 1 });
      return false;
    }
    bucket.count += 1;
    return bucket.count > RATE_MAX;
  };

  const rpc = async (storage, name, args) => {
    const { response, timedOut } = await callRpc({ storage, fetchImpl, name, args, timeoutMs: SPEICHER_ZEITLIMIT_MS });
    if (timedOut || !response) return { ok: false, status: null, daten: null };
    const daten = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, daten };
  };

  const abmeldeLinks = (id, geheimnis) => {
    const k = `${id}.${abmeldeSignatur(id, geheimnis)}`;
    return {
      abmeldeUrl: `${basis}/check/bonus/abmelden?k=${k}`,
      abmeldePostUrl: `${basis}/api/check-bonus?schritt=abmelden&k=${k}`,
    };
  };

  // Ergebnis: 'gesendet', 'belegt' (andere Ausführung oder nicht dran) oder 'fehler'.
  const sendeSerienmail = async (storage, geheimnis, eintrag, nr) => {
    const reserviert = await rpc(storage, 'check_bonus_reservieren', { p_id: eintrag.id, p_nr: nr });
    if (!reserviert.ok) { melde(logger, 'check_bonus_speichern_fehlgeschlagen', reserviert.status); return 'fehler'; }
    if (reserviert.daten !== true) return 'belegt';

    const links = abmeldeLinks(eintrag.id, geheimnis);
    const mail = baueSerienmail(nr, {
      vorname: eintrag.first_name,
      abmeldeUrl: links.abmeldeUrl,
      ergebnis: nr === 1 ? {
        zuschuss: Number(eintrag.zuschuss), jahresbeitrag: Number(eintrag.jahresbeitrag), geldbonus: Number(eintrag.geldbonus),
      } : null,
    });
    const ergebnis = await sender.senden({
      an: eintrag.email, betreff: mail.betreff, html: mail.html, text: mail.text,
      art: `mail-${nr}`, nachrichtId: `${eintrag.id}-mail-${nr}`, ...links,
    });
    if (!ergebnis.ok) {
      melde(logger, 'check_bonus_versand_fehlgeschlagen', ergebnis.status ?? null);
      // Sicher nicht angenommen: Reservierung lösen, nächster Lauf versucht es neu.
      await rpc(storage, 'check_bonus_freigeben', { p_id: eintrag.id, p_nr: nr });
      return 'fehler';
    }
    for (let versuch = 0; versuch < VERMERK_VERSUCHE; versuch += 1) {
      const vermerk = await rpc(storage, 'check_bonus_mail_vermerken', { p_id: eintrag.id, p_nr: nr });
      if (vermerk.ok) return 'gesendet';
      if (versuch === VERMERK_VERSUCHE - 1) melde(logger, 'check_bonus_vermerk_fehlgeschlagen', vermerk.status);
    }
    // Reservierung bleibt eine Stunde stehen; danach verwirft der Weiterleiter
    // die Wiederholung über die gleiche nachricht_id.
    return 'gesendet';
  };

  const einrichtung = () => {
    const storage = readStorageConfig(environment);
    const geheimnis = leseLinkGeheimnis(environment);
    const salz = leseSalz(environment);
    if (!istAktiv(environment) || !storage || !geheimnis || !salz || sender.art === 'aus') return null;
    return { storage, geheimnis, salz };
  };

  const eintragen = async (req, reply) => {
    const setup = einrichtung();
    if (!setup) { melde(logger, 'check_bonus_nicht_eingerichtet'); reply(503, { error: 'not_configured' }); return; }

    // Unbekannte Absenderadresse wie beim Kurzcheck: kein Prüfwert.
    const clientKey = readClientKey(req);
    const ipHash = clientKey ? crypto.createHmac('sha256', setup.salz).update(clientKey).digest('hex') : null;
    if (gebremst(ipHash || 'unbekannt')) { res429(reply); return; }

    const geprueft = pruefeEintragung(await leseJson(req));
    if (!geprueft.ok) { reply(geprueft.status, { error: geprueft.error }); return; }
    if (geprueft.still) { reply(202, { angenommen: true }); return; }

    const schluessel = randomBytes(32).toString('base64url');
    const id = randomUUID();
    const antwort = await rpc(setup.storage, 'check_bonus_eintragen', {
      p_eintrag: { id, ...geprueft.eintrag, ip_hash: ipHash, bestaetigung_sha256: sha256Hex(schluessel) },
    });
    if (!antwort.ok) {
      if (antwort.daten?.message === 'check_bonus_rate_limited') { res429(reply); return; }
      melde(logger, 'check_bonus_speichern_fehlgeschlagen', antwort.status);
      reply(502, { error: 'storage_failed' });
      return;
    }

    // Sofort und für jede Adresse gleich antworten; die Mail folgt danach.
    reply(202, { angenommen: true });
    if (antwort.daten?.senden !== true || typeof antwort.daten.id !== 'string') return;

    await nachLaufen(async () => {
      const mail = baueBestaetigungsmail({
        vorname: geprueft.eintrag.first_name,
        bestaetigungsUrl: `${basis}/check/bonus/bestaetigt?k=${schluessel}`,
      });
      const gesendet = await sender.senden({
        an: geprueft.eintrag.email, betreff: mail.betreff, html: mail.html, text: mail.text,
        art: 'bestaetigung', nachrichtId: `${antwort.daten.id}-bestaetigung-${sha256Hex(schluessel).slice(0, 16)}`,
      });
      if (!gesendet.ok) {
        // Kein Vermerk: Eine erneute Eintragung schickt dann sofort einen neuen Link.
        melde(logger, 'check_bonus_versand_fehlgeschlagen', gesendet.status ?? null);
        return;
      }
      const vermerk = await rpc(setup.storage, 'check_bonus_bestaetigung_vermerken', { p_id: antwort.daten.id, p_ok: true });
      if (!vermerk.ok) melde(logger, 'check_bonus_vermerk_fehlgeschlagen', vermerk.status);
    });
  };

  const bestaetigen = async (req, reply) => {
    const setup = einrichtung();
    if (!setup) { melde(logger, 'check_bonus_nicht_eingerichtet'); reply(503, { error: 'not_configured' }); return; }
    if (gebremst(`b:${sha256Hex(`${setup.salz}:${readClientKey(req) || 'unbekannt'}`)}`)) { res429(reply); return; }

    const body = await leseJson(req);
    const k = body && typeof body === 'object' ? body.k : null;
    if (typeof k !== 'string' || !SCHLUESSEL.test(k)) { reply(200, { ok: false }); return; }

    const antwort = await rpc(setup.storage, 'check_bonus_bestaetigen', { p_bestaetigung_sha256: sha256Hex(k) });
    if (!antwort.ok || !antwort.daten) {
      melde(logger, 'check_bonus_speichern_fehlgeschlagen', antwort.status);
      reply(502, { error: 'storage_failed' });
      return;
    }
    if (antwort.daten.ok !== true) { reply(200, { ok: false, abgelaufen: antwort.daten.abgelaufen === true }); return; }

    // Mail 1 nur beim ersten Bestätigen; scheitert sie, holt der tägliche Lauf sie nach.
    if (antwort.daten.neu === true && antwort.daten.mail_1_offen === true) {
      await sendeSerienmail(setup.storage, setup.geheimnis, antwort.daten, 1);
    }
    reply(200, antwort.daten.neu === false ? { ok: true, schon: true } : { ok: true });
  };

  const abmelden = async (req, reply, url) => {
    const setup = einrichtung();
    if (!setup) { melde(logger, 'check_bonus_nicht_eingerichtet'); reply(503, { error: 'not_configured' }); return; }
    const body = await leseJson(req);
    const k = (body && typeof body === 'object' && typeof body.k === 'string') ? body.k : url.searchParams.get('k');
    const treffer = typeof k === 'string' ? ABMELDE_SCHLUESSEL.exec(k) : null;
    if (!treffer || !gleich(treffer[2], abmeldeSignatur(treffer[1], setup.geheimnis))) { reply(400, { ok: false }); return; }

    const antwort = await rpc(setup.storage, 'check_bonus_abmelden', { p_id: treffer[1] });
    if (!antwort.ok) {
      melde(logger, 'check_bonus_speichern_fehlgeschlagen', antwort.status);
      reply(502, { ok: false });
      return;
    }
    reply(200, { ok: true });
  };

  const serie = async (req, reply) => {
    const cron = typeof environment.CRON_SECRET === 'string' ? environment.CRON_SECRET.trim() : '';
    if (cron.length < 32) { reply(503, { error: 'not_configured' }); return; }
    if (!gleich(req.headers.authorization || '', `Bearer ${cron}`)) { reply(401, { error: 'unauthorized' }); return; }
    const setup = einrichtung();
    if (!setup) { reply(200, { uebersprungen: true }); return; }

    const antwort = await rpc(setup.storage, 'check_bonus_faellige', { p_grenze: SERIE_GRENZE });
    if (!antwort.ok || !Array.isArray(antwort.daten)) {
      melde(logger, 'check_bonus_speichern_fehlgeschlagen', antwort.status);
      reply(502, { error: 'storage_failed' });
      return;
    }
    const start = uhr();
    let gesendet = 0;
    let fehlgeschlagen = 0;
    let belegt = 0;
    for (const eintrag of antwort.daten) {
      if (uhr() - start > LAUF_BUDGET_MS) break;
      const nr = Number(eintrag?.nr);
      if (!Number.isInteger(nr) || nr < 1 || nr > 5 || typeof eintrag.id !== 'string') continue;
      const ergebnis = await sendeSerienmail(setup.storage, setup.geheimnis, eintrag, nr);
      if (ergebnis === 'gesendet') gesendet += 1;
      else if (ergebnis === 'belegt') belegt += 1;
      else fehlgeschlagen += 1;
    }
    reply(fehlgeschlagen > 0 && gesendet === 0 ? 502 : 200, { gesendet, fehlgeschlagen, belegt });
  };

  const res429 = (reply) => reply(429, { error: 'too_many_requests' });

  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const reply = (status, body) => res.status(status).json(body);
    const url = new URL(req.url || '/', 'https://healio.de');
    const schritt = url.searchParams.get('schritt');

    if (schritt === 'serie') {
      if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); reply(405, { error: 'method_not_allowed' }); return; }
      await serie(req, reply);
      return;
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); reply(405, { error: 'method_not_allowed' }); return; }

    // Ein-Klick-Abmeldung kommt vom Mailanbieter ohne Origin; der signierte Schlüssel reicht.
    if (schritt === 'abmelden') { await abmelden(req, reply, url); return; }

    if (!isAllowedOrigin(req, environment)) { reply(403, { error: 'forbidden_origin' }); return; }
    if (typeof req.headers['content-type'] !== 'string'
      || !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'])) {
      reply(415, { error: 'json_required' });
      return;
    }
    if (schritt === 'eintragen') { await eintragen(req, reply); return; }
    if (schritt === 'bestaetigen') { await bestaetigen(req, reply); return; }
    reply(404, { error: 'unknown_step' });
  };
};

export default createCheckBonusHandler();
