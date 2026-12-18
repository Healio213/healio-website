/**
 * Geheimtipp mitten im Text der Bonus-Ratgeber (Franks Wunsch 18.12.2026):
 * ein schmaler, heller Hinweis, ob der Leser schon den höchsten Bonus für sich
 * herausholt. Genau ein Block je Artikel, Blocktyp 'bonustipp'.
 *
 *   { type: 'bonustipp', gegen: 'die BARMER' }
 *       Artikel mit Abschnitt tipp-ikk-classic: Sprung zu diesem Abschnitt.
 *       gegen nennt die Kasse in der Schreibweise des Artikels.
 *   { type: 'bonustipp' }
 *       Artikel ohne diesen Abschnitt: Link zum Kassenvergleich auf
 *       kassenboost.de (neuer Tab, wie die Rechner-Karte).
 *
 * Kein Ranking, keine Euro-Zahlen, keine Messung. Texte in Du-Form, ohne
 * Gedankenstriche und ohne Sperrwörter (scripts/check-ratgeber-contract.mjs).
 */

export const BONUSTIPP_KLEINZEILE = 'Geheimtipp';
export const BONUSTIPP_FRAGE = 'Holst du schon den höchsten Bonus für dich raus?';
export const BONUSTIPP_ANKER = 'tipp-ikk-classic';
export const BONUSTIPP_VERGLEICH_URL = 'https://kassenboost.de/?utm_source=healio&utm_medium=ratgeber&utm_campaign=ratgeber-bonustipp#vergleich';

const SATZ_ANFANG = 'Wie viel drin ist, hängt auch von der Kasse ab.';

/**
 * Sichtbarer Inhalt eines bonustipp-Blocks: Kleinzeile, Frage, Satz, Link.
 */
export const bonusTippInhalt = (block) => {
  if (block?.gegen) {
    return {
      variante: 'tipp',
      kleinzeile: BONUSTIPP_KLEINZEILE,
      frage: BONUSTIPP_FRAGE,
      satz: `${SATZ_ANFANG} Weiter unten rechnen wir unseren Tipp gegen ${block.gegen}.`,
      label: 'Zum Tipp',
      href: `#${BONUSTIPP_ANKER}`,
      extern: false,
    };
  }
  return {
    variante: 'vergleich',
    kleinzeile: BONUSTIPP_KLEINZEILE,
    frage: BONUSTIPP_FRAGE,
    satz: `${SATZ_ANFANG} Im Vergleich siehst du, was deine Kasse dazugibt und welche zu dir passt. Die Wahl bleibt deine.`,
    label: 'Kassen vergleichen',
    href: BONUSTIPP_VERGLEICH_URL,
    extern: true,
  };
};
