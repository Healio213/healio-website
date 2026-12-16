// Vorfrage am Einstieg von /ambulant (Kundenbegleitung Paket 1, Prüffall W07).
//
// wartet auf Franks Textfreigabe (Kundenbegleitung Paket 1, Prüffall W07)
export const AMBULANT_VORFRAGE_AKTIV = false;

// Fachliche Aussagen aus schon freigegebenen Texten übernommen:
// - „Was vor Versicherungsbeginn schon läuft, zahlt der Tarif nicht.“ und
//   „Dein Schutz gilt ab Versicherungsbeginn für neue Behandlungen.“:
//   AmbulantAufEinenBlick.jsx (Fakt „Keine Wartezeit“).
// - „Neue Behandlungen sind ab Beginn dabei, ohne Wartezeit“, „lohnt es sich,
//   den Schutz vorher abzuschließen“: Mail 4 (shared/check-bonus-mails.js).
// - „Gesundheitsfragen im Antrag, abgelehnt wirst du deswegen nicht“:
//   AmbulantAufEinenBlick.jsx (Fakt „Gesundheitsfragen ja, keine Ablehnung“).
export const AMBULANT_VORFRAGE = {
  frage: 'Worum geht es bei dir?',
  weiterZiel: '#tarifwahl',
  weiterText: 'Beitrag berechnen',
  antworten: [
    {
      id: 'rechnung',
      label: 'Ich habe schon eine Rechnung',
      grenze: 'Was vor Versicherungsbeginn schon läuft, zahlt der Tarif nicht. Das gilt auch für Behandlungen, zu denen du schon eine Rechnung hast.',
      schritt: 'Für Behandlungen, die noch kommen, kannst du deinen Beitrag berechnen.',
    },
    {
      id: 'laeuft',
      label: 'Meine Behandlung läuft schon',
      grenze: 'Was vor Versicherungsbeginn schon läuft, zahlt der Tarif nicht. Jede neue Behandlung danach ist dabei, ohne Wartezeit.',
      schritt: 'Steht bei dir etwas Neues an, lohnt es sich, den Schutz vorher abzuschließen.',
    },
    {
      id: 'kuenftig',
      label: 'Ich suche Schutz für künftige Behandlungen',
      grenze: 'Dein Schutz gilt ab Versicherungsbeginn für neue Behandlungen. Gesundheitsfragen beantwortest du im Antrag, abgelehnt wirst du deswegen nicht.',
      schritt: 'Berechne als Nächstes deinen Beitrag.',
    },
  ],
};
