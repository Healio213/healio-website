import {
  getConsentState,
  hasConsent,
  subscribeConsent,
} from '@/lib/consent';
import { PRIVATE_FUNNEL_SOURCES } from '@/lib/analytics';

/**
 * Meta-Funnel-Messung (Pixel + Conversions API) fuer healio.de.
 *
 * Grundregeln, die dieses Modul technisch erzwingt:
 * 1. Ohne Zustimmung fuer den Zweck "marketing" wird kein Skript geladen,
 *    kein Ereignis gesendet und kein Cookie gesetzt.
 * 2. Ohne gesetzte Pixel-ID (VITE_META_PIXEL_ID) ist das Modul vollstaendig
 *    inaktiv. Es fliesst kein Werbeeuro, solange Frank nichts konfiguriert.
 * 3. Es werden ausschliesslich vier Ereignisnamen und ein einziger,
 *    wertbeschraenkter Parameter (content_name) uebertragen. Antworten aus
 *    Rechnern, Auswahlhilfen oder Formularen erreichen Meta nie.
 * 4. Jedes Ereignis erhaelt eine event_id und geht an Pixel UND CAPI, damit
 *    Meta beide Wege dedupliziert.
 */

const META_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';
const META_SCRIPT_SELECTOR = 'script[data-healio-meta="true"]';
const META_CAPI_ENDPOINT = '/api/meta-events';

// Whitelist der Ereignisse. "RechnerStart" ist ein Custom Event.
export const META_EVENTS = Object.freeze(['PageView', 'ViewContent', 'RechnerStart', 'Lead']);
const META_STANDARD_EVENTS = new Set(['PageView', 'ViewContent', 'Lead']);
const META_EVENT_SET = new Set(META_EVENTS);

// Einziger erlaubter Parameterschluessel. Er darf niemals auf den
// SENSITIVE_PARAM_KEY-Filter aus analytics.js passen.
export const META_ALLOWED_PARAM_KEYS = Object.freeze(new Set(['content_name']));
export const META_PAGE_KEYS = Object.freeze(new Set(['zahn', 'ambulant', 'partner', 'ratgeber', 'praxis-leitfaden']));

// Seitenschluessel der Leitfaden-Strecke. Er beschreibt nur, dass jemand die
// Optin-Seite gesehen oder den Leitfaden angefordert hat, nichts darueber
// hinaus.
export const META_LEITFADEN_KEY = 'praxis-leitfaden';

// Seitenschluessel fuer ViewContent. Alles andere bleibt ohne ViewContent.
const META_PAGE_KEY_BY_PATH = Object.freeze({
  '/zahn': 'zahn',
  '/en/dental': 'zahn',
  '/ambulant': 'ambulant',
  '/en/outpatient': 'ambulant',
  '/partner': 'partner',
  '/en/partner': 'partner',
  '/ratgeber': 'ratgeber',
  '/partner/leitfaden': 'praxis-leitfaden',
  // Meta-Zielseite Naturheilkunde zaehlt zum ambulanten Angebot.
  '/check/naturheilkunde': 'ambulant',
  // Bonus-Check (08.12.2026) zählt ebenfalls zum ambulanten Angebot.
  '/check/bonus': 'ambulant',
});

// Der Ratgeber hat Unterseiten (Advertorials, spaeter organische Artikel).
// Sie alle zaehlen als ein einziger, neutraler Seitenschluessel. Der Slug
// selbst geht nie an Meta.
const META_PAGE_KEY_BY_PREFIX = Object.freeze({
  '/ratgeber/': 'ratgeber',
});

