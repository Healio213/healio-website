import { berechneZulagen } from './altersvorsorgeZulagen.js';

// Modellrechnung für den offenen Zinseszinsrechner und die Riester-Strecke.
// Regel vom 14.07.2026 (feedback_bav_rendite_compliance): nie nur ein Szenario
// zeigen, Annahmen offen nennen, keine Renditezusage. Deshalb immer alle drei.
export const RENTENALTER = 67;
export const SZENARIEN = Object.freeze([
  Object.freeze({ key: 'niedrig', rendite: 0.01, label: '1 % im Jahr' }),
  Object.freeze({ key: 'mittel', rendite: 0.04, label: '4 % im Jahr' }),
  Object.freeze({ key: 'hoch', rendite: 0.06, label: '6 % im Jahr' }),
]);

const runde = (wert) => Math.round(wert * 100) / 100;

/**
 * Verlauf je Lebensjahr bis 67. Gleiche Annahmen wie berechneVorsorgeModell
 * (Eigenbeitrag am Monatsende, Grundzulage am Jahresende), dazu optional ein
 * Startguthaben, etwa aus einem übertragenen Riestervertrag.
 */
export function berechneVerlauf({ monatsbeitrag, alter, rendite, startguthaben = 0 }) {
  if (!Number.isFinite(monatsbeitrag) || monatsbeitrag < 0 || monatsbeitrag > 150
    || !Number.isInteger(alter) || alter < 18 || alter >= RENTENALTER
    || !Number.isFinite(rendite) || rendite < 0 || rendite > 0.1
    || !Number.isFinite(startguthaben) || startguthaben < 0) return null;
  const { grundzulage } = berechneZulagen({ monatsbeitrag });
  const monatsrendite = (1 + rendite) ** (1 / 12) - 1;
  const punkte = [{ alter, eigenbeitraege: 0, zulagen: 0, startguthaben, ertrag: 0, gesamt: startguthaben }];
  let gesamt = startguthaben;
  for (let jahr = 1; jahr <= RENTENALTER - alter; jahr += 1) {
    for (let monat = 1; monat <= 12; monat += 1) gesamt = gesamt * (1 + monatsrendite) + monatsbeitrag;
    gesamt += grundzulage;
    const eigenbeitraege = monatsbeitrag * 12 * jahr;
    const zulagen = grundzulage * jahr;
    punkte.push({
      alter: alter + jahr,
      eigenbeitraege: runde(eigenbeitraege),
      zulagen: runde(zulagen),
      startguthaben,
      ertrag: runde(gesamt - eigenbeitraege - zulagen - startguthaben),
      gesamt: runde(gesamt),
    });
  }
  return punkte;
}

/** Endwerte aller drei Szenarien, in fester Reihenfolge. */
export const berechneSzenarien = (eingabe) => SZENARIEN.map((szenario) => {
  const punkte = berechneVerlauf({ ...eingabe, rendite: szenario.rendite });
  return { ...szenario, punkte, ende: punkte ? punkte[punkte.length - 1] : null };
});

/** Runde Beträge auf volle 100 EUR: Eine Modellrechnung ist nicht auf den Euro genau. */
export const rundeModell = (wert) => Math.round(wert / 100) * 100;
