/**
 * Ablenkungsfreie Zielseiten fuer Meta-Anzeigen (19.10.2026).
 *
 * - /check/naturheilkunde und /check/schwangerschaft samt Dankeseiten laufen
 *   ohne Hauptmenue, nur mit Logo, Impressum und Datenschutz.
 * - /partner/leitfaden?kampagne=meta zeigt die bestehende Leitfaden-Strecke
 *   in derselben schlanken Huelle.
 * - /tree (App Healio Tree, 23.12.2026) nutzt dieselbe Huelle, ohne Kontaktleiste.
 * - Ein Lead zaehlt erst auf der Dankeseite und nur einmal je erfolgreich
 *   abgeschickter Anfrage. Ein direkter Aufruf der Dankeseite zaehlt nicht.
 */

export const CAMPAIGN_PARAM = 'kampagne';
export const CAMPAIGN_META = 'meta';

const LEITFADEN_CAMPAIGN_PATHS = new Set(['/partner/leitfaden', '/partner/leitfaden/danke']);
const CHECK_PREFIX = '/check/';
const TREE_PATH = '/tree';
const PASS_THROUGH_PARAM = /^(?:utm_(?:source|medium|campaign|content|term)|fbclid)$/;
const PENDING_PREFIX = 'healio:check-lead:';

const normalizePath = (pathname) => (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';

export const isLeitfadenCampaign = (location) => {
  if (!location) return false;
  if (!LEITFADEN_CAMPAIGN_PATHS.has(normalizePath(location.pathname))) return false;
  return new URLSearchParams(location.search || '').get(CAMPAIGN_PARAM) === CAMPAIGN_META;
};

export const isCampaignLandingRoute = (location) => (
  Boolean(location)
  && (normalizePath(location.pathname).startsWith(CHECK_PREFIX)
    || normalizePath(location.pathname) === TREE_PATH
    || isLeitfadenCampaign(location))
);

/**
 * Reicht nur Kampagnenmerkmale weiter (kampagne, utm_*, fbclid), nie
 * Formularinhalte. Ergebnis mit fuehrendem "?" oder leer.
 */
export const readCampaignSearch = (search) => {
  const params = new URLSearchParams(search || '');
  const kept = new URLSearchParams();
  params.forEach((value, key) => {
    if (key === CAMPAIGN_PARAM && value === CAMPAIGN_META) kept.set(key, value);
    else if (PASS_THROUGH_PARAM.test(key) && value) kept.set(key, value.replace(/\p{Cc}+/gu, ' ').trim().slice(0, 200));
  });
  const query = kept.toString();
  return query ? `?${query}` : '';
};

const readUtmFromSearch = (search) => {
  const params = new URLSearchParams(readCampaignSearch(search));
  const utm = {};
  params.forEach((value, key) => {
    if (key.startsWith('utm_') && value) utm[key] = value;
  });
  return Object.keys(utm).length > 0 ? utm : null;
};

// utm-Werte der Einstiegsseite, beim Laden der App festgehalten (wie die
// GA4-Herkunft in analytics.js). Sie bleiben nur im Arbeitsspeicher dieses
// Tabs, bis er geschlossen oder neu geladen wird, und landen ausschliesslich
// in Anfragen, die jemand selbst abschickt. Kein Browserspeicher, kein Cookie.
const landingUtm = typeof window !== 'undefined' ? readUtmFromSearch(window.location.search) : null;

/**
 * Nur die utm-Werte als Objekt, ohne Klick-Kennungen wie fbclid. Traegt die
 * aktuelle Adresse keine utm, gelten die der Einstiegsseite.
 */
// Healios eigene Links (zum Beispiel Ratgeber-Knöpfe) tragen utm_source=healio.
// Das ist ein Weg innerhalb von healio.de, keine Herkunft. Hat die Einstiegsseite
// eigene utm, gelten diese; der interne Weg steht nur zusätzlich im Mailblock.
const isInternalUtm = (utm) => String(utm?.utm_source || '').trim().toLowerCase() === 'healio';

export const readCampaignUtm = (search) => {
  const current = readUtmFromSearch(search);
  const utm = current && isInternalUtm(current) && landingUtm && !isInternalUtm(landingUtm)
    ? landingUtm
    : (current || landingUtm);
  return utm ? { ...utm } : null;
};

const formatUtmLines = (utm) => Object.entries(utm).map(([key, value]) => `${key}: ${value}`);

/** Kampagnenmerkmale als Textzeilen fuer die Anfrage-Mail an Healio. */
export const describeCampaignSource = (search) => {
  const utm = readCampaignUtm(search);
  if (!utm) return 'keine Kampagnenmerkmale';
  const lines = formatUtmLines(utm);
  const current = readUtmFromSearch(search);
  if (current && isInternalUtm(current) && !isInternalUtm(utm)) {
    lines.push(`Weg über healio.de: ${formatUtmLines(current).join(', ')}`);
  }
  return lines.join('\n');
};

export const markCheckLeadPending = (key) => {
  try { window.sessionStorage.setItem(`${PENDING_PREFIX}${key}`, String(Date.now())); } catch { /* Ohne Speicher zaehlt die Dankeseite nicht. */ }
};

/** Liefert true genau einmal je abgeschickter Anfrage. */
export const consumeCheckLeadPending = (key) => {
  try {
    const storageKey = `${PENDING_PREFIX}${key}`;
    const startedAt = Number(window.sessionStorage.getItem(storageKey));
    window.sessionStorage.removeItem(storageKey);
    // Nur frische Anfragen (30 Minuten), damit ein spaeter Tab-Wechsel nicht doppelt zaehlt.
    return Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < 30 * 60 * 1000;
  } catch {
    return false;
  }
};
