/**
 * Selbstprüfung für scripts/check-bonus-serie-lokal.mjs ohne Netz: nachgebildete
 * Datenbank und nachgebildeter Weiterleiter. Ausführen:
 *   node --test scripts/check-check-bonus-serie-lokal.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { createCheckBonusHandler } from '../api/check-bonus.js';
import { CHECK_BONUS_FASSUNG } from '../shared/check-bonus-einwilligung.js';
import { createFakeSupabase } from './lib/check-bonus-fake-supabase.mjs';
import { Abbruch, leseArgumente, leseEnvDatei, serieLokal, zurueckdatierenSql } from './check-bonus-serie-lokal.mjs';

const TOKEN = 't'.repeat(40);
const RELAY = 'https://n8n.healio.de/webhook/healio-check-bonus-mail';
const ZWEIG = 'healio-website-git-funnel-healio213.vercel.app';
const TAG = 86400000;

const aufbau = () => {
  let jetzt = Date.parse('2027-01-11T09:00:00+01:00');
  const db = createFakeSupabase({ token: TOKEN, now: () => jetzt });
  const relay = [];
  const fetchImpl = async (url, optionen) => {
    if (String(url) === RELAY) {
      relay.push(JSON.parse(optionen.body));
      return new Response('{"accepted":true}', { status: 200 });
    }
    return db.fetchImpl(url, optionen);
  };
  const environment = {
    VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: ZWEIG, CHECK_BONUS_BASIS_URL: `https://${ZWEIG}`,
    CHECK_BONUS_AKTIV: 'true', SUPABASE_URL: db.url, SUPABASE_PUBLISHABLE_KEY: 'pk', KURZCHECK_INGEST_TOKEN: TOKEN,
    LEAD_IP_SALT: 'salz', CRON_SECRET: 'c'.repeat(40), CHECK_BONUS_LINK_SECRET: 'l'.repeat(40),
    CHECK_BONUS_VERSAND: 'relay', CHECK_BONUS_VERSAND_URL: RELAY, CHECK_BONUS_VERSAND_SECRET: 's'.repeat(48),
  };
  return { db, relay, fetchImpl, environment, weiter: (ms) => { jetzt += ms; }, now: () => jetzt };
};

const eintragen = async (t, email, serie = true) => {
  const handler = createCheckBonusHandler({ environment: t.environment, fetchImpl: t.fetchImpl, now: t.now, logger: { error: () => {} } });
  const res = { status: 0 };
  const antwort = { setHeader: () => {}, status(c) { res.status = c; return this; }, json() { return this; } };
  await handler({
    method: 'POST', url: '/api/check-bonus?schritt=eintragen',
    headers: { origin: `https://${ZWEIG}`, 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${email.length}` },
    body: JSON.stringify({ first_name: 'Anna', email, serie, einwilligung_fassung: CHECK_BONUS_FASSUNG, ergebnis: { zuschuss: 1, jahresbeitrag: 2, geldbonus: 3 }, website: '', elapsed_ms: 5000 }),
  }, antwort);
  const k = /bestaetigt\?k=([A-Za-z0-9_-]{43})/.exec(t.relay.at(-1).html)[1];
  await handler({
    method: 'POST', url: '/api/check-bonus?schritt=bestaetigen',
    headers: { origin: `https://${ZWEIG}`, 'content-type': 'application/json' }, body: JSON.stringify({ k }),
  }, antwort);
};

const args = (zusatz = []) => leseArgumente(['--nur-an', 'info@healio.de', ...zusatz]);

test('Probelauf zählt nur, sendet nichts; Lauf sendet die nächste Mail an genau diese Adresse', async () => {
  const t = aufbau();
  await eintragen(t, 'info@healio.de');
  assert.equal(t.relay.at(-1).art, 'mail-1');
  t.weiter(TAG);
  const vorher = t.relay.length;
  assert.deepEqual(await serieLokal({ args: args(), environment: t.environment, fetchImpl: t.fetchImpl }),
    { faellig: 1, gesendet: 0, fehlgeschlagen: 0, belegt: 0, mail: 2 });
  assert.equal(t.relay.length, vorher, 'Probelauf sendet nichts');
  const lauf = await serieLokal({ args: args(['--ausfuehren']), environment: t.environment, fetchImpl: t.fetchImpl });
  assert.equal(lauf.gesendet, 1);
  assert.equal(t.relay.at(-1).art, 'mail-2');
  assert.equal(t.relay.at(-1).an, 'info@healio.de');
  assert.ok(t.relay.at(-1).abmelde_url.startsWith(`https://${ZWEIG}/check/bonus/abmelden?k=`), 'Links zeigen auf die Vorschau');
  assert.deepEqual(await serieLokal({ args: args(['--ausfuehren']), environment: t.environment, fetchImpl: t.fetchImpl }),
    { faellig: 0, gesendet: 0, fehlgeschlagen: 0, belegt: 0 }, 'am selben Tag nichts mehr');
});

test('Schutz: mehr als ein Fälliger, fremde Adresse, Produktion', async () => {
  const t = aufbau();
  await eintragen(t, 'info@healio.de');
  await eintragen(t, 'fremd@example.com');
  t.weiter(TAG);
  const vorher = t.relay.length;
  await assert.rejects(serieLokal({ args: args(['--ausfuehren']), environment: t.environment, fetchImpl: t.fetchImpl }), /2 Einträge fällig/);
  assert.equal(t.relay.length, vorher);

  const t2 = aufbau();
  await eintragen(t2, 'fremd@example.com');
  t2.weiter(TAG);
  await assert.rejects(serieLokal({ args: args(['--ausfuehren']), environment: t2.environment, fetchImpl: t2.fetchImpl }), /andere Adresse/);
  await assert.rejects(serieLokal({ args: args(), environment: { ...t2.environment, VERCEL_ENV: 'production' }, fetchImpl: t2.fetchImpl }), /production/);
  assert.throws(() => leseArgumente(['--ausfuehren']), Abbruch);
});

test('Zurückdatieren-SQL trifft nur die eine Adresse und macht die nächste Mail fällig', () => {
  const sql = zurueckdatierenSql('info@healio.de');
  assert.match(sql, /where email = 'info@healio\.de'/);
  assert.match(sql, /when 2 then 1 when 3 then 2 when 4 then 3 when 5 then 5/);
  assert.match(sql, /serie_stand between 1 and 4/);
  assert.throws(() => zurueckdatierenSql("x'@a.de"), Abbruch);
});

test('Einstellungsdatei: nur Modus 600, Werte werden nicht ausgegeben', () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'cbs-'));
  const datei = path.join(ordner, 'vorschau.env');
  fs.writeFileSync(datei, 'CRON_SECRET="geheim-wert"\n# Kommentar\nVERCEL_ENV=preview\n', { mode: 0o644 });
  assert.throws(() => leseEnvDatei(datei), /Modus 600/);
  fs.chmodSync(datei, 0o600);
  assert.deepEqual(leseEnvDatei(datei), { CRON_SECRET: 'geheim-wert', VERCEL_ENV: 'preview' });
  const ausgabe = execFileSync(process.execPath, ['scripts/check-bonus-serie-lokal.mjs', '--nur-an', 'info@healio.de', '--zurueckdatieren-sql'], { encoding: 'utf8' });
  assert.match(ausgabe, /^-- Nächste Mail/);
});
