/**
 * Tests für den Tippfehler-Schutz in E-Mail-Feldern (src/lib/emailCheck.js)
 * und die Domainprüfung (api/email-pruefen.js).
 *
 *   node --test scripts/check-email-check.mjs
 *   EMAIL_PRUEFEN_ECHT=1 node --test scripts/check-email-check.mjs   (zusätzlich echtes DNS)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emailDomain, istPlatzhalterEmail, pruefeEmailDomain, tippAbstand, vergissDomainErgebnisse, vorschlagFuerEmail,
} from '../src/lib/emailCheck.js';
import handler, { leseDomain, pruefeDomain } from '../api/email-pruefen.js';

test('Tippfehler bei bekannten Anbietern werden erkannt', () => {
  const faelle = {
    'lisa@gmxx.de': 'lisa@gmx.de',
    'lisa@gmial.com': 'lisa@gmail.com',
    'lisa@t-onlne.de': 'lisa@t-online.de',
    'lisa@web.dee': 'lisa@web.de',
    'lisa@gmx.con': 'lisa@gmx.com',
    'lisa@gmail.con': 'lisa@gmail.com',
    'lisa@gmail.cmo': 'lisa@gmail.com',
    'lisa@gmx.nett': 'lisa@gmx.net',
    'lisa@gmx.de.de': 'lisa@gmx.de',
    'lisa@web.ed': 'lisa@web.de',
    'lisa@hotmial.de': 'lisa@hotmail.de',
    'lisa@yaho.de': 'lisa@yahoo.de',
    'lisa@outlok.de': 'lisa@outlook.de',
    'lisa@icloud.con': 'lisa@icloud.com',
    'lisa@freenet.dee': 'lisa@freenet.de',
    'lisa@googlemail.comm': 'lisa@googlemail.com',
    'lisa@tonline.de': 'lisa@t-online.de',
    'lisa@gmail.co': 'lisa@gmail.com',
    'lisa@firma-mueller.con': 'lisa@firma-mueller.com',
  };
  for (const [eingabe, erwartet] of Object.entries(faelle)) {
    assert.equal(vorschlagFuerEmail(eingabe), erwartet, eingabe);
  }
});

test('fehlender Punkt, doppeltes @ und fehlendes @ werden erkannt', () => {
  assert.equal(vorschlagFuerEmail('lisa@gmxde'), 'lisa@gmx.de');
  assert.equal(vorschlagFuerEmail('lisa@gmailcom'), 'lisa@gmail.com');
  assert.equal(vorschlagFuerEmail('lisa@gmx'), 'lisa@gmx.de');
  assert.equal(vorschlagFuerEmail('lisa@@gmx.de'), 'lisa@gmx.de');
  assert.equal(vorschlagFuerEmail('lisa@gmx,de'), 'lisa@gmx.de');
  assert.equal(vorschlagFuerEmail('lisa.gmx.de'), 'lisa@gmx.de');
  assert.equal(vorschlagFuerEmail(' lisa@gmx.de. '), 'lisa@gmx.de');
});

test('richtige Adressen und Firmendomains bekommen keinen Vorschlag', () => {
  for (const eingabe of [
    'lisa@gmx.de', 'lisa@gmx.net', 'lisa@gmx.at', 'lisa@web.de', 'lisa@t-online.de',
    'lisa@gmail.com', 'Lisa.Meier@GMX.de', 'info@firma-mueller.de', 'praxis@naturheilpraxis-hamburg.de',
    'lisa@gmx.ch', 'lisa@yahoo.fr', 'lisa@live.at', 'lisa@outlook.at', 'lisa@hotmail.co.uk',
    'lisa@ymail.com', 'lisa@mac.com', 'lisa@email.de', 'lisa@mailbox.org', 'lisa@posteo.net',
    'lisa@ewe.net', 'lisa@aol.de', 'lisa@healio.de', 'info+test@healio.de', 'lisa@uni-hamburg.de',
    'lisa@mail.uni-hamburg.de', 'lisa@kabelmail.de', 'lisa@htp-tel.de', '', '   ', 'kein-at-zeichen',
  ]) {
    assert.equal(vorschlagFuerEmail(eingabe), null, eingabe);
  }
});

test('Platzhalter-Adressen werden erkannt, echte und eigene Testadressen nicht', () => {
  for (const eingabe of [
    'lisa@test.de', 'test@test.com', 'max.mustermann@example.com', 'a@example.de', 'a@example.org',
    'a@example.net', 'a@beispiel.de', 'max@mustermann.de', 'erika@muster.de', 'test@email.de',
    'TEST@Email.de', 'asdf@email.de', 'max.mustermann@email.de', 'lisa@firma.test', 'lisa@foo.invalid',
    'lisa@foo.example', 'lisa@localhost', 'lisa@app.localhost', 'asdf@test.de',
  ]) {
    assert.equal(istPlatzhalterEmail(eingabe), true, eingabe);
  }
  for (const eingabe of [
    'info+lead@healio.de', 'info+test@healio.de', 'lisa@gmx.de', 'test@firma-mueller.de',
    'lisa@email.de', 'max.mustermann@gmx.de', 'lisa@testsieger.de', 'lisa@test-praxis.de', '', 'ohne-at',
  ]) {
    assert.equal(istPlatzhalterEmail(eingabe), false, eingabe);
  }
});

test('Tippabstand zählt Vertauschungen als einen Schritt', () => {
  assert.equal(tippAbstand('gmial.com', 'gmail.com'), 1);
  assert.equal(tippAbstand('gmxx.de', 'gmx.de'), 1);
  assert.equal(tippAbstand('gmx.de', 'gmx.de'), 0);
});

test('emailDomain liefert nur gültige Domains', () => {
  assert.equal(emailDomain('Lisa@GMX.de'), 'gmx.de');
  assert.equal(emailDomain('lisa@gmx'), '');
  assert.equal(emailDomain('lisa'), '');
  assert.equal(emailDomain('lisa@-gmx.de'), '');
});

test('Domainprüfung im Browser: schickt nur die Domain, gilt bei Fehlern als ok', async () => {
  vergissDomainErgebnisse();
  const aufrufe = [];
  const antwort = (daten, ok = true) => async (url, optionen) => {
    aufrufe.push({ url, body: JSON.parse(optionen.body) });
    return { ok, json: async () => daten };
  };
  assert.equal(await pruefeEmailDomain('gmx.de', { fetchImpl: antwort({ ok: false }) }), true, 'bekannte Anbieter fragen nicht');
  assert.equal(aufrufe.length, 0);
  assert.equal(await pruefeEmailDomain('xq7-nicht-vorhanden.de', { fetchImpl: antwort({ ok: false }) }), false);
  assert.deepEqual(aufrufe[0], { url: '/api/email-pruefen', body: { domain: 'xq7-nicht-vorhanden.de' } });
  assert.equal(await pruefeEmailDomain('xq7-nicht-vorhanden.de', { fetchImpl: antwort({ ok: true }) }), false, 'Ergebnis bleibt gemerkt');
  assert.equal(await pruefeEmailDomain('firma.de', { fetchImpl: antwort(null, false) }), true, 'Serverfehler gilt als ok');
  assert.equal(await pruefeEmailDomain('firma2.de', { fetchImpl: async () => { throw new Error('offline'); } }), true, 'Netzfehler gilt als ok');
  assert.equal(await pruefeEmailDomain('langsam.de', {
    timeoutMs: 20,
    fetchImpl: (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('abort')))),
  }), true, 'Zeitüberschreitung gilt als ok');
});

const fehler = (code) => Object.assign(new Error(code), { code });
const resolverMit = ({ mx, a, aaaa }) => ({
  resolveMx: async () => { if (mx instanceof Error) throw mx; return mx; },
  resolve4: async () => { if (a instanceof Error) throw a; return a; },
  resolve6: async () => { if (aaaa instanceof Error) throw aaaa; return aaaa; },
});

test('Domainprüfung der Funktion: nur ein echter MX zählt, kein Ersatz über A/AAAA', async () => {
  assert.equal(await pruefeDomain('gmx.de', { resolver: resolverMit({ mx: [{ exchange: 'mx00.emig.gmx.net', priority: 10 }] }) }), true);
  assert.equal(await pruefeDomain('geparkt.de', { resolver: resolverMit({ mx: fehler('ENODATA'), a: ['192.0.2.1'], aaaa: ['2001:db8::1'] }) }), false, 'geparkt: nur A/AAAA');
  assert.equal(await pruefeDomain('leer-mx.de', { resolver: resolverMit({ mx: [], a: ['192.0.2.1'] }) }), false, 'leere MX-Liste');
  assert.equal(await pruefeDomain('null-mx-punkt.de', { resolver: resolverMit({ mx: [{ exchange: '.', priority: 0 }] }) }), false);
  assert.equal(await pruefeDomain('gibtsnicht.de', { resolver: resolverMit({ mx: fehler('ENOTFOUND') }) }), false);
  assert.equal(await pruefeDomain('null-mx.de', { resolver: resolverMit({ mx: [{ exchange: '', priority: 0 }] }) }), false);
  assert.equal(await pruefeDomain('servfail.de', { resolver: resolverMit({ mx: fehler('ESERVFAIL') }) }), true, 'Serverfehler gilt als ok');
  assert.equal(await pruefeDomain('haengt.de', { timeoutMs: 30, resolver: { resolveMx: () => new Promise(() => {}) } }), true, 'Zeitüberschreitung gilt als ok');
});

test('Funktion nimmt nur POST mit genau einer gültigen Domain an', async () => {
  const aufruf = async ({ method = 'POST', body, origin = 'https://healio.de', headers = {} }) => {
    const res = {
      statusCode: 0, body: null, headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; },
    };
    await handler({ method, body, headers: { origin, host: 'healio.de', ...headers }, socket: {} }, res, {
      resolver: resolverMit({ mx: fehler('ENOTFOUND') }),
    });
    return res;
  };
  assert.equal((await aufruf({ method: 'GET' })).statusCode, 405);
  assert.equal((await aufruf({ body: { domain: 'gmx.de' }, origin: 'https://fremd.example' })).statusCode, 403);
  assert.equal((await aufruf({ body: { domain: 'gmx.de' }, headers: { 'content-length': '9999' } })).statusCode, 413);
  assert.equal((await aufruf({ body: { email: 'lisa@gmx.de' } })).statusCode, 400, 'ganze Adresse wird nicht angenommen');
  assert.equal((await aufruf({ body: { domain: 'gmx.de', email: 'x' } })).statusCode, 400);
  assert.equal((await aufruf({ body: { domain: 'kein punkt' } })).statusCode, 400);
  const ok = await aufruf({ body: JSON.stringify({ domain: 'XQ7-nicht-vorhanden-healio.de' }) });
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.body, { ok: false });
  assert.equal(ok.headers['Cache-Control'], 'no-store');
  assert.equal(leseDomain({ domain: 'Gmx.DE.' }), 'gmx.de');
});

test('echtes DNS (nur mit EMAIL_PRUEFEN_ECHT=1)', { skip: process.env.EMAIL_PRUEFEN_ECHT !== '1' }, async () => {
  assert.equal(await pruefeDomain('gmx.de'), true, 'gmx.de');
  assert.equal(await pruefeDomain('healio.de'), true, 'healio.de');
  assert.equal(await pruefeDomain('xq7-nicht-vorhanden-healio.de'), false, 'nicht vorhandene Domain');
  assert.equal(await pruefeDomain('gmxx.de'), false, 'gmxx.de: geparkt, kein MX');
  // gmial.com antwortet auf MX-Anfragen mit SERVFAIL: DNS-Fehler gelten als ok,
  // dort fängt nur der Tippfehler-Vorschlag.
  assert.equal(await pruefeDomain('t-onlne.de'), false, 't-onlne.de: geparkt, kein MX');
});
