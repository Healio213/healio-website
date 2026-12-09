/**
 * Serienlauf der Eintragung /check/bonus von diesem Rechner aus, nur für den
 * Test der Vorschau-Version (der tägliche Vercel-Lauf geht nur in Produktion).
 *
 * Aufrufe (im Ordner der Arbeitskopie):
 *   node scripts/check-bonus-serie-lokal.mjs --nur-an info@healio.de
 *       Probelauf: liest nur, wie viele Mails fällig sind. Sendet nichts.
 *   node scripts/check-bonus-serie-lokal.mjs --nur-an info@healio.de --ausfuehren
 *       ruft den echten Handler (api/check-bonus.js, schritt=serie) auf:
 *       echte Datenbank, echter Weiterleiter.
 *   node scripts/check-bonus-serie-lokal.mjs --nur-an info@healio.de --zurueckdatieren-sql
 *       gibt nur das SQL aus, das die eine Testzeile dieser Adresse so
 *       zurückdatiert, dass die nächste Mail fällig wird. Führt nichts aus.
 *
 * Einstellungen nur aus .geheim/vorschau.env (KEY=VALUE, Modus 600, nie
 * ausgegeben). Schutz: Abbruch bei VERCEL_ENV=production; vor dem Senden
 * Abfrage der Fälligen, Abbruch bei mehr als einem Eintrag oder einer anderen
 * Adresse als --nur-an; zusätzlich sieht der Handler nur Einträge dieser Adresse.
 * Ausgegeben werden nur Zahlen.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { callRpc, readStorageConfig } from '../shared/kurzcheck-server.js';
import { createCheckBonusHandler } from '../api/check-bonus.js';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ENV_DATEI = path.join(REPO, '.geheim', 'vorschau.env');
const MAIL = /^[^\s@'"\\]{1,64}@[^\s@.'"\\]{1,63}(?:\.[^\s@.'"\\]{1,63}){1,4}$/;
const PLAN = { 2: 1, 3: 2, 4: 3, 5: 5 };

export class Abbruch extends Error {}

export const leseEnvDatei = (datei = ENV_DATEI) => {
  if (!fs.existsSync(datei)) throw new Abbruch(`${path.basename(datei)} fehlt.`);
  if ((fs.statSync(datei).mode & 0o077) !== 0) throw new Abbruch(`${path.basename(datei)} ist für andere lesbar. Bitte Modus 600.`);
  const werte = {};
  for (const roh of fs.readFileSync(datei, 'utf8').split('\n')) {
    const zeile = roh.trim();
    if (!zeile || zeile.startsWith('#') || !zeile.includes('=')) continue;
    const stelle = zeile.indexOf('=');
    const name = zeile.slice(0, stelle).replace(/^export\s+/, '').trim();
    werte[name] = zeile.slice(stelle + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return werte;
};

export const leseArgumente = (argv) => {
  const args = { ausfuehren: false, sql: false, nurAn: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--ausfuehren') args.ausfuehren = true;
    else if (argv[i] === '--zurueckdatieren-sql') args.sql = true;
    else if (argv[i] === '--nur-an') { args.nurAn = String(argv[i + 1] || '').trim().toLowerCase(); i += 1; } else throw new Abbruch(`Unbekanntes Argument ${argv[i]}.`);
  }
  if (!args.nurAn || !MAIL.test(args.nurAn)) throw new Abbruch('--nur-an <Adresse> ist Pflicht.');
  if (args.ausfuehren && args.sql) throw new Abbruch('--ausfuehren und --zurueckdatieren-sql nicht zusammen.');
  return args;
};

/** SQL für genau die eine Zeile dieser Adresse (E-Mail ist eindeutig). Wird nur ausgegeben. */
export const zurueckdatierenSql = (adresse) => {
  if (!MAIL.test(adresse)) throw new Abbruch('Ungültige Adresse.');
  const tage = `case serie_stand + 1 ${Object.entries(PLAN).map(([nr, t]) => `when ${nr} then ${t}`).join(' ')} else 0 end`;
  return [
    '-- Nächste Mail der Reihe für genau diese Testzeile fällig machen.',
    'update public.check_bonus_eintragungen',
    `   set bestaetigt_am = least(bestaetigt_am, now() - make_interval(days => ${tage}) - interval '1 hour'),`,
    "       serie_letzte_am = least(serie_letzte_am, now() - interval '13 hours'),",
    '       versand_seit = null',
    ` where email = '${adresse.replace(/'/g, "''")}'`,
    '   and bestaetigt_am is not null',
    '   and serie',
    '   and serie_stand between 1 and 4;',
    '-- Erwartet: UPDATE 1. Bei UPDATE 0: Adresse nicht bestätigt, ohne Häkchen oder Reihe schon durch.',
  ].join('\n');
};

