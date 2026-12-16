/**
 * Zielseite /check/bonus und Dankeseite /check/bonus/danke (08.12.2026).
 *
 * Wortlaute: Healio/Marketing/FUNNEL-BAUPLAN-HEALIO-KASSENBOOST-2026-12-08.md,
 * Abschnitt 6.1 (Dankeseite) und 6.5 (drei Überschriften). Die Seite erscheint
 * voraussichtlich nach dem 01.01.2027. IKK-Werte nur nach Fassung A (bis zu
 * 500 Euro), bis 31.12.2026 mit „ab 2027“ (Franks Vorgabe 10.12.2026), siehe
 * shared/check-bonus-ikk-stand.js.
 *
 * Testregel aus dem Bauplan: Zwischen den Fassungen wechselt nur die Überschrift.
 */

import { ikkText } from '../../shared/check-bonus-ikk-stand.js';
import { CHECK_BONUS_EINWILLIGUNGEN, CHECK_BONUS_FASSUNG } from '../../shared/check-bonus-einwilligung.js';

// Wortlaut der Einwilligung aus einer Quelle (Formular und Nachweis auf dem Server).
const EINWILLIGUNG = CHECK_BONUS_EINWILLIGUNGEN[CHECK_BONUS_FASSUNG];

export const CHECK_BONUS = {
  key: 'bonus',
  path: '/check/bonus',
  thankYouPath: '/check/bonus/danke',
  // Darf nur ein fester Seitenschlüssel aus META_PAGE_KEYS sein.
  metaContentName: 'ambulant',
  seoTitle: 'Bonus-Check: Wie viel zahlt deine Kasse mit? | Healio',
  seoDescription: 'Rechne nach, wie viel Zuschuss dein Kassenbonus für deinen Zusatzschutz bei Heilpraktiker und Osteopathie bringt.',
};

// Fassung 1 ist der Standard, ?v=2 und ?v=3 schalten um (nur die Überschrift).
export const CHECK_BONUS_TITEL = {
  1: 'Sie hat ihren Kassenbonus nie abgeholt. Jetzt bezahlt er ihren Zusatzschutz.',
  2: 'Bei der IKK classic laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz.',
  3: 'Du zahlst Heilpraktiker und Osteopathie selbst, obwohl deine Kasse mitzahlen könnte?',
};

// Überschrift 2 nennt die IKK-Zahl; bis 31.12.2026 mit „Ab 2027“ (Stand beim Anzeigen).
export const checkBonusTitel = (fassung, jetzt) => (fassung === 2
  ? ikkText(
    'Ab 2027 bei der IKK classic laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz.',
    CHECK_BONUS_TITEL[2],
    jetzt,
  )
  : CHECK_BONUS_TITEL[fassung]);

export const leseTitelFassung = (search) => {
  const wert = new URLSearchParams(search || '').get('v');
  return wert === '2' || wert === '3' ? Number(wert) : 1;
};

export const CHECK_BONUS_TEXT = {
  lead: 'Kreuze an, was du ohnehin für deine Gesundheit tust. Der Rechner zeigt dir sofort, wie viel Zuschuss das bei der IKK classic für deinen Zusatzschutz bringt.',
  // Pflichtzusatz in Sichtnähe jeder Bonusaussage (Bauplan 6.5, Rote Linie B2C).
  bonusZusatz: 'Wie viel dein Kassenbonus bringt, hängt von deiner Krankenkasse und deinen Aktivitäten ab. Wir rechnen es individuell für dich aus.',
  rechnerKnopf: 'Auswertung per Mail anfordern',
  eintragung: {
    titel: 'Deine Auswertung per Mail',
    text: 'Per Mail bekommst du deine drei Beträge: den möglichen Zuschuss, den Jahresbeitrag im Beispiel und den Geldbonus als Alternative. Dazu kurz, wie der Zusatzschutz funktioniert. Kostenlos und unverbindlich.',
    vorname: 'Vorname',
    email: 'E-Mail-Adresse',
    serie: EINWILLIGUNG.serie,
    serieHinweis: EINWILLIGUNG.widerruf,
    bestaetigung: EINWILLIGUNG.eintragung,
    datenschutzVor: EINWILLIGUNG.speicherung,
    datenschutzLink: 'Datenschutzerklärung',
    knopf: 'Auswertung anfordern',
    fehlerVorname: 'Bitte gib deinen Vornamen ein.',
    fehlerEmail: 'Bitte prüfe deine E-Mail-Adresse.',
    fehlerSenden: 'Das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal oder schreib uns an kundenservice@healio.de.',
  },
  fussnoten: [
    ikkText(
      'Beispielrechnung mit dem Tarif Ambulant 100 der SDK und den Bonuswerten der IKK classic ab 2027. Der Bonus wird nicht bar ausgezahlt, er bezahlt als Zuschuss den Beitrag deines Zusatzschutzes.',
      'Beispielrechnung mit dem Tarif Ambulant 100 der SDK und den Bonuswerten der IKK classic 2027. Der Bonus wird nicht bar ausgezahlt, er bezahlt als Zuschuss den Beitrag deines Zusatzschutzes.',
    ),
  ],
};

