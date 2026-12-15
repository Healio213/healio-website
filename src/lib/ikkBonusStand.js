/**
 * IKK classic Bonus: Werte ab dem Bonusjahr 2027 für Rechner und Seitentexte.
 *
 * 81. Nachtrag zur Satzung der IKK classic, genehmigt vom BAS am 12.10.2026,
 * bekannt gemacht am 15.10.2026, in Kraft am 01.01.2027
 * (https://cdn.ikk-classic.de/exporter/20153-bekanntmachung81.pdf):
 * - § 34 Abs. 8: Die Auszahlung des Zuschusses erfolgt „maximal bis zur Höhe
 *   der nachgewiesenen Kosten und höchstens bis zu 500 Euro je
 *   Teilnahmezeitraum“. Der Zuschuss bleibt das Dreifache des Geldbonus.
 * - Zahnvorsorge, zahnärztliche Früherkennung und Schutzimpfungen 10 statt
 *   5 EUR Geldbonus je Maßnahme.
 * - Vollständige Mutterschaftsvorsorge pauschal 100 EUR Geldbonus statt
 *   10 EUR je Untersuchung.
 *
 * Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: Alle Rechner rechnen ab sofort
 * mit diesen Werten und dem Deckel von 500 EUR. Seitentexte nennen bis
 * 31.12.2026 die neuen Werte mit „ab 2027“ im Satz und springen ab 01.01.2027
 * auf die Fassung ohne Zeitbezug. Es gibt genau einen Datumsschalter:
 * shared/check-bonus-ikk-stand.js. Diese Datei reicht ihn weiter und ergänzt
 * den Deckel. Die Posten 2027 stehen in den Rechnern selbst
 * (AmbulantBonusCalculator.jsx, src/lib/pregnancyBonus.js). Übersicht: Healio/IKK-BONUS-UMSTELLUNG-2027.md.
 */

import { IKK_BONUS_2027_AB_MS, ikkBonusJahr, ikkText } from '../../shared/check-bonus-ikk-stand.js';

export { IKK_BONUS_2027_AB_MS, ikkBonusJahr, ikkText };

// true ab 01.01.2027 (oder mit IKK_BONUS_STAND=2027 / VITE_IKK_BONUS_STAND=2027).
export const istIkkBonus2027 = (jetzt) => ikkBonusJahr(jetzt) >= 2027;

// Höchstbetrag des Zuschusses je Kalenderjahr laut Satzung ab 2027.
export const IKK_ZUSCHUSS_DECKEL = 500;
