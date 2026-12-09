import { erlaubeSitzungsspeicher, merkeHerkunft } from './herkunftSpeicher.js';
import { HEALIO_ANTRAG_IRGENDEINE_SPARTE_AKTIV } from '../config/contactChannels.js';
import {
  getConsentState,
  hasConsent,
  subscribeConsent,
} from '@/lib/consent';

export const GA4_MEASUREMENT_ID = 'G-VSN76YW5SC';

const GA4_SCRIPT_URL = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
const GA4_DISABLE_KEY = `ga-disable-${GA4_MEASUREMENT_ID}`;
const GA4_SCRIPT_SELECTOR = 'script[data-healio-ga4="true"]';
// Seit Stapel 2 der Ratgeber-Serie (07.10.2026) auch die Krebsvorsorge-Ratgeber:
// schon der Besuch kann etwas über die Gesundheit verraten (Art. 9 DSGVO).
const ANALYTICS_EXCLUDED_PATHS = new Set([
  // Bestätigung und Abmeldung der Eintragung /check/bonus (09.12.2026): Schlüssel in der Adresse, nie messen.
  '/check/bonus/bestaetigt',
  '/check/bonus/abmelden',
  // Prüfseite des Antrags mit Gesundheitsfragen und IBAN (09.11.2026): nie messen.
  '/antrag/pruefen',
  // Antragsgespräch mit Nita (10.11.2026): Personen- und Gesundheitsangaben im Gespräch, nie messen.
  '/antrag/aufnehmen',
  // Eigene Antragsmaske (12.11.2026): Gesundheitsangaben und IBAN, nie messen.
  '/antrag/ambulant',
  '/antrag/zahn',
  '/antrag/stationaer',
  '/antrag/zahn-ukv',
  '/zahn',
  '/en/dental',
  // Zahn-Anlassseite (10.11.2026): schon der Besuch verrät eine anstehende Behandlung (Art. 9 DSGVO), gleiche Stille wie /zahn.
  '/zahn/behandlung-steht-an',
  '/schwangerschaft',
  // Schwangerschafts-Anlassseite (11.11.2026): gleiche Stille wie /schwangerschaft.
  '/schwangerschaft/baby-geplant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026): gleiche Stille wie die Osteopathie-Ratgeber.
  '/ambulant/osteopathie',
  // Meta-Zielseite fuer Schwangere (19.10.2026): gleiche Stille wie /schwangerschaft.
  '/check/schwangerschaft',
  '/check/schwangerschaft/danke',
  '/ratgeber/krankenzusatzversicherung-ohne-gesundheitsfragen-2026',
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
export const PRIVATE_FUNNEL_SOURCES = new Set(['reel-f05', 'bonus-check']);
const SAFE_EVENT_NAME = /^[a-z][a-z0-9_]{0,39}$/;
const SAFE_PARAM_KEY = /^[a-z][a-z0-9_]{0,39}$/;
const SAFE_TOKEN_VALUE = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
const SENSITIVE_PATH_VALUE = /@|(?:\d[ ._+-]?){7,}|^[a-f0-9]{24,}$/i;
const SAFE_ANALYTICS_PARAM_KEYS = new Set([
  'action',
  'component',
  'currency',
  'destination',
  'interaction_type',
  'item_count',
  'link_domain',
  'link_type',
  'placement',
  'value',
]);
const SENSITIVE_PARAM_KEY = /(answer|condition|diagnos|email|health|history|message|name|phone|query|result|search|tooth|user)/i;
const ANALYTICS_COOKIE = /^_(?:ga|gid|gat|gac_)/;

// Ausgangszustand fuer den Consent Mode. Alles, was speichert oder Werbung
// misst, steht auf denied, bis eine Entscheidung vorliegt.
const CONSENT_DEFAULT_DENIED = Object.freeze({
  ad_personalization: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  personalization_storage: 'denied',
  security_storage: 'granted',
  wait_for_update: 500,
});

// gtag mischt Teilobjekte in den bestehenden Consent-Zustand. Dieses Modul
// besitzt ausschliesslich die Analyse-Achse. Die Werbe-Achse (ad_storage,
// ad_user_data) gehoert src/lib/google-ads.js und haengt dort am Zweck
// "marketing". So kann eine Achse die andere nie ueberschreiben.
const ANALYTICS_STORAGE_GRANTED = Object.freeze({ analytics_storage: 'granted' });
const ANALYTICS_STORAGE_DENIED = Object.freeze({ analytics_storage: 'denied' });

let consentDefaultQueued = false;
let gaConfigured = false;
let gaLoadPromise = null;
let consentUnsubscribe = null;
let analyticsConsumerCount = 0;
let analyticsRouteBlocked = false;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';
export const isAnalyticsExcludedRoute = (location = isBrowser() ? window.location : null) => {
  if (!location) return false;
  const pathname = (location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  if (ANALYTICS_EXCLUDED_PATHS.has(pathname)) return true;

  // Neutral campaign codes are functional navigation only, not consent to send
  // the health-related funnel or its answers to an analytics provider.
  return (pathname === '/ambulant' || pathname === '/en/outpatient')
    && new URLSearchParams(location.search || '').getAll('src')
      .some((source) => PRIVATE_FUNNEL_SOURCES.has(source));
};
const isAnalyticsBlocked = () => analyticsRouteBlocked || isAnalyticsExcludedRoute();

// Herkunft der Einstiegsseite: Ohne sie zaehlt GA4 Werbung und Suche als
// "direkt". Weitergegeben werden nur die eigenen Kampagnen-Kennzeichen (utm_*)
// im sicheren Format und vom Verweis nur die fremde Domain. Klick-Kennungen
// wie gclid gehen nie an GA4, die gibt nur src/lib/google-ads.js mit
// Marketing-Zustimmung weiter.
const CAMPAIGN_PARAM_KEYS = Object.freeze(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']);
const SAFE_CAMPAIGN_VALUE = /^[a-z0-9][a-z0-9_.-]{0,99}$/i;

const readLandingCampaign = () => {
  if (!isBrowser()) return '';
  try {
    const source = new URLSearchParams(window.location.search || '');
    const safe = new URLSearchParams();
    CAMPAIGN_PARAM_KEYS.forEach((key) => {
      const value = (source.get(key) || '').trim();
      if (SAFE_CAMPAIGN_VALUE.test(value) && !SENSITIVE_PATH_VALUE.test(value)) safe.set(key, value);
    });
    return safe.toString();
  } catch {
    return '';
  }
};

const readExternalReferrerOrigin = () => {
  if (!isBrowser() || !document.referrer) return '';
  try {
    const referrer = new URL(document.referrer);
    if (referrer.protocol !== 'https:' && referrer.protocol !== 'http:') return '';
    if (referrer.origin === window.location.origin) return '';
    return `${referrer.origin}/`;
  } catch {
    return '';
  }
};

// Beim Laden der App festhalten, bevor Navigation die Adresse aendert.
const readLandingPath = () => {
  if (!isBrowser()) return '';
  const pfad = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  return /^[a-z0-9/-]{1,160}$/.test(pfad) ? pfad : '';
};
const landingContext = isBrowser()
  ? Object.freeze({ query: readLandingCampaign(), referrer: readExternalReferrerOrigin(), pfad: readLandingPath() })
  : Object.freeze({ query: '', referrer: '', pfad: '' });

// Herkunft des Besuchs für den Antrag (12.11.2026, Antragsmaske und Antragsgespräch): dieselben geprüften
// utm-Kennzeichen und die Einstiegsseite, die beim Laden festgehalten wurden. Nur im Arbeitsspeicher, nie gesendet,
// außer mit dem Antrag selbst.
// Seit 19.11.2026 dazu der Verweiser: nur der Hostname der fremden Seite beim ersten Laden (aus landingContext.referrer).
const verweiserHost = () => {
  try { return landingContext.referrer ? new URL(landingContext.referrer).hostname.toLowerCase().slice(0, 100) || null : null; } catch { return null; }
};
if (isBrowser()) {
  erlaubeSitzungsspeicher(HEALIO_ANTRAG_IRGENDEINE_SPARTE_AKTIV);
  merkeHerkunft({ utm: Object.fromEntries(new URLSearchParams(landingContext.query)), einstiegsseite: landingContext.pfad || null, verweiser: verweiserHost() });
}

export const einstiegsHerkunft = () => ({
  utm: Object.fromEntries(new URLSearchParams(landingContext.query)),
  einstiegsseite: landingContext.pfad || null,
  verweiser: verweiserHost(),
});
let landingAttributionSent = false;

const ensureDataLayer = () => {
  if (!isBrowser()) return null;
  window.dataLayer = Array.isArray(window.dataLayer) ? window.dataLayer : [];
  return window.dataLayer;
};

export function queueGtagCommand() {
  const dataLayer = ensureDataLayer();
  if (dataLayer) dataLayer.push(arguments);
}

export const queueConsentDefault = () => {
  if (!isBrowser() || consentDefaultQueued) return;
  queueGtagCommand('consent', 'default', CONSENT_DEFAULT_DENIED);
  consentDefaultQueued = true;
};

const clearAnalyticsCookies = () => {
  if (!isBrowser() || !document.cookie) return;

  const hostname = window.location.hostname;
  const domains = hostname && hostname !== 'localhost'
    ? ['', `domain=${hostname};`, `domain=.${hostname};`]
    : [''];

  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0]?.trim();
    if (!name || !ANALYTICS_COOKIE.test(name)) return;

    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/; ${domain} SameSite=Lax`;
    });
  });
};

const safeGa4ScriptUrl = () => {
  try {
    const url = new URL(GA4_SCRIPT_URL);
    if (url.protocol !== 'https:' || url.hostname !== 'www.googletagmanager.com') return null;
    if (url.pathname !== '/gtag/js' || url.searchParams.get('id') !== GA4_MEASUREMENT_ID) return null;
    return url.toString();
  } catch {
    return null;
  }
};

const decodePathSegment = (segment) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
};

export const sanitizePagePath = (value) => {
  if (!isBrowser()) return '/';

  try {
    const url = new URL(value || window.location.href, window.location.origin);
    if (url.origin !== window.location.origin) return '/';

    const safeSegments = url.pathname
      .split('/')
      .filter(Boolean)
      .map(decodePathSegment)
      .map((segment) => (
        SAFE_TOKEN_VALUE.test(segment) && !SENSITIVE_PATH_VALUE.test(segment)
          ? segment
          : 'redacted'
      ));

    return `/${safeSegments.map(encodeURIComponent).join('/')}`;
  } catch {
    return '/';
  }
};

export const sanitizePageUrl = (value) => {
  if (!isBrowser()) return null;
  return `${window.location.origin}${sanitizePagePath(value)}`;
};

export const sanitizeEventName = (value) => {
  if (typeof value !== 'string') return null;
  const eventName = value.trim().toLowerCase();
  return SAFE_EVENT_NAME.test(eventName) ? eventName : null;
};

const sanitizeParamValue = (key, value) => {
  if (key === 'currency') {
    return typeof value === 'string' && /^[A-Z]{3}$/.test(value) ? value : null;
  }

  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) && Math.abs(value) <= 1_000_000_000 ? value : null;
  if (typeof value !== 'string') return null;

  const token = value.trim();
  return SAFE_TOKEN_VALUE.test(token) ? token.toLowerCase() : null;
};

export const sanitizeAnalyticsParams = (params = {}) => {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return {};

  return Object.entries(params).reduce((safeParams, [key, value]) => {
    if (!SAFE_PARAM_KEY.test(key) || SENSITIVE_PARAM_KEY.test(key)) return safeParams;
    if (!SAFE_ANALYTICS_PARAM_KEYS.has(key)) return safeParams;

    const safeValue = sanitizeParamValue(key, value);
    if (safeValue !== null) safeParams[key] = safeValue;
    return safeParams;
  }, {});
};

const getSafePageContext = (pageUrl, { landing = false } = {}) => {
  const context = {
    page_location: sanitizePageUrl(pageUrl),
    page_path: sanitizePagePath(pageUrl),
    page_referrer: '',
  };
  // Nur der erste Seitenaufruf traegt die Herkunft, danach bleibt sie leer.
  if (landing && context.page_location) {
    if (landingContext.query) context.page_location = `${context.page_location}?${landingContext.query}`;
    context.page_referrer = landingContext.referrer;
  }
  return context;
};

export const loadGoogleAnalytics = () => {
  if (!isBrowser() || isAnalyticsBlocked() || !hasConsent('analytics')) return Promise.resolve(false);
  if (gaLoadPromise) return gaLoadPromise;

  const scriptUrl = safeGa4ScriptUrl();
  if (!scriptUrl) return Promise.reject(new Error('Ungültige GA4-Script-URL'));

  const existingScript = document.querySelector(GA4_SCRIPT_SELECTOR);
  if (existingScript?.dataset.loaded === 'true') return Promise.resolve(true);

  gaLoadPromise = new Promise((resolve, reject) => {
    const script = existingScript || document.createElement('script');

    const handleLoad = () => {
      script.dataset.loaded = 'true';
      resolve(true);
    };

    const handleError = () => {
      gaLoadPromise = null;
      script.remove();
      reject(new Error('Google Analytics konnte nicht geladen werden'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!existingScript) {
      script.async = true;
      script.src = scriptUrl;
      script.dataset.healioGa4 = 'true';
      document.head.appendChild(script);
    }
  });

  return gaLoadPromise;
};

const grantAnalyticsConsent = () => {
  queueConsentDefault();
  if (!isBrowser() || isAnalyticsBlocked()) return denyAnalyticsConsent();

  queueGtagCommand('consent', 'update', ANALYTICS_STORAGE_GRANTED);

  if (!gaConfigured) {
    queueGtagCommand('js', new Date());
    queueGtagCommand('config', GA4_MEASUREMENT_ID, {
      ...getSafePageContext(undefined, { landing: !landingAttributionSent }),
      allow_ad_personalization_signals: false,
      allow_google_signals: false,
      send_page_view: false,
    });
    gaConfigured = true;
  }

  return loadGoogleAnalytics();
};

const denyAnalyticsConsent = () => {
  queueConsentDefault();
  if (isBrowser()) queueGtagCommand('consent', 'update', ANALYTICS_STORAGE_DENIED);
  clearAnalyticsCookies();
  return Promise.resolve(false);
};

export const setAnalyticsRouteBlocked = (blocked) => {
  analyticsRouteBlocked = blocked === true;
  if (!isBrowser()) return Promise.resolve(false);
  window[GA4_DISABLE_KEY] = analyticsRouteBlocked || isAnalyticsExcludedRoute();
  return analyticsRouteBlocked ? denyAnalyticsConsent() : syncAnalyticsConsent();
};

export const syncAnalyticsConsent = (state = getConsentState()) => (
  !isAnalyticsBlocked() && hasConsent('analytics', state) ? grantAnalyticsConsent() : denyAnalyticsConsent()
);

export const initializeAnalytics = () => {
  if (!isBrowser()) return () => {};

  analyticsConsumerCount += 1;
  window[GA4_DISABLE_KEY] = isAnalyticsBlocked();
  queueConsentDefault();
  syncAnalyticsConsent().catch(() => {});

  if (!consentUnsubscribe) {
    consentUnsubscribe = subscribeConsent((state) => {
      syncAnalyticsConsent(state).catch(() => {});
    });
  }

  return () => {
    analyticsConsumerCount = Math.max(0, analyticsConsumerCount - 1);
    if (analyticsConsumerCount === 0 && consentUnsubscribe) {
      consentUnsubscribe();
      consentUnsubscribe = null;
    }
  };
};

export const trackPageView = (pageUrl) => {
  if (!isBrowser() || isAnalyticsBlocked() || !hasConsent('analytics')) return false;

  loadGoogleAnalytics().catch(() => {});
  queueGtagCommand('event', 'page_view', {
    ...getSafePageContext(pageUrl, { landing: !landingAttributionSent }),
    send_to: GA4_MEASUREMENT_ID,
  });
  landingAttributionSent = true;
  return true;
};

export const trackEvent = (eventName, params = {}) => {
  if (!isBrowser() || isAnalyticsBlocked() || !hasConsent('analytics')) return false;

  const safeEventName = sanitizeEventName(eventName);
  if (!safeEventName) return false;

  loadGoogleAnalytics().catch(() => {});
  // send_to hält jedes Statistik-Ereignis bei GA4. Ohne send_to ginge es an
  // jedes konfigurierte Ziel, nach Marketing-Zustimmung also auch an das
  // Google-Ads-Konto. Erfolge für Google Ads sendet nur src/lib/google-ads.js.
  queueGtagCommand('event', safeEventName, {
    ...sanitizeAnalyticsParams(params),
    ...getSafePageContext(),
    send_to: GA4_MEASUREMENT_ID,
  });
  return true;
};
