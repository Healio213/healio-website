/**
 * Verhaltenstest für die Eintragung /check/bonus (api/check-bonus.js) mit
 * nachgebildeter Datenbank (scripts/lib/check-bonus-fake-supabase.mjs) und
 * nachgebildetem Versand. Es geht keine Mail hinaus, nichts wird gespeichert.
 *
 * Ausführen: npm run test:check-bonus
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createCheckBonusHandler, abmeldeSignatur, leseBasisUrl, pruefeEintragung } from '../api/check-bonus.js';
import { CHECK_BONUS_FASSUNG } from '../shared/check-bonus-einwilligung.js';
import { checkBonusTitel } from '../src/content/check-bonus.js';
import { baueBestaetigungsmail, baueSerienmail, abschlussUrl, MAIL_NUMMERN } from '../shared/check-bonus-mails.js';
import { createVersand } from '../shared/check-bonus-versand.js';
import { createFakeSupabase } from './lib/check-bonus-fake-supabase.mjs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// Die Prüfungen setzen den IKK-Stand selbst über den Zeitpunkt (jetzt). Ein von außen
// erzwungener Stand (IKK_BONUS_STAND=2026|2027) würde ihn überdecken.
delete process.env.IKK_BONUS_STAND;
const TOKEN = 'x'.repeat(40);
const LINK = 'l'.repeat(40);
const CRON = 'c'.repeat(40);
const TAG = 24 * 3600000;

const aufbau = ({ start = Date.parse('2027-01-11T09:00:00+01:00'), env = {}, versandOk = true, versandImpl = null } = {}) => {
  let jetzt = start;
  const now = () => jetzt;
  const db = createFakeSupabase({ token: TOKEN, now });
  const mails = [];
  const versand = versandImpl ? { art: 'test', senden: (mail) => versandImpl(mail, mails) }
    : { art: 'test', senden: async (mail) => { mails.push(mail); return versandOk ? { ok: true } : { ok: false, grund: 'test' }; } };
  const environment = {
    CHECK_BONUS_AKTIV: 'true', SUPABASE_URL: db.url, SUPABASE_PUBLISHABLE_KEY: 'pk', KURZCHECK_INGEST_TOKEN: TOKEN,
    CHECK_BONUS_LINK_SECRET: LINK, CRON_SECRET: CRON, LEAD_IP_SALT: 'salz', ...env,
  };
  const logs = [];
  const handler = createCheckBonusHandler({ environment, fetchImpl: db.fetchImpl, versand, now, logger: { error: (z) => logs.push(z) } });
  return { db, mails, handler, logs, environment, now, weiter: (ms) => { jetzt += ms; }, setze: (ms) => { jetzt = ms; } };
};

const rufe = async (handler, { schritt, method = 'POST', body, headers = {}, query = '' }) => {
  const res = { status: 0, body: null, headers: {} };
  const req = {
    method,
    url: `/api/check-bonus?schritt=${schritt}${query}`,
    headers: { origin: 'https://healio.de', 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    socket: { remoteAddress: '203.0.113.7' },
  };
  await handler(req, {
    setHeader: (k, v) => { res.headers[k] = v; },
    status(code) { res.status = code; return this; },
    json(payload) { res.body = payload; return this; },
  });
  return res;
};

const eintrag = (extra = {}) => ({
  first_name: 'Anna', email: 'anna@example.com', serie: true, einwilligung_fassung: CHECK_BONUS_FASSUNG,
  ergebnis: { zuschuss: 360, jahresbeitrag: 379.68, geldbonus: 120 }, utm: { utm_source: 'meta' }, website: '', elapsed_ms: 9000, ...extra,
});

const schluesselAus = (mail) => /bestaetigt\?k=([A-Za-z0-9_-]{43})/.exec(mail.html)[1];
const cron = (handler) => rufe(handler, { schritt: 'serie', method: 'GET', headers: { authorization: `Bearer ${CRON}` } });

test('Eintragen schickt genau eine Bestätigungsmail und speichert nur das Nötige', async () => {
  const t = aufbau();
  const res = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  assert.equal(res.status, 202);
  assert.deepEqual(res.body, { angenommen: true });
  assert.equal(t.mails.length, 1);
  assert.equal(t.mails[0].art, 'bestaetigung');
  assert.equal(t.mails[0].an, 'anna@example.com');
  assert.match(t.mails[0].html, /Adresse bestätigen/);
  assert.doesNotMatch(t.mails[0].html, /Wunschtermin/, 'Bestätigungsmail ohne Werbeinhalt');
  const [row] = t.db.eintraege.values();
  assert.equal(row.bestaetigt_am, null);
  assert.equal(row.zuschuss, 360);
  assert.equal(row.ip_hash.length, 64, 'nur Prüfwert der IP');
  assert.ok(!JSON.stringify(row).includes('203.0.113.7'), 'keine Klartext-IP');
  assert.notEqual(row.bestaetigung_sha256, schluesselAus(t.mails[0]), 'Schlüssel nur als Hash gespeichert');
});

test('Aktivitäten oder fremde Felder werden abgelehnt', () => {
  assert.equal(pruefeEintragung({ ...eintrag(), aktivitaeten: ['zahn'] }).error, 'invalid_request');
  assert.equal(pruefeEintragung(eintrag({ ergebnis: { zuschuss: 1, jahresbeitrag: 1, geldbonus: 1, kurs: true } })).error, 'invalid_result');
  assert.equal(pruefeEintragung(eintrag({ ergebnis: { zuschuss: -1, jahresbeitrag: 1, geldbonus: 1 } })).error, 'invalid_result');
  assert.equal(pruefeEintragung(eintrag({ einwilligung_fassung: 'alt' })).error, 'consent_version');
  assert.equal(pruefeEintragung(eintrag({ email: 'kein-mail' })).error, 'invalid_email');
  assert.equal(pruefeEintragung(eintrag({ first_name: '<b>' })).error, 'invalid_name');
});

test('Honigtopf und Sofort-Absenden werden still angenommen, aber nicht gespeichert', async () => {
  const t = aufbau();
  for (const extra of [{ website: 'spam' }, { elapsed_ms: 300 }]) {
    const res = await rufe(t.handler, { schritt: 'eintragen', body: eintrag(extra) });
    assert.equal(res.status, 202);
  }
  assert.equal(t.db.eintraege.size, 0);
  assert.equal(t.mails.length, 0);
});

test('Bestätigen schickt Mail 1 mit Ergebnis und Abmeldelink, nur einmal', async () => {
  const t = aufbau();
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  const k = schluesselAus(t.mails[0]);
  const res = await rufe(t.handler, { schritt: 'bestaetigen', body: { k } });
  assert.deepEqual(res.body, { ok: true });
  assert.equal(t.mails.length, 2);
  const mail1 = t.mails[1];
  assert.equal(mail1.art, 'mail-1');
  assert.equal(mail1.betreff, 'Deine Auswertung, Anna');
  assert.match(mail1.html, /360 €/);
  assert.match(mail1.html, /379,68 €/);
  assert.match(mail1.html, /120 €/);
  assert.match(mail1.html, /check\/bonus\/abmelden\?k=/);
  assert.ok(mail1.abmeldePostUrl.includes('schritt=abmelden'));
  const [row] = t.db.eintraege.values();
  assert.equal(row.serie_stand, 1);
  assert.ok(t.db.nachweise.has(row.id), 'Einwilligungsnachweis angelegt');

  assert.equal(row.bestaetigung_sha256, null, 'Schlüssel nach Bestätigung geleert');
  const nochmal = await rufe(t.handler, { schritt: 'bestaetigen', body: { k } });
  assert.deepEqual(nochmal.body, { ok: true, schon: true }, 'zweiter Klick: schon bestätigt');
  assert.equal(t.mails.length, 2, 'kein zweites Mal Mail 1');
});

test('Abgelaufener oder falscher Schlüssel bestätigt nicht', async () => {
  const t = aufbau();
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  const k = schluesselAus(t.mails[0]);
  assert.deepEqual((await rufe(t.handler, { schritt: 'bestaetigen', body: { k: 'A'.repeat(43) } })).body, { ok: false, abgelaufen: false });
  assert.deepEqual((await rufe(t.handler, { schritt: 'bestaetigen', body: { k: 'kurz' } })).body, { ok: false });
  t.weiter(49 * 3600000);
  assert.deepEqual((await rufe(t.handler, { schritt: 'bestaetigen', body: { k } })).body, { ok: false, abgelaufen: true });
  assert.equal(t.mails.length, 1);
  t.weiter(6 * TAG);
  t.db.loeschlauf();
  assert.equal(t.db.eintraege.size, 0, 'unbestätigt nach 7 Tagen gelöscht');
});

test('Doppelte Eintragung verrät nichts und schickt nicht doppelt', async () => {
  const t = aufbau();
  const erste = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  const zweite = await rufe(t.handler, { schritt: 'eintragen', body: eintrag({ first_name: 'Bea' }) });
  assert.deepEqual(zweite, erste);
  assert.equal(t.mails.length, 1, 'innerhalb von 10 Minuten keine zweite Bestätigung');

  t.weiter(11 * 60000);
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  assert.equal(t.mails.length, 2, 'nach 10 Minuten neuer Link');
  const k = schluesselAus(t.mails[1]);
  await rufe(t.handler, { schritt: 'bestaetigen', body: { k } });
  const dritte = await rufe(t.handler, { schritt: 'eintragen', body: eintrag({ first_name: 'Eve', serie: false }) });
  assert.deepEqual(dritte, erste, 'gleiche Antwort auch bei bestätigter Adresse');
  assert.equal(t.mails.length, 3, 'nur Mail 1 dazu, keine Bestätigung für Fremde');
  const [row] = t.db.eintraege.values();
  assert.equal(row.first_name, 'Anna', 'bestätigte Eintragung bleibt unverändert');
  assert.equal(row.serie, true);
});

test('Abmelden sperrt die Adresse dauerhaft, falsche Signatur wird abgelehnt', async () => {
  const t = aufbau();
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  await rufe(t.handler, { schritt: 'bestaetigen', body: { k: schluesselAus(t.mails[0]) } });
  const [row] = t.db.eintraege.values();

  const falsch = await rufe(t.handler, { schritt: 'abmelden', body: { k: `${row.id}.${'A'.repeat(43)}` }, headers: { origin: undefined } });
  assert.equal(falsch.status, 400);

  // Ein-Klick-Abmeldung des Mailprogramms: ohne Origin, Schlüssel in der Adresse.
  const k = `${row.id}.${abmeldeSignatur(row.id, LINK)}`;
  const res = await rufe(t.handler, { schritt: 'abmelden', query: `&k=${k}`, headers: { origin: undefined, 'content-type': 'application/x-www-form-urlencoded' } });
  assert.deepEqual(res.body, { ok: true });
  assert.equal(t.db.eintraege.size, 0, 'Eintrag gelöscht');
  assert.equal(t.db.sperrliste.size, 1, 'auf der Sperrliste');
  assert.ok(t.db.nachweise.get(row.id).widerrufen_am, 'Widerruf im Nachweis');

  const vorher = t.mails.length;
  const neu = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  assert.equal(neu.status, 202);
  assert.equal(t.mails.length, vorher, 'gesperrte Adresse bekommt keine Mail');
  t.weiter(6 * TAG);
  await cron(t.handler);
  assert.equal(t.mails.length, vorher, 'keine Serienmail nach Abmeldung');

  const wiederholt = await rufe(t.handler, { schritt: 'abmelden', body: { k } });
  assert.deepEqual(wiederholt.body, { ok: true }, 'zweites Abmelden ist harmlos');
});

test('Serie: Mails 2 bis 5 nur mit Häkchen, nach Plan und nie doppelt', async () => {
  const t = aufbau();
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag({ email: 'ben@example.com', first_name: 'Ben', serie: false }), headers: { 'x-forwarded-for': '203.0.113.8' } });
  for (const mail of t.mails.filter((m) => m.art === 'bestaetigung')) {
    await rufe(t.handler, { schritt: 'bestaetigen', body: { k: schluesselAus(mail) } });
  }
  const anAnna = () => t.mails.filter((m) => m.an === 'anna@example.com' && m.art.startsWith('mail-')).map((m) => m.art);
  const anBen = () => t.mails.filter((m) => m.an === 'ben@example.com' && m.art.startsWith('mail-')).map((m) => m.art);
  assert.deepEqual(anAnna(), ['mail-1']);
  assert.deepEqual(anBen(), ['mail-1']);

  await cron(t.handler);
  assert.deepEqual(anAnna(), ['mail-1'], 'am selben Tag nichts');
  const plan = { 1: 'mail-2', 2: 'mail-3', 3: 'mail-4', 4: null, 5: 'mail-5', 6: null, 7: null };
  for (let tag = 1; tag <= 7; tag += 1) {
    t.setze(Date.parse('2027-01-11T09:00:00+01:00') + tag * TAG - 2 * 3600000);
    await cron(t.handler);
    await cron(t.handler);
    if (plan[tag]) assert.equal(anAnna().at(-1), plan[tag], `Tag ${tag}`);
  }
  assert.deepEqual(anAnna(), ['mail-1', 'mail-2', 'mail-3', 'mail-4', 'mail-5']);
  assert.deepEqual(anBen(), ['mail-1'], 'ohne Häkchen nur Mail 1');
  for (const mail of t.mails.filter((m) => m.art.startsWith('mail-'))) {
    assert.match(mail.html, /Hier abmelden\./);
    assert.match(mail.text, /Abmelden: /);
  }
});

test('Mail 1 wird nachgeholt, wenn sie beim Bestätigen scheitert', async () => {
  const t = aufbau();
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  const k = schluesselAus(t.mails[0]);
  const fehlversand = createCheckBonusHandler({
    environment: t.environment,
    fetchImpl: t.db.fetchImpl, versand: { art: 'test', senden: async () => ({ ok: false }) }, logger: { error: () => {} },
  });
  assert.deepEqual((await rufe(fehlversand, { schritt: 'bestaetigen', body: { k } })).body, { ok: true });
  assert.equal([...t.db.eintraege.values()][0].serie_stand, 0);
  await cron(t.handler);
  assert.equal(t.mails.at(-1).art, 'mail-1');
  assert.equal([...t.db.eintraege.values()][0].serie_stand, 1);
});

test('Ohne Schalter, Versandweg oder Geheimnisse passiert nichts', async () => {
  for (const env of [{ CHECK_BONUS_AKTIV: 'false' }, { CHECK_BONUS_LINK_SECRET: 'kurz' }, { KURZCHECK_INGEST_TOKEN: '' }, { LEAD_IP_SALT: '' }]) {
    const t = aufbau({ env });
    const res = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
    assert.equal(res.status, 503);
    assert.equal(t.mails.length, 0);
  }
  const ohneVersand = createCheckBonusHandler({
    environment: { CHECK_BONUS_AKTIV: 'true', SUPABASE_URL: 'https://x.test', SUPABASE_PUBLISHABLE_KEY: 'pk', KURZCHECK_INGEST_TOKEN: TOKEN, CHECK_BONUS_LINK_SECRET: LINK },
    fetchImpl: async () => { throw new Error('darf nicht aufgerufen werden'); }, logger: { error: () => {} },
  });
  assert.equal((await rufe(ohneVersand, { schritt: 'eintragen', body: eintrag() })).status, 503);
});

test('Herkunft, Methode und Cron-Schlüssel werden geprüft', async () => {
  const t = aufbau();
  assert.equal((await rufe(t.handler, { schritt: 'eintragen', body: eintrag(), headers: { origin: 'https://boese.example' } })).status, 403);
  assert.equal((await rufe(t.handler, { schritt: 'eintragen', method: 'GET' })).status, 405);
  assert.equal((await rufe(t.handler, { schritt: 'serie', method: 'GET' })).status, 401);
  assert.equal((await rufe(t.handler, { schritt: 'serie', method: 'GET', headers: { authorization: 'Bearer falsch' } })).status, 401);
});

test('Massenabsendungen werden gebremst', async () => {
  const t = aufbau();
  const status = [];
  for (let i = 0; i < 7; i += 1) {
    status.push((await rufe(t.handler, { schritt: 'eintragen', body: eintrag({ email: `p${i}@example.com` }) })).status);
  }
  assert.deepEqual(status.slice(0, 5), [202, 202, 202, 202, 202]);
  assert.equal(status[5], 429);
});

test('Versandschicht: Standard aus, Ordner nie in Produktion, Relay nur an eigene Adressen', async () => {
  assert.equal(createVersand({ environment: {} }).art, 'aus');
  assert.equal(createVersand({ environment: { CHECK_BONUS_VERSAND: 'ordner', CHECK_BONUS_VERSAND_ORDNER: '/tmp/x', VERCEL_ENV: 'production' } }).art, 'aus');
  assert.equal(createVersand({ environment: { CHECK_BONUS_VERSAND: 'relay', CHECK_BONUS_VERSAND_URL: 'https://fremd.example/hook', CHECK_BONUS_VERSAND_SECRET: 's'.repeat(40) } }).art, 'aus');
  const gesendet = [];
  const relay = createVersand({
    environment: { CHECK_BONUS_VERSAND: 'relay', CHECK_BONUS_VERSAND_URL: 'https://n8n.healio.de/webhook/healio-check-bonus-mail', CHECK_BONUS_VERSAND_SECRET: 's'.repeat(40) },
    fetchImpl: async (url, opt) => { gesendet.push({ url, opt }); return new Response('{"accepted":true}', { status: 200 }); },
  });
  assert.equal(relay.art, 'relay');
  assert.deepEqual(await relay.senden({ an: 'a@b.de', betreff: 'x', html: '<p>x</p>', text: 'x', art: 'mail-1', abmeldeUrl: 'u' }), { ok: true });
  assert.equal(gesendet[0].opt.headers['x-healio-check-bonus-secret'], 's'.repeat(40));
});

test('Mailtexte: Wortlaut, Abmeldelink, keine Gedankenstriche, Werte maskiert', () => {
  for (const nr of MAIL_NUMMERN) {
    const mail = baueSerienmail(nr, { vorname: 'Anna', abmeldeUrl: 'https://healio.de/check/bonus/abmelden?k=x', ergebnis: { zuschuss: 1, jahresbeitrag: 2, geldbonus: 3 } });
    assert.match(mail.html, /Du willst diese Mails nicht mehr\?/);
    assert.match(mail.html, /Impressum/);
    assert.doesNotMatch(mail.html + mail.text, /[–—]/);
    assert.match(mail.html, /Viele Grüße<br>Frank/);
    assert.equal(nr === 1, mail.html.includes('Dein Ergebnis aus dem Bonus-Check'));
  }
  assert.throws(() => baueSerienmail(2, { vorname: 'Anna' }), /abmeldelink_fehlt/);
  const boese = baueBestaetigungsmail({ vorname: '<script>', bestaetigungsUrl: 'https://healio.de/x?a="b' });
  assert.doesNotMatch(boese.html, /<script>/);
});

test('IKK-Werte nur nach Fassung A: bis 31.12.2026 mit „Ab 2027“, danach ohne, nie der alte Dreiklang', () => {
  const vor = Date.UTC(2026, 11, 31, 22, 59, 59);
  const nach = Date.UTC(2026, 11, 31, 23, 0, 0);
  const alt = baueSerienmail(1, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: vor });
  const neu = baueSerienmail(1, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: nach });
  for (const f of [alt.html, alt.text]) {
    assert.match(f, /Ab 2027 gibt es bei der IKK classic laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz, in der Regel kommen 400 bis 500 Euro zusammen\./);
  }
  for (const f of [neu.html, neu.text]) {
    assert.match(f, /Bei der IKK classic gibt es laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz, in der Regel kommen 400 bis 500 Euro zusammen\./);
    assert.doesNotMatch(f, /Ab 2027 gibt es/);
  }
  for (const nr of MAIL_NUMMERN) {
    for (const jetzt of [vor, nach]) {
      const m = baueSerienmail(nr, { vorname: 'Anna', abmeldeUrl: 'u', jetzt, ergebnis: { zuschuss: 360, jahresbeitrag: 379.68, geldbonus: 120 } });
      assert.doesNotMatch(m.html + m.text + m.betreff, /810|1\.155|400 bis 700|700 Euro/, `Mail ${nr}`);
    }
  }
  assert.match(baueSerienmail(1, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: vor, ergebnis: { zuschuss: 1, jahresbeitrag: 2, geldbonus: 3 } }).html, /Bonuswerten der IKK classic ab 2027\./);
  assert.match(baueSerienmail(1, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: nach, ergebnis: { zuschuss: 1, jahresbeitrag: 2, geldbonus: 3 } }).html, /Bonuswerten der IKK classic 2027\./);
  assert.equal(checkBonusTitel(2, vor), 'Ab 2027 bei der IKK classic laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz.');
  assert.equal(checkBonusTitel(2, nach), 'Bei der IKK classic laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz.');
  assert.equal(checkBonusTitel(1, vor), checkBonusTitel(1, nach));
});

test('Mail 2: Rechenbeispiel nur mit Werten ab 2027 (130 Euro Geldbonus, 390 Euro Zuschuss, höchstens 500 Euro)', () => {
  const vor = Date.UTC(2026, 11, 31, 22, 59, 59);
  const nach = Date.UTC(2026, 11, 31, 23, 0, 0);
  const alt = baueSerienmail(2, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: vor });
  const neu = baueSerienmail(2, { vorname: 'Anna', abmeldeUrl: 'u', jetzt: nach });
  for (const fassung of [alt.html, alt.text]) {
    assert.match(fassung, /das Dreifache, ab 2027 laut Satzung bis zu 500 Euro im Jahr und höchstens bis zur Höhe ihres Beitrags/);
  }
  for (const fassung of [neu.html, neu.text]) {
    assert.match(fassung, /das Dreifache, laut Satzung bis zu 500 Euro im Jahr und höchstens bis zur Höhe ihres Beitrags/);
  }
  for (const fassung of [alt.html, alt.text, neu.html, neu.text]) {
    assert.match(fassung, /130 Euro Geldbonus zusammen, werden daraus 390 Euro Zuschuss/);
    assert.doesNotMatch(fassung, /400 Euro|810|zweimal im Jahr zur Zahnvorsorge|\[IKK_BEISPIEL\]/);
  }
});

// Seit 15.12.2026 (Franks Entscheidung) rechnen alle Darstellungen des Rechners mit
// den Werten ab 2027 und demselben Deckel; die schlanke Darstellung zeigt dieselben Zahlen wie bisher.
test('Rechner: Werte ab 2027 und Deckel 500 in allen Darstellungen, auch auf der Check-Seite', () => {
  const quelle = read('src/components/sections/ambulant/AmbulantBonusCalculator.jsx');
  assert.match(quelle, /\{ id: 'zahn', cash: 10, subsidy: 30,/);
  assert.match(quelle, /\{ id: 'impfung', cash: 10, subsidy: 30,/);
  assert.match(quelle, /\{ id: 'mutterschaft', cash: 100, subsidy: 300 \}/);
  assert.match(quelle, /subsidyCap: IKK_ZUSCHUSS_DECKEL,/);
  assert.doesNotMatch(quelle, /SCHLANK_WERTE_2027|SCHLANK_ZUSCHUSS_DECKEL/);
  assert.match(read('src/lib/ikkBonusStand.js'), /export const IKK_ZUSCHUSS_DECKEL = 500;/);
  assert.match(quelle, /Gerechnet mit den Bonuswerten der IKK classic ab 2027/);
  assert.match(read('src/content/check-bonus.js'), /Bonuswerten der IKK classic ab 2027/);
});

test('Runde 1: Leistung konkret, Satz ans eigene Ergebnis (drei Fälle), kostenlos und unverbindlich', () => {
  const opt = { vorname: 'Anna', abmeldeUrl: 'u' };
  // Beitrag angepasst (nicht der Beispielbeitrag 379,68 €), sonst hieße es „In diesem Beispiel“.
  const voll = baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 400, jahresbeitrag: 372, geldbonus: 133 } });
  const teil = baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 360, jahresbeitrag: 480, geldbonus: 120 } });
  const ohne = baueSerienmail(1, opt);
  for (const m of [voll, teil, ohne]) {
    for (const f of [m.html, m.text]) {
      assert.match(f, /Im Tarif Ambulant 100 der SDK sind es 100 Prozent, bis zu 1\.000 Euro in zwei Kalenderjahren, ohne Wartezeit für neue Behandlungen ab Versicherungsbeginn\./);
      assert.match(f, /Bis 40 Jahre kann das den kompletten Beitrag von Ambulant 100 tragen\./);
      assert.doesNotMatch(f, /reicht das für den kompletten Beitrag/);
      assert.match(f, /Am schnellsten geht das im Gespräch: 45 Minuten per Video, kostenlos und unverbindlich\./);
      assert.doesNotMatch(f, /ohne Gesundheitsfragen/i);
    }
  }
  for (const f of [voll.html, voll.text]) {
    assert.match(f, /Bei dir deckt der mögliche Zuschuss von 400 € den Jahresbeitrag von 372 € ganz, wie du oben in deinem Ergebnis siehst\./);
    assert.doesNotMatch(f, /übrig bleiben/);
  }
  for (const f of [teil.html, teil.text]) {
    assert.match(f, /Zuschuss von 360 € den Jahresbeitrag von 480 € zum Teil, übrig bleiben 120 € im Jahr/);
  }
  for (const f of [ohne.html, ohne.text]) {
    assert.doesNotMatch(f, /Bei dir deckt|übrig bleiben|oben in deinem Ergebnis siehst/);
  }
  const ungueltig = baueSerienmail(1, { ...opt, ergebnis: { zuschuss: 1, jahresbeitrag: 0, geldbonus: 0 } });
  assert.doesNotMatch(ungueltig.text, /Bei dir deckt/);
});

test('Runde 1: Abschlusslink nur in Mail 1, 3, 5 (HTML und Text), mit Messkennung; Mail 5 „bis zu 100 Prozent“', () => {
  for (const nr of MAIL_NUMMERN) {
    const mail = baueSerienmail(nr, { vorname: 'Anna', abmeldeUrl: 'u', ergebnis: { zuschuss: 1, jahresbeitrag: 2, geldbonus: 3 } });
    const url = `https://healio.de/antrag/ambulant?utm_source=mailserie&utm_medium=email&utm_campaign=healio-bonus-serie&utm_content=mail${nr}_abschluss`;
    const hat = [1, 3, 5].includes(nr);
    assert.equal(abschlussUrl(nr), url);
    assert.equal(mail.html.includes(url.replace(/&/g, '&amp;')), hat, `html mail ${nr}`);
    assert.equal(mail.text.includes(url), hat, `text mail ${nr}`);
    assert.equal(/Du weißt schon, was du willst\? Dann kannst du auch (<a [^>]*>)?direkt online abschließen/.test(mail.html), hat);
    assert.equal(mail.text.includes('Du weißt schon, was du willst? Dann kannst du auch direkt online abschließen.'), hat);
    assert.doesNotMatch(mail.html + mail.text, /\[ABSCHLUSS\]/);
    assert.match(mail.html, /utm_content=mail\d_termin/);
    if (hat) assert.ok(mail.html.indexOf('_termin') < mail.html.indexOf('_abschluss'), 'Terminknopf zuerst');
  }
  const fuenf = baueSerienmail(5, { vorname: 'Anna', abmeldeUrl: 'u' });
  for (const f of [fuenf.html, fuenf.text]) {
    assert.match(f, /übernimmt bis zu 100 Prozent für Heilpraktiker und Osteopathie/);
  }
});

test('Migration: RLS, keine Rechte für anon, keine Aktivitäten, Löschlauf', () => {
  const sql = read('docs/supabase/2026-12-09_check_bonus_eintragungen.sql');
  for (const tabelle of ['public.check_bonus_eintragungen', 'private.check_bonus_nachweise', 'private.check_bonus_sperrliste']) {
    assert.match(sql, new RegExp(`alter table ${tabelle.replace('.', '\\.')} force row level security`));
    assert.match(sql, new RegExp(`revoke all on table ${tabelle.replace('.', '\\.')} from public, anon, authenticated`));
  }
  assert.doesNotMatch(sql, /create policy/i);
  assert.doesNotMatch(sql, /^\s+\w*aktivit\w*\s+(?:text|jsonb|boolean)/im, 'keine Spalte für Aktivitäten');
  assert.match(sql, /interval '48 hours'/);
  assert.match(sql, /interval '7 days'/);
  assert.match(sql, /cron\.schedule\(\s*'check-bonus-loeschfrist'/);
  const grants = [...sql.matchAll(/grant execute on function (public\.check_bonus_\w+)/g)].map((m) => m[1]);
  assert.equal(grants.length, 8);
  assert.match(sql, /check-bonus-nachweise-loeschfrist/);
  assert.match(sql, /function private\.check_bonus_frist\(p_zuletzt timestamptz\)\nreturns timestamptz\nlanguage sql\nstable/);
  const rueckweg = sql.slice(sql.indexOf('-- Rückweg'));
  assert.ok(rueckweg.indexOf('drop table if exists public.check_bonus_eintragungen') < rueckweg.indexOf('drop function if exists'), 'erst Tabelle, dann Funktionen');
  assert.match(rueckweg, /--   begin;[\s\S]*--   commit;/);
  assert.doesNotMatch(rueckweg.split('kann danach auch der Rest weg')[0], /purge_check_bonus_nachweise\(\),/, 'Nachweis-Löschlauf bleibt beim Rückweg');
});

test('Datenschutz und Seiten: Abmelde- und Bestätigungsseite ohne Messung, vercel.json mit täglichem Lauf', () => {
  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(vercel.crons.some((c) => c.path === '/api/check-bonus?schritt=serie'));
  for (const datei of ['src/lib/analytics.js', 'src/lib/meta-pixel.js', 'src/lib/google-ads.js']) {
    const quelle = read(datei);
    assert.match(quelle, /'\/check\/bonus\/bestaetigt'/, datei);
    assert.match(quelle, /'\/check\/bonus\/abmelden'/, datei);
  }
});

const bestaetigteAnna = async (optionen) => {
  const t = aufbau(optionen);
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  await rufe(t.handler, { schritt: 'bestaetigen', body: { k: schluesselAus(t.mails[0]) } });
  return t;
};

test('Doppelter Lauf zur selben Zeit verschickt jede Mail nur einmal', async () => {
  const t = await bestaetigteAnna();
  t.weiter(TAG);
  const [a, b] = await Promise.all([cron(t.handler), cron(t.handler)]);
  const mail2 = t.mails.filter((m) => m.art === 'mail-2');
  assert.equal(mail2.length, 1);
  assert.equal(a.body.gesendet + b.body.gesendet, 1);
  assert.equal(a.body.belegt + b.body.belegt, 1);
});

test('Gescheiterter Vermerk führt nicht zu einer zweiten Mail', async () => {
  // Weiterleiter wie in n8n: verwirft eine bekannte nachricht_id.
  const zugestellt = new Set();
  const t = await bestaetigteAnna({
    versandImpl: async (mail, mails) => {
      if (!zugestellt.has(mail.nachrichtId)) { zugestellt.add(mail.nachrichtId); mails.push(mail); }
      return { ok: true };
    },
  });
  t.weiter(TAG);
  t.db.stoerungen.set('check_bonus_mail_vermerken', 3);
  await cron(t.handler);
  assert.equal(t.mails.filter((m) => m.art === 'mail-2').length, 1);
  assert.equal([...t.db.eintraege.values()][0].serie_stand, 1, 'Vermerk fehlt');
  await cron(t.handler);
  t.weiter(30 * 60000);
  await cron(t.handler);
  assert.equal(t.db.aufrufe.filter((a) => a.name === 'check_bonus_reservieren' && a.args.p_nr === 2).length, 1, 'reserviert bleibt reserviert');
  assert.equal(t.mails.filter((m) => m.art === 'mail-2').length, 1, 'innerhalb der Reservierung kein zweiter Versand');
  t.weiter(TAG);
  await cron(t.handler);
  assert.equal(t.mails.filter((m) => m.art === 'mail-2').length, 1, 'Wiederholung mit gleicher nachricht_id verworfen');
  assert.equal([...t.db.eintraege.values()][0].serie_stand, 2, 'Vermerk nachgeholt');
});

test('Hängende Einträge: höchstens fünf Versuche, nach 60 Tagen gelöscht', async () => {
  const t = aufbau({ versandImpl: async (mail, mails) => {
    mails.push(mail);
    return mail.art === 'bestaetigung' ? { ok: true } : { ok: false, grund: 'test' };
  } });
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  await rufe(t.handler, { schritt: 'bestaetigen', body: { k: schluesselAus(t.mails[0]) } });
  for (let tag = 1; tag <= 10; tag += 1) { t.weiter(TAG); await cron(t.handler); }
  assert.equal(t.mails.filter((m) => m.art === 'mail-1').length, 5, 'Mail 1 höchstens fünfmal versucht');
  assert.equal(t.db.eintraege.size, 1);
  t.weiter(51 * TAG);
  t.db.loeschlauf();
  assert.equal(t.db.eintraege.size, 0, 'Obergrenze 60 Tage');
});

test('Neue und bekannte Adresse bekommen dieselbe Antwort, auch wenn der Versand scheitert', async () => {
  const t = aufbau({ versandOk: false });
  const neu = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  const bekannt = await rufe(t.handler, { schritt: 'eintragen', body: eintrag() });
  assert.deepEqual(neu, bekannt);
  assert.equal(neu.status, 202);
  t.weiter(TAG);
  const nachSperre = await rufe(t.handler, { schritt: 'eintragen', body: eintrag({ email: 'zweite@example.com' }) });
  assert.deepEqual(nachSperre, neu);
  // Bremse zählt jeden Versuch, auch für bekannte Adressen.
  const t2 = aufbau();
  await rufe(t2.handler, { schritt: 'eintragen', body: eintrag() });
  const status = [];
  for (let i = 0; i < 5; i += 1) status.push((await rufe(t2.handler, { schritt: 'eintragen', body: eintrag() })).status);
  assert.deepEqual(status, [202, 202, 202, 202, 429]);
});

test('Antwort kommt vor dem Versand der Bestätigungsmail', async () => {
  const t = aufbau();
  const reihenfolge = [];
  const handler = createCheckBonusHandler({
    environment: t.environment, fetchImpl: t.db.fetchImpl, now: t.now, logger: { error: () => {} },
    versand: { art: 'test', senden: async () => { reihenfolge.push('gesendet'); return { ok: true }; } },
    nachLaufen: (aufgabe) => { reihenfolge.push('geantwortet'); return aufgabe(); },
  });
  const res = await rufe(handler, { schritt: 'eintragen', body: eintrag() });
  assert.equal(res.status, 202);
  assert.deepEqual(reihenfolge, ['geantwortet', 'gesendet']);
});

test('Bestätigungs- und Abmeldeseite schicken den Schlüssel erst auf Knopfdruck', () => {
  const seite = read('src/pages/CheckBonusSchluesselPage.jsx');
  const effekt = /useEffect\(\(\) => \{([\s\S]*?)\}, \[art\]\);/.exec(seite)[1];
  assert.doesNotMatch(effekt, /sendeSchluessel/, 'kein Versand beim Laden');
  assert.match(seite, /onClick=\{absenden\}/);
  const vercel = JSON.parse(read('vercel.json'));
  assert.equal(vercel.functions['api/check-bonus.js'].maxDuration, 60);
});

test('Fremde Adresse lässt sich nicht aussperren: nach 24 Stunden neuer Link', async () => {
  const t = aufbau();
  for (let i = 0; i < 4; i += 1) {
    await rufe(t.handler, { schritt: 'eintragen', body: eintrag(), headers: { 'x-forwarded-for': `198.51.100.${i}` } });
    t.weiter(11 * 60000);
  }
  assert.equal(t.mails.length, 3, 'höchstens drei Bestätigungen in 24 Stunden');
  t.weiter(24 * 3600000);
  await rufe(t.handler, { schritt: 'eintragen', body: eintrag(), headers: { 'x-forwarded-for': '198.51.100.9' } });
  assert.equal(t.mails.length, 4, 'nach 24 Stunden wieder ein Link');
  await rufe(t.handler, { schritt: 'bestaetigen', body: { k: schluesselAus(t.mails[3]) } });
  assert.equal(t.mails.at(-1).art, 'mail-1', 'echte Person kann bestätigen');
});

test('Zweiter Klick nach Ablauf der 48 Stunden zeigt ungültig, verbrauchter Prüfwert wird geleert', async () => {
  const t = await bestaetigteAnna();
  const k = schluesselAus(t.mails[0]);
  t.weiter(49 * 3600000);
  t.db.loeschlauf();
  assert.equal([...t.db.eintraege.values()][0].bestaetigung_verbraucht_sha256, null);
  assert.deepEqual((await rufe(t.handler, { schritt: 'bestaetigen', body: { k } })).body, { ok: false, abgelaufen: false });
});

test('Migration: Nachzug neuer Spalten, Zeitindex der Bremse, Prüfabfrage mit allen Tabellen', () => {
  const sql = read('docs/supabase/2026-12-09_check_bonus_eintragungen.sql');
  for (const spalte of ['bestaetigung_verbraucht_sha256', 'versand_seit', 'versand_versuche']) {
    assert.match(sql, new RegExp(`add column if not exists ${spalte}`));
  }
  assert.match(sql, /check_bonus_versuche_am_idx on private\.check_bonus_versuche \(am\)/);
  assert.match(sql, /'check_bonus_sperrliste', 'check_bonus_versuche'\)/);
  assert.match(sql, /bestaetigungen_gesendet >= 3 and v_row\.bestaetigung_gesendet_am > now\(\) - interval '24 hours'/);
});

test('Adresse in Mail-Links: Produktion immer healio.de, Vorschau nur die eigene Zweig-Adresse', () => {
  const zweig = 'healio-website-git-funnel-healio213.vercel.app';
  assert.equal(leseBasisUrl({}), 'https://healio.de');
  assert.equal(leseBasisUrl({ VERCEL_ENV: 'production', CHECK_BONUS_BASIS_URL: `https://${zweig}` }), 'https://healio.de');
  assert.equal(leseBasisUrl({ VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: zweig, CHECK_BONUS_BASIS_URL: `https://${zweig}` }), `https://${zweig}`);
  assert.equal(leseBasisUrl({ VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: zweig, CHECK_BONUS_BASIS_URL: 'https://fremd.vercel.app' }), 'https://healio.de');
  assert.equal(leseBasisUrl({ VERCEL_ENV: 'preview', CHECK_BONUS_BASIS_URL: 'http://127.0.0.1:5192' }), 'http://127.0.0.1:5192');
});
