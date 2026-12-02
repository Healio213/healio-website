/**
 * Antworten der ersten Frage im Kurzcheck /check/naturheilkunde.
 *
 * Eigene kleine Datei, damit der Kurzcheck-Einstieg in den Ratgebern
 * (RatgeberKurzcheckEinstieg) dieselben Knöpfe zeigt wie der Check selbst,
 * ohne Einwilligungstexte und Konfiguration des Checks ins Ratgeber-Paket
 * zu ziehen. meta-checks.js bezieht die Optionen von hier.
 */
export const NATURHEILKUNDE_THEMEN = [
  { value: 'osteopathie', label: 'Osteopathie' },
  { value: 'heilpraktiker', label: 'Heilpraktiker' },
  { value: 'akupunktur-tcm', label: 'Akupunktur und TCM' },
  { value: 'alles', label: 'Alles zusammen' },
];

export const NATURHEILKUNDE_CHECK_PATH = '/check/naturheilkunde';

// Feste Zeilen der Einstiegskarte in den Ratgebern. Sie stehen hier und nicht
// in der Komponente, damit articleText.js sie ohne JSX für die
// Sperrwort-Prüfungen mitlesen kann.
export const KURZCHECK_EINSTIEG_DACHZEILE = 'Kurzcheck';
export const KURZCHECK_EINSTIEG_KLEINZEILE = 'Zwei kurze Fragen, danach melden wir uns bei dir. Wie viel dein Kassenbonus bringt, hängt von deiner Krankenkasse und deinen Aktivitäten ab.';

// Checks, die ein Ratgeber als Einstieg zeigen darf (Blockfeld check).
export const KURZCHECK_EINSTIEGE = {
  naturheilkunde: { to: NATURHEILKUNDE_CHECK_PATH, optionen: NATURHEILKUNDE_THEMEN },
};