// Auf diesen Routen darf Meta niemals messen. /zahn und /ambulant sind
// bewusst NICHT gesperrt: dorthin soll geworben werden, es gehen aber nur
// Ereignisnamen und der Seitenschluessel raus, nie Antworten.
// Gleiche Sperrliste wie bei Google Ads (src/lib/google-ads.js), seit dem
// Zusammenführen der Ratgeber-Serie (07.10.2026) also auch Babybonus, die drei
// Familienplanungs-Ratgeber und die vier Krebsvorsorge-Ratgeber.
const META_EXCLUDED_PATHS = new Set([
  // Bestätigung und Abmeldung der Eintragung /check/bonus (09.12.2026): nie messen.
  '/check/bonus/bestaetigt',
  '/check/bonus/abmelden',
  // Zahn-Anlassseite (10.11.2026): strenger als /zahn, auch ohne Meta, weil schon der Besuch eine anstehende Behandlung verrät.
  '/zahn/behandlung-steht-an',
  // Prüfseite des Antrags mit Gesundheitsfragen und IBAN (09.11.2026): nie messen.
  '/antrag/pruefen',
  // Antragsgespräch mit Nita (10.11.2026): Personen- und Gesundheitsangaben im Gespräch, nie messen.
  '/antrag/aufnehmen',
  // Eigene Antragsmaske (12.11.2026): Gesundheitsangaben und IBAN, nie messen.
  '/antrag/ambulant',
  '/antrag/zahn',
  '/antrag/stationaer',
  '/antrag/zahn-ukv',
  '/schwangerschaft',
  // Schwangerschafts-Anlassseite (11.11.2026): gleiche Stille wie /schwangerschaft.
  '/schwangerschaft/baby-geplant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026): gleiche Stille wie die Osteopathie-Ratgeber.
  '/ambulant/osteopathie',
  // Meta-Zielseite fuer Schwangere (19.10.2026): gleiche Stille wie /schwangerschaft.
  '/check/schwangerschaft',
  '/check/schwangerschaft/danke',
  '/ratgeber/krankenzusatzversicherung-ohne-gesundheitsfragen-2026',
  '/ratgeber/schwanger-zusatzversicherung',
  '/ratgeber/schwangerschaft-worauf-achten',
  '/ratgeber/schwangerschaft-was-steht-mir-zu',
  '/ratgeber/hebamme-kosten-krankenkasse',
  '/blog/kassenbonus-schwangerschaft-vorsorge',
  '/ratgeber/babybonus-krankenkasse',
  '/ratgeber/baby-geplant-zusatzversicherung',
  '/ratgeber/familienzimmer-krankenhaus',
  '/ratgeber/neugeborenes-versichern',
  '/ratgeber/hebamme-rufbereitschaft',
  '/ratgeber/vorsorgeuntersuchung',
  '/ratgeber/hautkrebsscreening',
  '/ratgeber/vorsorgeuntersuchung-frauen',
  '/ratgeber/vorsorgeuntersuchung-maenner',
  // Medizinische und Familien-Ratgeber der Freigabe vom 08.10.2026.
  '/ratgeber/abnehmen-krankenkasse',
  '/ratgeber/akupunktur-krankenkasse',
  '/ratgeber/aok-babybonus',
  '/ratgeber/aok-brille',
  '/ratgeber/aok-heilpraktiker',
  '/ratgeber/aok-krankenhauszusatzversicherung',
  '/ratgeber/aok-osteopathie',
  '/ratgeber/aok-reiseimpfung',
  '/ratgeber/aok-zuzahlungsbefreiung',
  '/ratgeber/augenlasern-kosten',
  '/ratgeber/barmer-osteopathie',
  '/ratgeber/barmer-zahnreinigung',
  '/ratgeber/barmer-zuzahlungsbefreiung',
  '/ratgeber/begleitperson-krankenhaus',
  '/ratgeber/bkk-firmus-bonusprogramm-2026',
  '/ratgeber/brille-verloren-versicherung',
  '/ratgeber/brillenkosten',
  '/ratgeber/brillenversicherung-kinder',
  '/ratgeber/check-up-35',
  '/ratgeber/dak-zuzahlungsbefreiung',
  '/ratgeber/familienversicherung-krankenkasse',
  '/ratgeber/geburtsvorbereitungskurs',
  '/ratgeber/geburtsvorbereitungskurs-partner',
  '/ratgeber/ikk-zuzahlungsbefreiung',
  '/ratgeber/implantat-oder-bruecke',
  '/ratgeber/kontaktlinsen-krankenkasse',
  '/ratgeber/krankenhauszusatzversicherung-kinder',
  '/ratgeber/krankenhauszusatzversicherung-kosten',
  '/ratgeber/krankenhauszusatzversicherung-ohne-wartezeit',
  '/ratgeber/krankenhauszusatzversicherung-senioren',
  '/ratgeber/krankenhauszusatzversicherung-vorerkrankung',
  '/ratgeber/mobil-krankenkasse-osteopathie',
  '/ratgeber/naturheilkunde',
  '/ratgeber/osteopathie-krankenkasse',
  '/ratgeber/physiotherapie-kosten',
  '/ratgeber/professionelle-zahnreinigung-sinnvoll',
  '/ratgeber/schwangerschaft-krankenkasse-melden',
  '/ratgeber/tcm-krankenkasse',
  '/ratgeber/homoeopathie-krankenkasse-2027',
  '/ratgeber/tk-brille',
  '/ratgeber/tk-hautkrebsscreening',
  '/ratgeber/tk-heilpraktiker',
  '/ratgeber/tk-krankenhauszusatzversicherung',
  '/ratgeber/tk-schwangerschaft',
  '/ratgeber/tk-zuzahlungsbefreiung',
  '/ratgeber/unsichtbare-zahnspange-kosten',
  '/ratgeber/vollnarkose-zahnarzt-kosten',
  '/ratgeber/vorsorgeuntersuchungen-kinder',
  '/ratgeber/weisheitszaehne-ziehen-kosten',
  '/ratgeber/zahnkrone-rausgefallen',
  '/ratgeber/zahnreinigung-wie-oft',
  '/ratgeber/zahnspange-erwachsene',
  '/ratgeber/zahnspange-kosten',
  '/ratgeber/zahnzusatzversicherung-familie',
  '/ratgeber/zahnzusatzversicherung-kieferorthopaedie',
  '/ratgeber/zahnzusatzversicherung-kinder',
  '/ratgeber/zusatzversicherung-osteopathie',
  '/ratgeber/zuzahlung-medikamente',
  '/ratgeber/krankenkasse-2027-aenderungen',
  '/ratgeber/zuzahlungsbefreiung',
  '/ratgeber/zuzahlungsbefreiung-chronisch-krank',
  '/ratgeber/zuzahlungsbefreiung-rentner',
  '/ratgeber/zuzahlungsbefreiung-schwerbehinderung',
]);

