/**
 * Tippfehler in E-Mail-Adressen abfangen, bevor eine Anfrage rausgeht
 * (Auslöser 13.12.2026: „gmxx.de“ statt „gmx.de“, die Bestätigungsmail prallte
 * zurück und hob die Bounce-Rate bei Brevo über 5 %).
 *
 * Zwei Stufen:
 * 1. vorschlagFuerEmail: reine Schreibprüfung im Browser, ohne Netz. Erkennt
 *    vertippte Anbieter (gmxx.de, gmial.com, t-onlne.de), vertippte Endungen
 *    (.con, .dee, .de.de), fehlenden Punkt (gmxde) und doppeltes @.
 * 2. pruefeEmailDomain: fragt /api/email-pruefen, ob es die Domain gibt
 *    (MX, ersatzweise A). Übertragen wird nur die Domain, nie die Adresse.
 *    Hakt die Prüfung, gilt die Adresse als in Ordnung: eine echte Anfrage
 *    wird nie blockiert, nur weil die Prüfung ausfällt.
 *
 * Keine Abhängigkeiten, läuft im Browser und unter Node (Tests).
 */

/** In Deutschland häufige Anbieter. Reihenfolge entscheidet bei Gleichstand. */
export const BEKANNTE_ANBIETER = Object.freeze([
  'gmx.de', 'web.de', 't-online.de', 'gmail.com', 'gmx.net', 'gmx.at',
  'googlemail.com', 'yahoo.de', 'yahoo.com', 'hotmail.de', 'hotmail.com',
  'outlook.de', 'outlook.com', 'live.de', 'icloud.com', 'me.com', 'freenet.de',
  'posteo.de', 'aol.com', 'arcor.de', 'mail.de', 'online.de', 'vodafone.de',
  'magenta.de',
]);

/**
 * Echte Domains, die einem Anbieter aus der Liste nur ähnlich sehen. Hier
 * gibt es nie einen Vorschlag.
 */
const ECHTE_AEHNLICHE = new Set([
  'ymail.com', 'mac.com', 'email.de', 'e-mail.de', 'gmx.ch', 'gmx.li', 'gmx.com',
  'gmx.eu', 'gmx.info', 'gmx.org', 'gmx.fr', 'gmx.es', 'web.com', 'mailbox.org',
  'msn.com', 'aol.de', 'live.com', 'live.at', 'outlook.at', 'hotmail.at',
  'yahoo.at', 'online.ms', 'posteo.net', 'ewe.net', 'gmail.de',
]);

/**
 * Gültige Endungen, bei denen eine gleichnamige Domain eines Anbieters echt
 * ist (gmx.ch, live.at, yahoo.fr). Nur die Endung zu ändern ist dann kein
 * Tippfehler, sondern ein anderes Land.
 */
const ECHTE_ENDUNGEN = new Set([
  'de', 'com', 'net', 'org', 'at', 'ch', 'li', 'lu', 'fr', 'it', 'es', 'nl',
  'be', 'pl', 'cz', 'dk', 'se', 'no', 'fi', 'uk', 'co.uk', 'ie', 'pt', 'gr',
  'tr', 'ru', 'us', 'ca', 'eu', 'info', 'biz', 'io', 'me', 'ms',
]);

/** Typische Fehler in der Endung, unabhängig vom Anbieter. */
const ENDUNGS_FEHLER = Object.freeze({
  con: 'com', cmo: 'com', comm: 'com', cpm: 'com', ocm: 'com', vom: 'com',
  xom: 'com', cim: 'com', clm: 'com',
  dee: 'de', ed: 'de', dde: 'de', 'de.de': 'de',
  nett: 'net', ent: 'net', nte: 'net',
});