// Bauplan 6.1, wortgleich.
export const CHECK_BONUS_DANKE = {
  titelMitName: (vorname) => `Danke, ${vorname}. Deine Auswertung ist unterwegs.`,
  titelOhneName: 'Danke. Deine Auswertung ist unterwegs.',
  // 09.12.2026: an den Double-Opt-in angepasst (vorher: „In ein paar Minuten liegt sie in deinem Postfach. …“).
  text: 'Bestätige zuerst deine Adresse über den Link in der Mail, die gerade kommt. Danach liegt deine Auswertung in ein paar Minuten in deinem Postfach. Schau auch im Spam-Ordner nach, falls nichts auftaucht.',
  schrittTitel: 'Dein nächster Schritt',
  schrittText: 'Lass uns 45 Minuten draufschauen. Wir rechnen mit dir, welcher Schutz zu dir passt und wie viel davon deine Kasse mitbezahlt.',
  terminKnopf: 'Termin wählen',
  aufgabeTitel: 'Kleine Aufgabe bis dahin',
  aufgabeText: 'Öffne die App deiner Krankenkasse und schau nach, wie viel Bonus du dieses Jahr schon gesammelt hast. Mit dieser Zahl rechnen wir im Gespräch.',
  selbstTitel: 'Lieber gleich selbst?',
  selbstText: 'Du kannst deinen Beitrag auch direkt berechnen und online abschließen.',
  abschliessenKnopf: 'Jetzt abschließen',
};

// Zweite Fassung der Danke-Seite nach der Anforderung: vor der Bestätigung nur eine Aufgabe,
// keine Knöpfe zu Termin und Abschluss. Schalter AUS: Seite bleibt exakt wie freigegeben (Bauplan 6.1).
// wartet auf Franks Entscheidung, Funnel-Bauplan 6.1
export const CHECK_BONUS_DANKE_BESTAETIGEN_ZUERST = false;

export const CHECK_BONUS_DANKE_BESTAETIGEN = {
  titel: 'Bitte bestätige deine E-Mail-Adresse',
  seoTitel: 'Bitte bestätige deine E-Mail-Adresse | Healio',
  aufgabe: 'Öffne die Mail von Frank Steinfurt. Klicke auf den Link und bestätige deine Adresse anschließend auf der Seite.',
};

// Endkunden-Terminseite (Gedächtnis feedback_terminlink_immer.md, Ergänzung 04.11.2026).
// utm_source=healio kennzeichnet den Weg innerhalb von healio.de (src/lib/campaign-landing.js).
export const CHECK_BONUS_TERMIN_PFAD = '/terminvereinbarung?utm_source=healio&utm_medium=dankeseite&utm_campaign=check-bonus&utm_content=danke_termin';

// Seiten nach dem Link in der Bestätigungsmail und nach der Abmeldung (09.12.2026).
export const CHECK_BONUS_BESTAETIGT = {
  path: '/check/bonus/bestaetigt',
  // Tab-Titel und Überschrift folgen dem Zustand: vorher „Adresse bestätigen“, erst nach Erfolg „Adresse bestätigt“.
  bereitTitel: 'Adresse bestätigen.',
  bereitText: 'Ein Klick noch, dann schicken wir dir deine Auswertung.',
  knopf: 'Adresse bestätigen',
  ladenTitel: 'Einen Moment, wir bestätigen deine Adresse.',
  titel: 'Adresse bestätigt.',
  seoTitelVorher: 'Adresse bestätigen | Healio',
  seoTitelErfolg: 'Adresse bestätigt | Healio',
  seoTitelUngueltig: 'Link gilt nicht mehr | Healio',
  seoTitelFehler: 'Das hat nicht geklappt | Healio',
  text: 'Danke. Deine Auswertung ist jetzt unterwegs und liegt gleich in deinem Postfach.',
  schonTitel: 'Deine Adresse ist schon bestätigt.',
  schonText: 'Deine Auswertung ist bereits unterwegs. Schau auch im Spam-Ordner nach, falls du sie nicht findest.',
  schrittTitel: 'Dein nächster Schritt',
  schrittText: 'Lass uns 45 Minuten draufschauen. Wir rechnen mit dir, welcher Schutz zu dir passt und wie viel davon deine Kasse mitbezahlt.',
  terminKnopf: 'Termin wählen',
  ungueltigTitel: 'Dieser Link gilt nicht mehr.',
  ungueltigText: 'Der Link gilt nach 48 Stunden nicht mehr und lässt sich nur einmal benutzen. Gib deine Angaben im Bonus-Check einfach noch einmal ein, dann schicken wir dir einen neuen Link.',
  ungueltigKnopf: 'Zurück zum Bonus-Check',
  fehlerTitel: 'Das hat gerade nicht geklappt.',
  fehlerText: 'Bitte versuch es in ein paar Minuten noch einmal oder schreib uns an kundenservice@healio.de.',
};

export const CHECK_BONUS_ABGEMELDET = {
  path: '/check/bonus/abmelden',
  bereitTitel: 'Von den Mails abmelden?',
  bereitText: 'Danach bekommst du aus dieser Reihe keine Mail mehr von uns.',
  knopf: 'Jetzt abmelden',
  ladenTitel: 'Einen Moment, wir melden dich ab.',
  titel: 'Du bist abgemeldet.',
  text: 'Aus dieser Reihe bekommst du keine Mail mehr von uns.',
  rueckmeldungTitel: 'Magst du uns sagen, warum?',
  rueckmeldungText: 'Wir sind überzeugt, dass ein Zusatzschutz mit Kassenbonus vielen hilft. Wenn etwas nicht gepasst hat, lernen wir gern daraus. Schreib uns einfach eine Zeile. Keine Rückmeldung ist auch völlig in Ordnung.',
  rueckmeldungKnopf: 'Rückmeldung schreiben',
  rueckmeldungMail: 'mailto:kundenservice@healio.de?subject=R%C3%BCckmeldung%20zum%20Bonus-Check',
  fehlerTitel: 'Das hat gerade nicht geklappt.',
  fehlerText: 'Schreib uns kurz an kundenservice@healio.de, dann tragen wir dich von Hand aus.',
};