// RechnerStart gilt nur fuer die Rechner- und Auswahlhilfe-Einstiege.
const META_CALCULATOR_PATHS = new Set(['/ambulant', '/en/outpatient', '/zahn', '/en/dental', '/check/bonus']);

const META_QUERY_ALLOWLIST = /^(?:utm_[a-z_]{1,30}|fbclid)$/i;
const META_PIXEL_ID_PATTERN = /^\d{6,20}$/;
const META_COOKIE = /^_fb[pc]$/;
const META_FBP_PATTERN = /^fb\.[12]\.\d{1,20}\.[A-Za-z0-9_-]{1,64}$/;
const META_FBC_PATTERN = /^fb\.[12]\.\d{1,20}\.[A-Za-z0-9_-]{1,255}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Defensiv lesen: in Prerender-, Test- und CJS-Bundles kann import.meta.env
// fehlen. Ohne lesbare Pixel-ID bleibt der gesamte Meta-Pfad inaktiv.
const META_ENV = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const rawPixelId = typeof META_ENV.VITE_META_PIXEL_ID === 'string'
  ? META_ENV.VITE_META_PIXEL_ID.trim()
  : '';

export const META_PIXEL_ID = META_PIXEL_ID_PATTERN.test(rawPixelId) ? rawPixelId : '';

let pixelLoaded = false;
let pixelActive = false;
let consentUnsubscribe = null;
let metaConsumerCount = 0;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

/** Ohne Pixel-ID bleibt der gesamte Meta-Pfad tot. */
export const isMetaConfigured = () => META_PIXEL_ID !== '';

const normalizePath = (pathname) => (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';

export const isMetaExcludedRoute = (location = isBrowser() ? window.location : null) => {
  if (!location) return true;
  const pathname = normalizePath(location.pathname);
  if (META_EXCLUDED_PATHS.has(pathname)) return true;

  // Neutrale Kampagnencodes fuehren in private Gesundheitsstrecken. Auch
  // Meta darf dort nichts sehen, selbst wenn "marketing" erlaubt wurde.
  return new URLSearchParams(location.search || '')
    .getAll('src')
    .some((source) => PRIVATE_FUNNEL_SOURCES.has(source));
};

export const getMetaPageKey = (location = isBrowser() ? window.location : null) => {
  if (!location) return null;
  const pathname = normalizePath(location.pathname);
  const key = META_PAGE_KEY_BY_PATH[pathname]
    || Object.entries(META_PAGE_KEY_BY_PREFIX)
      .find(([prefix]) => pathname.startsWith(prefix))?.[1];
  return key && META_PAGE_KEYS.has(key) ? key : null;
};

export const isMetaCalculatorRoute = (location = isBrowser() ? window.location : null) => (
  Boolean(location) && META_CALCULATOR_PATHS.has(normalizePath(location.pathname))
);

/**
 * event_source_url ohne alles, was ein Antwort- oder Personenmerkmal sein
 * koennte. Es bleiben nur utm_* und fbclid uebrig, der Hash faellt weg.
 */
export const sanitizeMetaEventSourceUrl = (value) => {
  if (!isBrowser()) return null;

  try {
    const url = new URL(value || window.location.href, window.location.origin);
    if (url.origin !== window.location.origin) return null;

    const safeParams = new URLSearchParams();
    url.searchParams.forEach((paramValue, paramKey) => {
      if (META_QUERY_ALLOWLIST.test(paramKey)) safeParams.append(paramKey, paramValue);
    });

    const query = safeParams.toString();
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
  } catch {
    return null;
  }
};

export const sanitizeMetaCustomData = (params = {}) => {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return {};

  return Object.entries(params).reduce((safeParams, [key, value]) => {
    if (!META_ALLOWED_PARAM_KEYS.has(key)) return safeParams;
    if (key === 'content_name' && typeof value === 'string' && META_PAGE_KEYS.has(value)) {
      safeParams[key] = value;
    }
    return safeParams;
  }, {});
};

export const createMetaEventId = () => {
  try {
    if (isBrowser() && typeof window.crypto?.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
  } catch {
    // Fallback unten.
  }

  const random = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${random()}${random()}-${random()}-4${random().slice(1)}-a${random().slice(1)}-${random()}${random()}${random()}`;
};

const readCookie = (name) => {
  if (!isBrowser() || !document.cookie) return null;
  const match = document.cookie
    .split(';')
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
};

const clearMetaCookies = () => {
  if (!isBrowser() || !document.cookie) return;

  const hostname = window.location.hostname;
  const domains = hostname && hostname !== 'localhost'
    ? ['', `domain=${hostname};`, `domain=.${hostname};`]
    : [''];

  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0]?.trim();
    if (!name || !META_COOKIE.test(name)) return;

    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/; ${domain} SameSite=Lax`;
    });
  });
};

