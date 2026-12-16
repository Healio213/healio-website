// Höchstbeträge der vier Leistungstöpfe im SDK-Tarif Ambulant 100 (AP1), je
// zwei Kalenderjahre ab Versicherungsbeginn. Einzige Quelle für das
// Gesundheitsbudget „bis zu 3.000 EUR“: Die Summe wird aus den vier Werten
// berechnet, nicht fest eingetragen.
//
// Der Kassenbonus erhöht dieses Budget nicht. Er finanziert den Beitrag ganz
// oder teilweise (Franks Bestätigung 15.12.2026).
//
// Belege: SDK-AVB Teil II AP-Tarife 1.753a (vier eigene Höchstbeträge je
// Tarifstufe), Wortlaut der Stellen in ambulantFaqs.js. Die Datei bleibt frei
// von JSX und '@/'-Pfaden, damit Node sie direkt laden kann.

export const SDK_AMBULANT_BUDGETS = Object.freeze({
  naturheilverfahren: 1000,
  sehhilfen: 500,
  vorsorge: 500,
  hilfsmittelZuzahlungen: 1000,
});

export const SDK_AMBULANT_BUDGET_SUMME = Object.values(SDK_AMBULANT_BUDGETS).reduce((summe, betrag) => summe + betrag, 0);

/** Deutsche Schreibweise mit Tausenderpunkt, z. B. 1000 -> „1.000“. */
export const betragDe = (betrag) => String(betrag).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