/** Kern, mit Einspritzpunkten für die Selbstprüfung. Gibt nur Zahlen zurück. */
export const serieLokal = async ({ args, environment, fetchImpl = (...a) => fetch(...a), logger = { error: () => {} } }) => {
  if (args.sql) return { sql: zurueckdatierenSql(args.nurAn) };
  if (environment.VERCEL_ENV === 'production') throw new Abbruch('VERCEL_ENV=production. Abbruch.');
  if (environment.VERCEL_ENV !== 'preview') throw new Abbruch('VERCEL_ENV=preview muss in der Datei stehen.');
  const storage = readStorageConfig(environment);
  if (!storage) throw new Abbruch('Datenbank-Einstellungen fehlen in der Datei.');
  if (String(environment.CRON_SECRET || '').trim().length < 32) throw new Abbruch('CRON_SECRET fehlt oder ist zu kurz.');

  const vorher = await callRpc({ storage, fetchImpl, name: 'check_bonus_faellige', args: { p_grenze: 200 }, timeoutMs: 8000 });
  const liste = vorher.response?.ok ? await vorher.response.json().catch(() => null) : null;
  if (!Array.isArray(liste)) throw new Abbruch('Fällige ließen sich nicht abfragen.');
  const ergebnis = { faellig: liste.length, gesendet: 0, fehlgeschlagen: 0, belegt: 0 };
  if (liste.length > 1) throw new Abbruch(`${liste.length} Einträge fällig, erwartet höchstens einer. Abbruch, nichts gesendet.`);
  if (liste.length === 1 && String(liste[0].email || '').toLowerCase() !== args.nurAn) {
    throw new Abbruch('Der fällige Eintrag geht an eine andere Adresse. Abbruch, nichts gesendet.');
  }
  if (liste.length === 1) ergebnis.mail = Number(liste[0].nr);
  if (!args.ausfuehren || liste.length === 0) return ergebnis;

  // Zweite Sicherung: Der Handler sieht nur Einträge der erlaubten Adresse.
  const nurDieseAdresse = async (url, optionen) => {
    const antwort = await fetchImpl(url, optionen);
    if (!String(url).endsWith('/rest/v1/rpc/check_bonus_faellige') || !antwort.ok) return antwort;
    const daten = await antwort.json().catch(() => []);
    const gefiltert = Array.isArray(daten) ? daten.filter((e) => String(e.email || '').toLowerCase() === args.nurAn).slice(0, 1) : [];
    return new Response(JSON.stringify(gefiltert), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const handler = createCheckBonusHandler({ environment, fetchImpl: nurDieseAdresse, logger });
  const res = { status: 0, body: null };
  await handler({
    method: 'GET', url: '/api/check-bonus?schritt=serie', headers: { authorization: `Bearer ${String(environment.CRON_SECRET).trim()}` },
  }, { setHeader: () => {}, status(c) { res.status = c; return this; }, json(p) { res.body = p; return this; } });
  if (res.body?.uebersprungen) throw new Abbruch('Handler hat übersprungen: Einstellungen unvollständig (CHECK_BONUS_AKTIV, Versand, LINK-Geheimnis, LEAD_IP_SALT).');
  if (res.status >= 400 && res.status !== 502) throw new Abbruch(`Handler antwortet mit Status ${res.status}.`);
  return { ...ergebnis, gesendet: res.body?.gesendet ?? 0, fehlgeschlagen: res.body?.fehlgeschlagen ?? 0, belegt: res.body?.belegt ?? 0 };
};

const main = async () => {
  try {
    const args = leseArgumente(process.argv.slice(2));
    if (args.sql) { console.log(zurueckdatierenSql(args.nurAn)); return; }
    const ergebnis = await serieLokal({ args, environment: leseEnvDatei(), logger: console });
    console.log(`${args.ausfuehren ? 'LAUF' : 'PROBELAUF (nichts gesendet)'}: fällig ${ergebnis.faellig}${ergebnis.mail ? ` (Mail ${ergebnis.mail})` : ''}, gesendet ${ergebnis.gesendet}, gescheitert ${ergebnis.fehlgeschlagen}, belegt ${ergebnis.belegt}`);
  } catch (fehler) {
    console.error(`Abbruch: ${fehler instanceof Abbruch ? fehler.message : 'unerwarteter Fehler'}`);
    process.exitCode = 2;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