const safeMetaScriptUrl = () => {
  try {
    const url = new URL(META_SCRIPT_URL);
    if (url.protocol !== 'https:' || url.hostname !== 'connect.facebook.net') return null;
    if (url.pathname !== '/en_US/fbevents.js') return null;
    return url.toString();
  } catch {
    return null;
  }
};

const ensureFbqStub = () => {
  if (!isBrowser()) return null;
  if (typeof window.fbq === 'function') return window.fbq;

  const fbq = function queueFbqCommand() {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
    else fbq.queue.push(arguments);
  };

  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = window._fbq || fbq;
  return fbq;
};

/**
 * Laedt fbevents.js. Strikt an Zustimmung und Konfiguration gebunden.
 */
const loadMetaPixel = () => {
  if (!isBrowser() || !isMetaConfigured() || !hasConsent('marketing')) return false;
  if (isMetaExcludedRoute()) return false;

  if (pixelLoaded) {
    // Nach einem Widerruf bleibt das Skript im Dokument. Erst eine erneute
    // Zustimmung schaltet die Messung wieder frei.
    if (!pixelActive && typeof window.fbq === 'function') {
      window.fbq('consent', 'grant');
      pixelActive = true;
    }
    return pixelActive;
  }

  const scriptUrl = safeMetaScriptUrl();
  if (!scriptUrl) return false;

  const fbq = ensureFbqStub();
  if (!fbq) return false;

  // Single-Page-App: App.jsx meldet jeden Routenwechsel selbst als PageView
  // mit eventID (Pixel + CAPI dedupliziert). fbevents.js wuerde bei jedem
  // history.pushState/replaceState zusaetzlich einen automatischen PageView
  // ohne eventID senden. disablePushState schaltet das ab. Ohne
  // allowDuplicatePageViews liesse fbevents.js danach je Pixel nur den
  // allerersten PageView durch, jeder weitere Routen-PageView fiele im
  // Browser stillschweigend weg und kaeme nur noch per CAPI an.
  // Beide Schalter muessen vor dem Laden von fbevents.js am fbq-Objekt stehen.
  fbq.disablePushState = true;
  fbq.allowDuplicatePageViews = true;

  // Vor der Initialisierung: keine automatische Button- und Formularerfassung,
  // kein Automatic Advanced Matching. Wir senden nur eigene Ereignisse.
  fbq('consent', 'revoke');
  fbq('set', 'autoConfig', false, META_PIXEL_ID);
  fbq('init', META_PIXEL_ID);

  // Die Freigabe darf nicht in der Warteschlange stehen: fbevents.js arbeitet
  // die Warteschlange ab, sperrt beim 'revoke' und laesst alles danach liegen,
  // auch ein eingereihtes 'grant'. init und jedes Ereignis kaemen dann nie an.
  // Erst ein direkter Aufruf nach dem Laden hebt die Sperre auf. Wurde in der
  // Zwischenzeit widerrufen (pixelActive false), bleibt die Sperre bestehen.
  const grantWhenLoaded = () => {
    if (pixelActive && hasConsent('marketing') && typeof window.fbq === 'function') {
      window.fbq('consent', 'grant');
    }
  };

  if (!document.querySelector(META_SCRIPT_SELECTOR)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = scriptUrl;
    script.dataset.healioMeta = 'true';
    script.addEventListener('load', grantWhenLoaded);
    document.head.appendChild(script);
  } else if (typeof fbq.callMethod === 'function') {
    // Skript lief schon (etwa nach Hot Reload in der Entwicklung).
    pixelActive = true;
    grantWhenLoaded();
  }

  pixelLoaded = true;
  pixelActive = true;
  return true;
};

