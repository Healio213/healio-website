import { berechneZulagen, formatEuroDE } from './altersvorsorgeZulagen.js';
import { RENTENALTER } from './altersvorsorgeVerlauf.js';

// Einordnung für die Strecke „Ich habe Riester und möchte wechseln“.
// Zahlen aus Healio/Altersvorsorgedepot-Funnel/FAKTENBASIS.md: alte Grundzulage
// höchstens 175 EUR, alte Kinderzulage 185 oder 300 EUR je nach Geburtsjahr.
// Die Strecke ordnet ein und empfiehlt nichts: Die Entscheidung fällt mit den
// Unterlagen im Termin. Kernbotschaft: nicht kündigen, erst prüfen.
export const ALTE_GRUNDZULAGE_MAX = 175;
export const ALTE_KINDERZULAGE_MAX = 300;
export const GUTHABEN_MAX = 200000;

export const STATUS = Object.freeze([
  { key: 'aktiv', label: 'Ja, ich zahle noch ein', kurz: 'wird bespart' },
  { key: 'ruht', label: 'Ja, aber er ruht', kurz: 'ruht' },
  { key: 'unklar', label: 'Ich weiß es gerade nicht', kurz: 'Stand unklar' },
]);

export const VERTRAGSARTEN = Object.freeze([
  { key: 'versicherung', label: 'Rentenversicherung' },
  { key: 'fonds', label: 'Fondssparplan' },
  { key: 'bank', label: 'Banksparplan' },
  { key: 'bauspar', label: 'Bausparvertrag (Wohnriester)' },
  { key: 'unklar', label: 'Weiß ich nicht' },
]);

export const WUENSCHE = Object.freeze([
  { key: 'garantie', label: 'Meine Beiträge sollen am Ende mindestens da sein', kurz: 'Beitragsgarantie' },
  { key: 'wachstum', label: 'Mein Geld soll wachsen, Schwankungen halte ich aus', kurz: 'mehr Wachstum' },
  { key: 'offen', label: 'Das weiß ich noch nicht', kurz: 'noch offen' },
]);

const finde = (liste, key) => liste.find((eintrag) => eintrag.key === key);

const VERTRAGSHINWEIS = {
  versicherung: { titel: 'Deine Rentenversicherung', text: 'Alte Verträge haben meist eine volle Beitragsgarantie. Beim Umzug in ein Depot ohne Garantie fällt sie weg.' },
  fonds: { titel: 'Dein Fondssparplan', text: 'Schau in die Jahresmitteilung: Wie hoch sind die Kosten, und wie viel steckt gerade in Fonds?' },
  bank: { titel: 'Dein Banksparplan', text: 'Hier zählt der Zins, den du heute bekommst. Er steht in deiner Jahresmitteilung.' },
  bauspar: { titel: 'Dein Wohnriester', text: 'Für Bausparverträge gelten eigene Regeln, vor allem wenn schon ein Darlehen läuft. Das klären wir zuerst.' },
  unklar: { titel: 'Welcher Vertrag es ist', text: 'Die Vertragsart steht auf deiner Jahresmitteilung. Bring sie zum Termin mit, dann schauen wir gemeinsam.' },
};

const WUNSCHHINWEIS = {
  garantie: { titel: 'Du möchtest eine Garantie', text: 'Auch im neuen System gibt es Verträge mit 80 oder 100 Prozent Beitragsgarantie. Dafür arbeitet weniger Geld am Markt.' },
  wachstum: { titel: 'Du möchtest Wachstum', text: 'Dann frag jeden Anbieter: Wie viel von meinem Beitrag arbeitet am Markt, und was kostet das im Jahr?' },
  offen: { titel: 'Garantie oder Wachstum', text: 'Das musst du heute nicht wissen. Im Termin legen wir beide Wege mit deinen Zahlen nebeneinander.' },
};

export function ordneRiesterEin({ status, vertragsart, monatsbeitrag, guthaben = 0, alter, kinder = 0, wunsch }) {
  const neu = berechneZulagen({ monatsbeitrag, kinder });
  const altHoechstens = ALTE_GRUNDZULAGE_MAX + kinder * ALTE_KINDERZULAGE_MAX;
  const jahre = Math.max(0, RENTENALTER - alter);

  let vergleich;
  if (!neu.berechtigt) {
    vergleich = { art: 'keine', titel: 'Unter 10 EUR im Monat gibt es keine neue Zulage.', text: 'Riester kann schon mit 60 EUR im Jahr Zulage bringen. Hier spricht einiges dafür, erst genau hinzusehen.' };
  } else if (neu.zulageJahr > altHoechstens) {
    vergleich = { art: 'neu', titel: 'Bei deinem Beitrag ist die neue Zulage höher.', text: `Sie liegt ${formatEuroDE(neu.zulageJahr - altHoechstens)} im Jahr über dem, was Riester dir höchstens zahlt. Ob sich der Wechsel lohnt, hängt noch an Kosten und Garantie.` };
  } else {
    vergleich = { art: 'alt', titel: 'Bei deinem Beitrag kann Riester vorn liegen.', text: 'Die volle Riesterzulage bekommst du aber nur mit dem vollen Eigenbeitrag. Ob du sie heute bekommst, sehen wir in deiner Zulagenbescheinigung.' };
  }

  const punkte = [];
  if (status === 'ruht') punkte.push({ titel: 'Dein Vertrag ruht', text: 'Für Jahre ohne eigenen Beitrag gibt es keine Zulage. Dein Guthaben bleibt trotzdem im Vertrag.' });
  punkte.push(VERTRAGSHINWEIS[vertragsart] || VERTRAGSHINWEIS.unklar);
  punkte.push(WUNSCHHINWEIS[wunsch] || WUNSCHHINWEIS.offen);
  if (jahre > 0) {
    punkte.push(jahre < 10
      ? { titel: `Noch ${jahre} ${jahre === 1 ? 'Jahr' : 'Jahre'} bis 67`, text: 'Bei so kurzer Zeit wiegen Kursschwankungen schwerer. Ein Wechsel muss sich dann schnell rechnen.' }
      : { titel: `Noch ${jahre} Jahre bis 67`, text: 'Je länger dein Geld liegt, desto stärker wirkt der Zinseszins. Kosten wirken aber genauso lange mit.' });
  }

  return { neu, altHoechstens, jahre, vergleich, punkte: punkte.slice(0, 4), guthaben };
}

/** Zeilen für die Anfrage an Healio. Nur Auswahlwerte, keine freien Texte. */
export function beschreibeRiesterStand({ status, vertragsart, guthaben = 0, alter, wunsch }) {
  return [
    `Riestervertrag: ${finde(STATUS, status)?.kurz || 'keine Angabe'}`,
    `Vertragsart: ${finde(VERTRAGSARTEN, vertragsart)?.label || 'keine Angabe'}`,
    `Guthaben ungefähr: ${guthaben > 0 ? formatEuroDE(guthaben) : 'keine Angabe'}`,
    `Alter: ${Number.isInteger(alter) ? alter : 'keine Angabe'}`,
    `Wichtig beim neuen Vertrag: ${finde(WUENSCHE, wunsch)?.kurz || 'keine Angabe'}`,
  ];
}
