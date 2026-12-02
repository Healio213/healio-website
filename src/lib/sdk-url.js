import { trackEvent } from '@/lib/analytics';
import { trackMetaRechnerStart } from '@/lib/meta-pixel';
import { trackGoogleAdsAntrag } from '@/lib/google-ads';
import { zaehle } from '@/lib/anonyme-zaehler';
import { readStoredReferrer, sanitizeReferrer } from '@/lib/referrer';

/**
 * Zentrale SDK-URL-Konfiguration für Level Nine Antragsstrecke.
 *
 * Alle "Tarif berechnen"-Buttons nutzen diese Funktion statt hardcodierter URLs.
 * Der Referrer-Code wird automatisch in customValues eingebettet,
 * sodass Level Nine sieht, welcher Heilpraktiker den Patienten geschickt hat.
 */

const SDK_BASE = 'https://insurances-online.levelnine.biz/';
const AGENT_ID = '901334';
const INSURER_ID = '36';

// Healio GmbH Kontaktdaten (Base64-encoded JSON) — als Rückrufnummer nur die
// öffentliche Festnetznummer verwenden, niemals die private 0176-Nummer
const CONTACT_INFO = 'eyJmaXJzdE5hbWUiOiJIZWFsaW8iLCJsYXN0TmFtZSI6IkdtYkgiLCJjb21wYW55IjoiSGVhbGlvIEdtYkgiLCJzdHJlZXQiOiJBcm5kdHN0ci4gNiIsInppcGNvZGUiOiIyMjA4NSIsImNpdHkiOiJIYW1idXJnIiwibW9iaWxlIjoiMDQwODk3NTU3MDUiLCJlbWFpbCI6ImluZm9AaGVhbGlvLmRlIn0=';

// Bemerkungsfeld (Base64, UTF-8)
const REMARKS = 'IkJlaSBSw7xja2ZyYWdlbiBzaW5kIHdpciBnZXJuZSBmw7xyIFNpZSBkYS4i';

const IKK_LINK = 'https://www.ikk-classic.de/formulare/mitglied-werden-vp?dsid=koop_reg&pid=V37000250016';

// Level-Nine-Kennungen der Ambulant-Stufen. Mit gesetzter Kennung kreuzt der
// Rechner genau diese Stufe vor und spart den Auswahlschritt (getestet 12.10.2026).
const AMBULANT_STUFEN = { 50: 'SDKAP5@', 70: 'SDKAP7@', 90: 'SDKAP9@', 100: 'SDKAP1@' };
export const AMBULANT_STUFE_DEFAULT = 100;
// Klinik-Tarife: mit Kennung zeigt der Rechner nur den gewählten Tarif (getestet 01.11.2026).
const STATIONAER_TARIFE = { sp1: 'SDKSP1@', sp2: 'SDKSP2@', spu: 'SDKSPU@' };

/**
 * Erstellt die SDK-URL mit optionalem Referrer-Code in customValues.
 *
 * @param {Object} options
 * @param {string} [options.tarifTypes] - z.B. "Ambulant,Stationär" (default: Ambulant + Stationär)
 * @param {string} [options.ref] - Referrer-Code (überschreibt den gemerkten Code der Seite)
 * @param {number|string} [options.stufe] - 50/70/90/100, nur bei tarifTypes 'Ambulant' (Standard 100)
 * @param {string} [options.tarif] - sp1/sp2/spu, nur bei tarifTypes 'Stationär' (ohne: alle drei)
 * @returns {string} Vollständige SDK-URL
 */
export function buildSdkUrl({ tarifTypes, ref, stufe, tarif } = {}) {
  const referrer = sanitizeReferrer(ref) || readStoredReferrer();

  // customValues: JSON → Base64
  // Wenn Referrer vorhanden, in customValues einbetten
  const customData = referrer
    ? { ref: referrer, source: 'healio.de', ts: Date.now() }
    : {};
  const customValues = btoa(JSON.stringify(customData));

  const tariffs = tarifTypes === 'Ambulant'
    ? AMBULANT_STUFEN[Number(stufe)] || AMBULANT_STUFEN[AMBULANT_STUFE_DEFAULT]
    : tarifTypes === 'Stationär' ? STATIONAER_TARIFE[tarif] || '' : '';

  const params = new URLSearchParams({
    mandant: 'sdk',
    tarifftypes: tarifTypes || 'Ambulant,Stationär',
    agentId1: AGENT_ID,
    agentId2: '',
    insurers: INSURER_ID,
    tariffs,
    customValues,
    contactInformation: CONTACT_INFO,
    remarks: REMARKS,
    defaultContact: 'false',
    employeeInsurance: 'NOT_BKV',
  });

  return `${SDK_BASE}?${params.toString()}`;
}

let sdkZaehlungUnterdrueckt = false;

/** Führt aus, ohne dass trackSdkClick darin den eigenen Zähler sdk_klick schreibt (Meta, Ads, GA4 laufen weiter). */
export function ohneSdkZaehlung(aktion) {
  const vorher = sdkZaehlungUnterdrueckt;
  sdkZaehlungUnterdrueckt = true;
  try { return aktion?.(); } finally { sdkZaehlungUnterdrueckt = vorher; }
}

/**
 * Trackt den Klick auf "Tarif berechnen" in Google Analytics.
 *
 * @param {string} page - z.B. "ambulant", "zahn", "stationaer"
 * @param {string|null} referrer - Referrer-Code
 */
export function trackSdkClick(page) {
  // Anonymer Zähler ohne Cookies: zählt auch ohne Einwilligung und auf
  // gesperrten Seiten, übermittelt aber nur den Pfad der Seite. Nicht beim
  // Klick in die eigene Maske (ohneSdkZaehlung): der zählt als antragsweg
  // „<sparte>-allein“, sdk_klick bleibt für den fremden Rechner (02.12.2026).
  if (!sdkZaehlungUnterdrueckt) zaehle('sdk_klick');
  // Meta: Start des Beitragsrechners, ohne jeden Eingabewert. Der Aufruf
  // filtert selbst auf /ambulant und /zahn.
  trackMetaRechnerStart();
  // Google Ads: Erfolg "Antrag geöffnet", nur Konto-ID und Conversion-Label.
  // Zählt auf /ambulant, /stationaer und /zahn samt englischer Fassung.
  trackGoogleAdsAntrag();

  return trackEvent('tariff_calculator_click', {
    component: 'sdk',
    destination: 'levelnine',
    placement: page,
  });
}

/**
 * Trackt Klicks auf IKK-Links (Bonusprogramm/Mitgliedsantrag). Die halbe
 * 3.000-EUR-Story lief bis 17.08.2026 komplett ohne Messung.
 *
 * @param {string} placement - z.B. "bonusrechner", "ikk-wechsel", "stationaer"
 */
export function trackIkkClick(placement) {
  // Reine Statistik (GA4). Bewusst KEIN Erfolg für Google Ads oder Meta:
  // Ein Kassenwechsel ist kein Versicherungsabschluss, sonst würden die
  // Anzeigen gezielt Bonussammler suchen.
  return trackEvent('ikk_bonus_click', {
    component: 'ikk',
    destination: 'ikk_classic',
    placement,
  });
}

export { IKK_LINK };