const revokeMetaPixel = () => {
  pixelActive = false;
  if (!isBrowser()) return false;
  if (typeof window.fbq === 'function') window.fbq('consent', 'revoke');
  clearMetaCookies();
  return false;
};

const sendMetaCapiEvent = (payload) => {
  if (!isBrowser() || !isMetaConfigured() || !hasConsent('marketing')) return false;
  if (isMetaExcludedRoute()) return false;

  const fbp = readCookie('_fbp');
  const fbc = readCookie('_fbc');
  const body = JSON.stringify({
    ...payload,
    ...(fbp && META_FBP_PATTERN.test(fbp) ? { fbp } : {}),
    ...(fbc && META_FBC_PATTERN.test(fbc) ? { fbc } : {}),
  });

  try {
    if (typeof navigator?.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(META_CAPI_ENDPOINT, blob)) return true;
    }
  } catch {
    // Fallback unten.
  }

  try {
    fetch(META_CAPI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
};

/**
 * Einziger Ausgang fuer Meta-Ereignisse. Pixel und CAPI bekommen dieselbe
 * event_id, damit Meta dedupliziert.
 */
const emitMetaEvent = (eventName, params = {}) => {
  if (!isBrowser() || !isMetaConfigured()) return false;
  if (!META_EVENT_SET.has(eventName)) return false;
  if (!hasConsent('marketing')) return false;
  if (isMetaExcludedRoute()) return false;
  if (!loadMetaPixel()) return false;

  const eventId = createMetaEventId();
  if (!UUID_PATTERN.test(eventId)) return false;

  const eventSourceUrl = sanitizeMetaEventSourceUrl();
  if (!eventSourceUrl) return false;

  const customData = sanitizeMetaCustomData(params);
  const method = META_STANDARD_EVENTS.has(eventName) ? 'track' : 'trackCustom';

  window.fbq(method, eventName, customData, { eventID: eventId });

  sendMetaCapiEvent({
    event_name: eventName,
    event_id: eventId,
    event_source_url: eventSourceUrl,
    ...(Object.keys(customData).length > 0 ? { custom_data: customData } : {}),
  });

  return true;
};

export const trackMetaPageView = () => emitMetaEvent('PageView');

export const trackMetaViewContent = () => {
  const pageKey = getMetaPageKey();
  if (!pageKey) return false;
  return emitMetaEvent('ViewContent', { content_name: pageKey });
};

/** Klick auf den primaeren Rechner-CTA auf /ambulant und /zahn. */
export const trackMetaRechnerStart = () => {
  if (!isMetaCalculatorRoute()) return false;
  return emitMetaEvent('RechnerStart');
};

/**
 * Abgeschickte Anfrage: Kontaktformular, Terminlink, "Bonus sichern",
 * angeforderter Praxis-Leitfaden. Der optionale Parameter durchlaeuft
 * dieselbe Wertpruefung wie jeder andere: nur content_name, nur ein fester
 * Seitenschluessel.
 */
export const trackMetaLead = (params = {}) => emitMetaEvent('Lead', params);

export const syncMetaConsent = (state = getConsentState()) => {
  if (!isBrowser() || !isMetaConfigured()) return false;
  if (!hasConsent('marketing', state) || isMetaExcludedRoute()) return revokeMetaPixel();
  return pixelLoaded ? loadMetaPixel() : true;
};

export const initializeMetaPixel = () => {
  if (!isBrowser() || !isMetaConfigured()) return () => {};

  metaConsumerCount += 1;
  syncMetaConsent();

  if (!consentUnsubscribe) {
    consentUnsubscribe = subscribeConsent((state) => {
      syncMetaConsent(state);
    });
  }

  return () => {
    metaConsumerCount = Math.max(0, metaConsumerCount - 1);
    if (metaConsumerCount === 0 && consentUnsubscribe) {
      consentUnsubscribe();
      consentUnsubscribe = null;
    }
  };
};
