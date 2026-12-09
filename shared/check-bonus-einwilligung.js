/**
 * Einwilligungstexte der Eintragung auf /check/bonus (09.12.2026).
 *
 * Eine Quelle für Formular (src/pages/CheckBonusPage.jsx) und Server
 * (api/check-bonus.js). Die Fassung geht mit jeder Eintragung an den Server und
 * wird mit Zeitpunkt gespeichert. Damit lässt sich nach Art. 7 Abs. 1 DSGVO
 * belegen, welchem Wortlaut jemand zugestimmt hat. Neuer Wortlaut braucht eine
 * neue Fassung; alte Fassungen bleiben hier stehen, solange Nachweise dazu
 * aufbewahrt werden.
 */

export const CHECK_BONUS_FASSUNG = 'check-bonus-v2-2026-12-09';

export const CHECK_BONUS_EINWILLIGUNGEN = Object.freeze({
  'check-bonus-v2-2026-12-09': Object.freeze({
    // Steht unter dem Formular und gilt für jede Eintragung (Knopf „Auswertung
    // anfordern“): Mail 1 mit dem Ergebnis nach bestätigter Adresse.
    eintragung: 'Gleich kommt eine Mail, in der du deine Adresse mit einem Klick bestätigst. Erst danach schicken wir dir etwas.',
    speicherung: 'Wir speichern deinen Vornamen, deine Adresse und die drei Beträge aus dem Rechner. Was du angekreuzt hast, speichern wir nicht. Wir nutzen das nur für deine Auswertung und, wenn du das Häkchen setzt, für die Mails. Mehr dazu in der ',
    // Nur mit gesetztem Häkchen: Mails 2 bis 5.
    serie: 'Ja, schickt mir in den nächsten Tagen vier weitere Mails mit einem Rechenbeispiel und Antworten auf die häufigsten Fragen.',
    widerruf: 'Freiwillig. Abmelden kannst du dich in jeder Mail mit einem Klick.',
  }),
});

export const istBekannteFassung = (fassung) => Object.prototype.hasOwnProperty.call(CHECK_BONUS_EINWILLIGUNGEN, fassung);