const LOKAL_TEIL = /^[^\s@]{1,64}$/;
const DOMAIN_FORM = /^(?=.{3,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

/** Domain einer Adresse, klein geschrieben, ohne Leerzeichen; sonst ''. */
export const emailDomain = (email) => {
  const wert = String(email ?? '').trim().toLowerCase();
  const stelle = wert.lastIndexOf('@');
  if (stelle < 1) return '';
  const domain = wert.slice(stelle + 1).replace(/\.+$/, '');
  return DOMAIN_FORM.test(domain) ? domain : '';
};

/** Eine Domain, die die Prüfung annehmen darf (Länge, Zeichen, mindestens ein Punkt). */
export const istGueltigeDomain = (domain) => typeof domain === 'string' && DOMAIN_FORM.test(domain);

/**
 * Damerau-Levenshtein (Variante „optimal string alignment“): Einfügen,
 * Löschen, Ersetzen und Vertauschen zweier Nachbarzeichen kosten je 1.
 */
export const tippAbstand = (a, b) => {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > 3) return 99;
  const d = Array.from({ length: lenA + 1 }, (_, i) => {
    const zeile = new Array(lenB + 1).fill(0);
    zeile[0] = i;
    return zeile;
  });
  for (let j = 0; j <= lenB; j += 1) d[0][j] = j;
  for (let i = 1; i <= lenA; i += 1) {
    for (let j = 1; j <= lenB; j += 1) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kosten);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[lenA][lenB];
};

const name = (domain) => domain.slice(0, domain.indexOf('.'));
const endung = (domain) => domain.slice(domain.indexOf('.') + 1);

const korrigiereEndung = (domain) => {
  const teile = domain.split('.');
  // Zweiteilige Fehler zuerst (gmx.de.de), dann der letzte Teil (web.dee).
  if (teile.length >= 3) {
    const letzteZwei = teile.slice(-2).join('.');
    if (ENDUNGS_FEHLER[letzteZwei]) return [...teile.slice(0, -2), ENDUNGS_FEHLER[letzteZwei]].join('.');
  }
  const letzte = teile[teile.length - 1];
  if (teile.length >= 2 && ENDUNGS_FEHLER[letzte]) return [...teile.slice(0, -1), ENDUNGS_FEHLER[letzte]].join('.');
  return domain;
};

const naechsterAnbieter = (domain) => {
  if (BEKANNTE_ANBIETER.includes(domain) || ECHTE_AEHNLICHE.has(domain)) return null;
  let bester = null;
  let besterAbstand = 99;
  for (const anbieter of BEKANNTE_ANBIETER) {
    // Gleicher Name, andere echte Endung: anderes Land, kein Tippfehler.
    if (name(anbieter) === name(domain) && ECHTE_ENDUNGEN.has(endung(domain))) continue;
    // Kurze Namen (gmx, web, me, aol) vertragen nur einen Fehler, sonst
    // trifft es echte Firmendomains.
    const grenze = name(anbieter).length <= 4 ? 1 : 2;
    const abstand = tippAbstand(domain, anbieter);
    if (abstand <= grenze && abstand < besterAbstand) {
      bester = anbieter;
      besterAbstand = abstand;
    }
  }
  return bester;
};

/** Anbieter zu einer Domain ohne Punkt (gmxde, gmailcom) oder ohne Endung (gmx). */
const ohnePunkt = (domain) => {
  for (const anbieter of BEKANNTE_ANBIETER) {
    if (anbieter.replace(/\./g, '') === domain) return anbieter;
  }
  for (const anbieter of BEKANNTE_ANBIETER) {
    if (name(anbieter) === domain) return anbieter;
  }
  return null;
};

/**
 * Liefert eine korrigierte Adresse, wenn die Eingabe nach einem Tippfehler
 * aussieht, sonst null. Firmendomains bleiben unberührt, solange sie nicht
 * fast genau wie ein großer Anbieter aussehen.
 */
export const vorschlagFuerEmail = (eingabe) => {
  let wert = String(eingabe ?? '').trim().replace(/\s+/g, '');
  if (!wert || wert.length > 254) return null;
  const roh = wert;

  // Doppeltes @ (lisa@@gmx.de) und Komma statt Punkt in der Domain.
  wert = wert.replace(/@{2,}/g, '@');
  const stelle = wert.lastIndexOf('@');

  // Ganz ohne @: „lisa.gmx.de“ oder „lisagmx.de“ mit bekanntem Anbieter am Ende.
  if (stelle === -1) {
    const klein = wert.toLowerCase();
    for (const anbieter of BEKANNTE_ANBIETER) {
      if (klein.endsWith(`.${anbieter}`) && klein.length > anbieter.length + 1) {
        return `${wert.slice(0, wert.length - anbieter.length - 1)}@${anbieter}`;
      }
    }
    return null;
  }

  const lokal = wert.slice(0, stelle).replace(/@/g, '');
  if (!LOKAL_TEIL.test(lokal)) return null;
  let domain = wert.slice(stelle + 1).toLowerCase().replace(/,/g, '.').replace(/\.{2,}/g, '.').replace(/^\.+|\.+$/g, '');
  if (!domain) return null;

  if (!domain.includes('.')) {
    const anbieter = ohnePunkt(domain);
    if (!anbieter) return null;
    domain = anbieter;
  } else {
    domain = korrigiereEndung(domain);
    domain = naechsterAnbieter(domain) || domain;
  }

  const vorschlag = `${lokal}@${domain}`;
  if (!istGueltigeDomain(domain)) return null;
  return vorschlag.toLowerCase() === roh.toLowerCase() ? null : vorschlag;
};

// ---------------------------------------------------------------------------
// Platzhalter-Adressen (Zusatzauftrag 14.12.2026): Testeingaben wie eine
// Adresse auf test.de tauchten in den Brevo-Rückläufern auf. Sie werden nie
// zugestellt und blockieren deshalb das Absenden ohne Ausnahme.
// ---------------------------------------------------------------------------

const PLATZHALTER_DOMAINS = new Set([
  'test.de', 'test.com', 'example.com', 'example.de', 'example.org', 'example.net',
  'beispiel.de', 'mustermann.de', 'muster.de',
]);
// Reservierte Endungen (RFC 2606, RFC 6761): dort gibt es nie ein Postfach.
const PLATZHALTER_ENDUNGEN = ['test', 'invalid', 'example', 'localhost'];
// Typische Fülleingaben im lokalen Teil. Sie zählen nur zusammen mit einer
// Platzhalter-Domain (oder als test@email.de), nie allein: test@firma.de bleibt erlaubt.
const PLATZHALTER_LOKAL = new Set([
  'test', 'max.mustermann', 'maxmustermann', 'max_mustermann', 'mustermann',
  'erika.mustermann', 'asdf', 'qwertz', 'qwerty', 'abc', 'foo', 'bar', 'name',
]);
const EIGENE_TESTADRESSE = /^info\+[^\s@]*@healio\.de$/;

/** true für Platzhalter wie test@test.de, max.mustermann@example.com oder test@email.de. */
export const istPlatzhalterEmail = (eingabe) => {
  const wert = String(eingabe ?? '').trim().toLowerCase();
  if (!wert || EIGENE_TESTADRESSE.test(wert)) return false;
  const stelle = wert.lastIndexOf('@');
  if (stelle < 1) return false;
  const lokal = wert.slice(0, stelle);
  const domain = wert.slice(stelle + 1).replace(/\.+$/, '');
  if (!domain) return false;
  if (PLATZHALTER_DOMAINS.has(domain)) return true;
  const letzte = domain.slice(domain.lastIndexOf('.') + 1);
  if (domain.includes('.') && PLATZHALTER_ENDUNGEN.includes(letzte)) return true;
  if (PLATZHALTER_ENDUNGEN.includes(domain)) return true;
  if (domain === 'email.de' && PLATZHALTER_LOKAL.has(lokal)) return true;
  return false;
};

// ---------------------------------------------------------------------------
// Domainprüfung über die eigene Funktion. Ergebnisse bleiben im Speicher der
// Seite, damit Verlassen des Feldes und Absenden nur einmal fragen.
// ---------------------------------------------------------------------------

export const PRUEF_ENDPUNKT = '/api/email-pruefen';
const PRUEF_TIMEOUT_MS = 3000;
const ergebnisse = new Map();

/** Bereits bekanntes Ergebnis (true/false) oder undefined. Fragt nicht nach. */
export const bekanntesDomainErgebnis = (domain) => {
  if (!domain) return true;
  if (BEKANNTE_ANBIETER.includes(domain)) return true;
  const eintrag = ergebnisse.get(domain);
  return eintrag && typeof eintrag.ok === 'boolean' ? eintrag.ok : undefined;
};

/**
 * true, wenn es die Domain gibt oder die Prüfung nicht klappt. false nur,
 * wenn die Funktion ausdrücklich ok:false meldet.
 */
export const pruefeEmailDomain = (domain, { fetchImpl, timeoutMs = PRUEF_TIMEOUT_MS } = {}) => {
  if (!istGueltigeDomain(domain) || BEKANNTE_ANBIETER.includes(domain)) return Promise.resolve(true);
  const vorhanden = ergebnisse.get(domain);
  if (vorhanden) return vorhanden.laeuft;
  const eintrag = { ok: undefined, laeuft: null };
  eintrag.laeuft = (async () => {
    const holen = fetchImpl || globalThis.fetch;
    if (typeof holen !== 'function') return true;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const antwort = await holen(PRUEF_ENDPUNKT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
        credentials: 'omit',
        signal: controller?.signal,
      });
      if (!antwort?.ok) return true;
      const daten = await antwort.json().catch(() => null);
      const ok = daten?.ok !== false;
      eintrag.ok = ok;
      return ok;
    } catch {
      return true;
    } finally {
      if (timer) clearTimeout(timer);
      // Ohne klares Ergebnis beim nächsten Mal neu fragen.
      if (eintrag.ok === undefined) ergebnisse.delete(domain);
    }
  })();
  ergebnisse.set(domain, eintrag);
  return eintrag.laeuft;
};

/** Nur für Tests. */
export const vergissDomainErgebnisse = () => ergebnisse.clear();
