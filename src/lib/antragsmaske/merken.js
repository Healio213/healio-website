// Der Antrag merkt sich Eingaben (03.12.2026, hinter ANTRAG_MERKEN_FREIGABE in contactChannels.js).
//
// Im selben Tab stellt die Antragsmaske Eingaben und Schritt wieder her: nach Neuladen, nach Zurück und Vor, wenn der
// Browser den Tab im Hintergrund verworfen hat und nach einem kurzen Wechsel auf eine andere Seite von healio.de.
//
// Regeln (Auftrag AUFTRAG-EINGABEN-MERKEN.md):
// - Nur sessionStorage. Die Daten verlassen den Browser nie und enden mit dem Tab. Keine Ausgabe in Konsole,
//   Protokoll oder Zählung.
// - Bankdaten nie: IBAN, BIC, Kontoinhaber, Bankname und der Haken zum SEPA-Mandat (samt Zeitpunkt).
// - Je Sparte ein eigener Schlüssel, mit Fassung, Abdruck des Produktstands und Zeit der letzten Änderung.
// - Verfall 24 Stunden nach der letzten Änderung (MERKEN_VERFALL_MS). Passt der Stand nicht mehr (andere Fassung,
//   anderer Produktstand, kaputtes JSON, unbekannte Felder, falsche Typen), wird er still verworfen.
// - Gesperrter Speicher (privater Modus, volle Quote): alles still, die Maske läuft ohne Merken.

export const MERKEN_FASSUNG = 1;
// Frank kann den Verfall hier ändern (Millisekunden nach der letzten Änderung).
export const MERKEN_VERFALL_MS = 24 * 60 * 60 * 1000;
export const MERKEN_PRAEFIX = 'healio.antrag.merken.';

// Felder der Bankverbindung in den Angaben der Maske. Der SEPA-Haken steht in erklaerungen unter definition.zahlung.sepa.key.
export const BANK_FELDER = Object.freeze(['iban', 'bic', 'bankname', 'kontoinhaber']);

const speicher = (eigen) => {
  if (eigen) return eigen;
  try { return typeof window !== 'undefined' ? window.sessionStorage : null; } catch { return null; }
};

const istObjekt = (wert) => Boolean(wert) && typeof wert === 'object' && !Array.isArray(wert);
const istSchlicht = (wert) => wert === null || ['string', 'number', 'boolean'].includes(typeof wert);

// Schlüssel des SEPA-Hakens einer Definition (fehlt er, gibt es keinen).
export const sepaSchluessel = (definition) => definition?.zahlung?.sepa?.key || null;

// Angaben ohne Bankverbindung: IBAN, BIC, Bankname, Kontoinhaber, SEPA-Haken und dessen Zeitpunkt fallen weg.
export function ohneBank(daten, definition) {
  if (!istObjekt(daten)) return daten;
  const sepa = sepaSchluessel(definition);
  const rest = Object.fromEntries(Object.entries(daten).filter(([key]) => !BANK_FELDER.includes(key)));
  if (sepa && istObjekt(rest.erklaerungen)) rest.erklaerungen = Object.fromEntries(Object.entries(rest.erklaerungen).filter(([key]) => key !== sepa));
  if (sepa && istObjekt(rest.zeitpunkte)) rest.zeitpunkte = Object.fromEntries(Object.entries(rest.zeitpunkte).filter(([key]) => key !== sepa));
  return rest;
}

// Alle Kennungen der Gesundheitsfragen samt Folgefragen, dazu Vorgaben und der Haken des Vorspanns.
export function frageKennungen(definition) {
  const ids = new Set();
  const sammle = (liste) => (liste || []).forEach((frage) => {
    if (frage?.id) ids.add(frage.id);
    sammle(frage?.folgefragen);
  });
  sammle(definition?.gesundheit?.fragen);
  Object.keys(definition?.gesundheit?.vorgaben || {}).forEach((id) => ids.add(id));
  const vorspann = definition?.gesundheit?.vorspann?.bestaetigung?.key;
  if (vorspann) ids.add(vorspann);
  return ids;
}

// Abdruck des Produktstands: ändert sich Stand, Tarifliste, Fragen oder Erklärungen, passt ein alter Stand nicht mehr.
export function abdruck(definition) {
  if (!definition) return '';
  const tarife = (definition.tarife || []).map((tarif) => tarif.id).join(',');
  const bausteine = (definition.bausteine || []).map((baustein) => baustein.id).join(',');
  const fragen = [...frageKennungen(definition)].sort().join(',');
  const erklaerungen = (definition.erklaerungen || []).map((teil, stelle) => teil.id ?? stelle).join(',');
  const text = [definition.produkt || definition.sparte, definition.pfad, definition.versicherer?.id, definition.stand, tarife, bausteine, fragen, erklaerungen].join('|');
  // Kurzer Prüfwert (FNV-1a), damit der Speicher keine Fragenliste enthält.
  let wert = 0x811c9dc5;
  for (let stelle = 0; stelle < text.length; stelle += 1) {
    wert ^= text.charCodeAt(stelle);
    wert = Math.imul(wert, 0x01000193) >>> 0;
  }
  return wert.toString(36);
}

