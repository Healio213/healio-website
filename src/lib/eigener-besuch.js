/**
 * Schalter für eigene Besuche (Franks Vorgabe 02.12.2026).
 *
 * ?intern=1 merkt im Browser (localStorage, ohne Ablauf) „eigener Besuch“,
 * ?intern=0 hebt es auf. Danach schreibt weder der anonyme Zähler
 * (src/lib/anonyme-zaehler.js) noch laden oder senden Google Analytics, Meta
 * und Google Ads, auch nicht mit Zustimmung (hasConsent in src/lib/consent.js
 * liefert für analytics und marketing dann false). Kein sichtbares Element;
 * der Parameter wird ohne Neuladen aus der Adresszeile entfernt. Der Merker
 * liegt nur im Browser der eigenen Geräte, Besucher sind nie betroffen.
 */

const SCHLUESSEL = 'healio:eigener-besuch';
let zwischenspeicher = false;

const verarbeite = () => {
  try {
    if (typeof window === 'undefined') return;
    const adresse = new URL(window.location.href);
    const wert = adresse.searchParams.get('intern');
    if (wert === null) return;
    if (wert === '1') {
      zwischenspeicher = true;
      try { window.localStorage.setItem(SCHLUESSEL, '1'); } catch { /* Merker nur für diesen Aufruf. */ }
    } else if (wert === '0') {
      zwischenspeicher = false;
      try { window.localStorage.removeItem(SCHLUESSEL); } catch { /* nichts zu tun */ }
    } else {
      return;
    }
    adresse.searchParams.delete('intern');
    window.history.replaceState(window.history.state, '', `${adresse.pathname}${adresse.search}${adresse.hash}`);
  } catch { /* Messung und Seite bleiben unberührt. */ }
};

verarbeite();

export const istEigenerBesuch = () => {
  try {
    if (typeof window === 'undefined') return false;
    return zwischenspeicher || window.localStorage.getItem(SCHLUESSEL) === '1';
  } catch {
    return zwischenspeicher;
  }
};