// Prüft gemerkte Angaben gegen die heutige Maske: nur bekannte Felder mit passenden Typen, bekannte Tarife, Bausteine
// und Fragen. vorlage = startDaten(definition). Gibt die Angaben (ohne Bank) zurück oder null.
export function pruefeDaten(daten, definition, vorlage) {
  if (!istObjekt(daten) || !istObjekt(vorlage)) return null;
  const sauber = ohneBank(daten, definition);
  const erlaubt = new Set(Object.keys(ohneBank(vorlage, definition)));
  for (const [key, wert] of Object.entries(sauber)) {
    if (!erlaubt.has(key)) return null;
    const muster = vorlage[key];
    if (istObjekt(muster)) {
      if (!istObjekt(wert)) return null;
    } else if (Array.isArray(muster)) {
      if (!Array.isArray(wert)) return null;
    } else if (muster === null) {
      if (!istSchlicht(wert)) return null;
    } else if (typeof wert !== typeof muster) return null;
  }
  const tarifIds = new Set((definition.tarife || []).map((tarif) => tarif.id));
  if (sauber.tarif !== undefined && sauber.tarif !== null && !tarifIds.has(sauber.tarif)) return null;
  const bausteinIds = new Set((definition.bausteine || []).map((baustein) => baustein.id));
  if (sauber.bausteine && !sauber.bausteine.every((id) => bausteinIds.has(id))) return null;
  if (sauber.formular) {
    // Formularfelder der Vorlage und die Felder der Definition (Deine Daten, Anschrift, z. B. Hausnummer).
    const felder = new Set([...Object.keys(vorlage.formular || {}), ...[...(definition.person?.felder || []), ...(definition.person?.anschrift || [])].map((feld) => feld.id)]);
    if (!Object.entries(sauber.formular).every(([key, wert]) => felder.has(key) && typeof wert === 'string')) return null;
  }
  if (sauber.antworten) {
    const ids = frageKennungen(definition);
    if (!Object.entries(sauber.antworten).every(([key, wert]) => ids.has(key) && wert !== undefined && typeof wert !== 'function')) return null;
  }
  for (const key of ['bestaetigungen', 'erklaerungen', 'zeitpunkte', 'unterlagenGeoeffnet']) {
    if (sauber[key] && !Object.values(sauber[key]).every(istSchlicht)) return null;
  }
  return sauber;
}

// Liest einen Stand. pruefe(inhalt) gibt den geprüften Inhalt oder null zurück. Abgelaufene, fremde und kaputte
// Stände werden still gelöscht.
export function liesStand(schluessel, {
  abdruck: erwartet, pruefe = (inhalt) => inhalt, jetzt = Date.now(), verfallMs = MERKEN_VERFALL_MS, speicher: eigen,
} = {}) {
  const ort = speicher(eigen);
  if (!ort) return null;
  const voll = MERKEN_PRAEFIX + schluessel;
  let roh = null;
  try { roh = ort.getItem(voll); } catch { return null; }
  if (!roh) return null;
  const weg = () => { try { ort.removeItem(voll); } catch { /* still */ } return null; };
  let eintrag;
  try { eintrag = JSON.parse(roh); } catch { return weg(); }
  if (!istObjekt(eintrag) || eintrag.fassung !== MERKEN_FASSUNG || eintrag.abdruck !== erwartet || !Number.isFinite(eintrag.zeit)) return weg();
  if (!(jetzt - eintrag.zeit < verfallMs) || eintrag.zeit > jetzt + 60 * 1000) return weg();
  let geprueft = null;
  try { geprueft = pruefe(eintrag.inhalt); } catch { geprueft = null; }
  return geprueft ? { ...eintrag, inhalt: geprueft } : weg();
}

// Schreibt einen Stand (mit Fassung, Abdruck und Zeit). Gibt true zurück, wenn es geklappt hat; nie ein Fehler.
export function schreibeStand(schluessel, inhalt, { abdruck: wert, jetzt = Date.now(), speicher: eigen } = {}) {
  const ort = speicher(eigen);
  if (!ort) return false;
  try {
    ort.setItem(MERKEN_PRAEFIX + schluessel, JSON.stringify({
      fassung: MERKEN_FASSUNG, abdruck: wert, zeit: jetzt, inhalt,
    }));
    return true;
  } catch {
    return false;
  }
}

// Löscht einen Stand; mitUnterschluesseln löscht auch „<schluessel>:…“ (Zahn: Strecke und die Masken darin).
export function loescheStand(schluessel, { mitUnterschluesseln = false, speicher: eigen } = {}) {
  const ort = speicher(eigen);
  if (!ort) return;
  try {
    const voll = MERKEN_PRAEFIX + schluessel;
    const weg = [];
    for (let stelle = 0; stelle < ort.length; stelle += 1) {
      const key = ort.key(stelle);
      if (key === voll || (mitUnterschluesseln && key?.startsWith(`${voll}:`))) weg.push(key);
    }
    weg.forEach((key) => ort.removeItem(key));
  } catch { /* still */ }
}

// Löscht alle Unterschlüssel „<schluessel>:…“ außer dem genannten (Zahn: Masken früherer Runden).
export function loescheAndereUnter(schluessel, behalten, { speicher: eigen } = {}) {
  const ort = speicher(eigen);
  if (!ort) return;
  try {
    const voll = `${MERKEN_PRAEFIX}${schluessel}:`;
    const weg = [];
    for (let stelle = 0; stelle < ort.length; stelle += 1) {
      const key = ort.key(stelle);
      if (key?.startsWith(voll) && key !== MERKEN_PRAEFIX + behalten) weg.push(key);
    }
    weg.forEach((key) => ort.removeItem(key));
  } catch { /* still */ }
}
