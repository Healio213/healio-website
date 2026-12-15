/**
 * Ratgeber ab dem IKK-Bonusjahr 2027.
 *
 * Bis 31.12.2026 bleiben die Artikel unverändert (Dreiklang 810 / 400 bis 700 /
 * 1.155 EUR als Werte 2026; Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: Ratgeber und Blog
 * schalten erst am 01.01.2027 per Datum um). Ab 01.01.2027 ersetzen
 * RatgeberArtikelPage und das FAQ-Schema in scripts/seo-routes.mjs je Artikel die hier gelisteten Sätze durch die Fassung
 * nach dem 81. Satzungsnachtrag (Zuschuss höchstens 500 EUR im Jahr), ohne
 * dass die Artikeldateien angefasst werden.
 *
 * Regeln für die Paare [alt, neu]:
 * - alt ist ein wörtlicher Ausschnitt aus genau einem Textfeld des Artikels
 *   (auch geschützte Leerzeichen genau übernehmen). Ändert jemand den Artikel,
 *   schlägt scripts/check-ikk-bonus-2027-contract.mjs fehl, statt dass die
 *   Ersetzung still ins Leere läuft.
 * - Titel, Beschreibung und Slug nicht ersetzen: Sie stehen im erzeugten
 *   Register und in der Sitemap.
 * - Wortlaut nach Variante A aus Healio/IKK-BONUS-UMSTELLUNG-2027.md.
 */

import { istIkkBonus2027 } from '../lib/ikkBonusStand.js';

export const IKK_BONUS_2027_RATGEBER = {
  'aok-zahnzusatzversicherung': [
    [
      'Die IKK classic zahlt ihren Bonus laut Satzung wahlweise in dreifacher Höhe als Zuschuss, bis zu 810 EUR Zuschusswert im Jahr, in der breiten Masse sind es 400 bis 700 EUR, jeweils höchstens bis zu den nachgewiesenen Kosten.',
      'Die IKK classic zahlt ihren Bonus laut Satzung wahlweise in dreifacher Höhe als Zuschuss, im Jahr höchstens 500 EUR, in der Regel sind es 400 bis 500 EUR, jeweils höchstens bis zu den nachgewiesenen Kosten.',
    ],
  ],
  'baby-geplant-zusatzversicherung': [
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Höchstwerte. Realistisch liegen aktive Versicherte in der breiten Masse bei 400 bis 700 EUR im Jahr.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, in der Regel liegen aktive Versicherte bei 400 bis 500 EUR. In der Schwangerschaft bringt allein die vollständige Mutterschaftsvorsorge 300 EUR Zuschuss, mit wenigen weiteren Maßnahmen ist der Höchstbetrag erreicht.',
    ],
  ],
  'babybonus-krankenkasse': [
    [
      'Bonus je gesetzlicher Mutterschaftsvorsorge 10 EUR, als Zuschuss zu einer Zusatzversicherung 30 EUR.',
      'Bonus für die vollständige Mutterschaftsvorsorge pauschal 100 EUR, als Zuschuss zu einer Zusatzversicherung 300 EUR, insgesamt höchstens 500 EUR Zuschuss im Jahr.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, weil jede gesetzliche Vorsorge einzeln zählt, beides theoretische Werte. In der breiten Masse sind realistisch 400 bis 700 EUR zu erwarten, das ist unsere Einschätzung aus der Beratung und ausdrücklich keine Belegzahl.',
      'Bei der IKK classic zahlt die Kasse laut Satzung als Zuschuss bis zu 500 EUR im Jahr. In der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge allein 300 EUR Zuschuss, und mit wenigen weiteren Maßnahmen ist der Höchstbetrag erreicht. In der Regel sind 400 bis 500 EUR zu erwarten, das ist unsere Einschätzung aus der Beratung und ausdrücklich keine Belegzahl.',
    ],
    [
      'Je gesetzlicher Mutterschaftsvorsorge nennt die Satzung 10 EUR, als Zuschuss zu einer Zusatzversicherung dreifach, also 30 EUR. Eine Höchstzahl von Untersuchungen nennt die Satzung nicht, die Zahl richtet sich nach dem Verlauf der Schwangerschaft. Der Zuschuss wird höchstens bis zur Höhe der nachgewiesenen Beiträge gezahlt.',
      'Für die vollständige Mutterschaftsvorsorge nennt die Satzung ab 2027 eine Pauschale von 100 EUR, als Zuschuss zu einer Zusatzversicherung dreifach, also 300 EUR. Auf eine Höchstzahl von Untersuchungen kommt es nicht mehr an, die Zahl richtet sich nach dem Verlauf der Schwangerschaft. Der Zuschuss wird höchstens bis zur Höhe der nachgewiesenen Beiträge gezahlt und beträgt zusammen mit allen anderen Maßnahmen höchstens 500 EUR im Jahr.',
    ],
    [
      'Die Musterrechnung zeigt, was eine Schwangere bei der IKK classic mit zehn Vorsorgeuntersuchungen erreicht und was daraus für den Zusatzschutz werden kann.',
      'Die Musterrechnung zeigt, was eine Schwangere bei der IKK classic mit der vollständigen Mutterschaftsvorsorge erreicht und was daraus für den Zusatzschutz werden kann.',
    ],
    [
      'Gerechnet mit der IKK classic nach Satzung Stand 01.08.2026: 10 EUR je gesetzlicher Vorsorge, als Zuschuss zum Beitrag einer Zusatzversicherung 30 EUR. Für das Kind zählt sein eigener Bonus, je U-Untersuchung ebenfalls 10 EUR, als Zuschuss 30 EUR. Annahme: zehn Vorsorgeuntersuchungen, die Satzung nennt keine Höchstzahl. Der Zuschuss wird höchstens bis zur Höhe der nachgewiesenen Beiträge gezahlt.',
      'Gerechnet mit der IKK classic nach dem 81. Satzungsnachtrag, gültig ab 01.01.2027: 100 EUR pauschal für die vollständige Mutterschaftsvorsorge, als Zuschuss zum Beitrag einer Zusatzversicherung 300 EUR. Für das Kind zählt sein eigener Bonus, je U-Untersuchung 10 EUR, als Zuschuss 30 EUR. Annahme: die Mutterschaftsvorsorge wird vollständig wahrgenommen. Der Zuschuss ist auf 500 EUR im Jahr begrenzt und wird höchstens bis zur Höhe der nachgewiesenen Beiträge gezahlt.',
    ],
    [
      'Vorsorge in der Schwangerschaft, zehn Untersuchungen (Annahme)',
      'Vorsorge in der Schwangerschaft, vollständige Mutterschaftsvorsorge (Annahme)',
    ],
    [
      'einfacher Bonuswert 100 EUR (10 mal 10 EUR), der dreifache Zuschuss bleibt ungenutzt',
      'einfacher Bonuswert 100 EUR (Pauschale), der dreifache Zuschuss bleibt ungenutzt',
    ],
    [
      'Zuschusswert 300 EUR (10 mal 30 EUR) für den Beitrag deiner Zusatzversicherung, höchstens bis zum nachgewiesenen Beitrag',
      'Zuschusswert 300 EUR (3 mal 100 EUR) für den Beitrag deiner Zusatzversicherung, höchstens bis zum nachgewiesenen Beitrag',
    ],
    [
      'Eigene Rechnung: 10 mal 10 EUR, 10 mal 30 EUR, 2 mal 30 EUR, 3,20 EUR mal 12 Monate. Bonus und Rufbereitschaft nach der Satzung der IKK classic, Stand 01.08.2026, Infoblatt Kennziffer 09 und §§ 34c, 34g, 34h, Werte der U-Untersuchungen nach KassenBoost.',
      'Eigene Rechnung: 1 mal 100 EUR, 3 mal 100 EUR, 2 mal 30 EUR, 3,20 EUR mal 12 Monate. Bonus nach § 34 der Satzung der IKK classic in der Fassung des 81. Nachtrags, Rufbereitschaft nach der Satzung der IKK classic, Stand 01.08.2026, §§ 34c, 34g, 34h, Werte der U-Untersuchungen nach KassenBoost.',
    ],
    [
      'Bei der IKK classic sind die 1.155 EUR in der Schwangerschaft ein theoretischer Rechenwert, realistisch 400 bis 700 EUR im Jahr, und das ist eine Einschätzung aus der Beratung.',
      'Bei der IKK classic liegt der Höchstbetrag für den Zuschuss bei 500 EUR im Jahr, in der Regel sind 400 bis 500 EUR realistisch, und das ist eine Einschätzung aus der Beratung.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Werte; in der breiten Masse sind realistisch 400 bis 700 EUR zu erwarten, das ist eine Einschätzung aus der Beratung, und gegengerechnet wird der Zusatzbeitrag der Kasse.',
      'Bei der IKK classic zahlt die Kasse laut Satzung als Zuschuss bis zu 500 EUR im Jahr, Schwangere erreichen allein mit der vollständigen Mutterschaftsvorsorge schon 300 EUR; in der Regel sind 400 bis 500 EUR zu erwarten, das ist eine Einschätzung aus der Beratung, und gegengerechnet wird der Zusatzbeitrag der Kasse.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Werte. In der breiten Masse sind realistisch 400 bis 700 EUR zu erwarten, so unsere Einschätzung aus der Beratung, keine Belegzahl. Je gesetzlicher Vorsorge nennt die Satzung 10 EUR, als Zuschuss 30 EUR.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich. In der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge als Pauschale von 100 EUR Geldbonus allein 300 EUR Zuschuss, mit wenigen weiteren Maßnahmen ist der Höchstbetrag erreicht. In der Regel sind 400 bis 500 EUR zu erwarten, so unsere Einschätzung aus der Beratung, keine Belegzahl.',
    ],
    [
      'Bei der IKK classic ist der Zuschuss dreimal so hoch wie der einfache Bonus.',
      'Bei der IKK classic ist der Zuschuss dreimal so hoch wie der einfache Bonus, aber auf höchstens 500 EUR im Jahr begrenzt.',
    ],
    ['400 bis 700 EUR', '400 bis 500 EUR'],
  ],
  'barmer-zahnzusatzversicherung': [
    [
      'Die IKK classic zahlt ihren Bonus laut Satzung wahlweise in dreifacher Höhe als Zuschuss, bis zu 810 EUR Zuschusswert im Jahr, in der Schwangerschaft bis zu 1.155 EUR. In der breiten Masse sind es 400 bis 700 EUR, jeweils höchstens bis zu den nachgewiesenen Kosten.',
      'Die IKK classic zahlt ihren Bonus laut Satzung wahlweise in dreifacher Höhe als Zuschuss, höchstens 500 EUR im Jahr. In der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge allein 300 EUR, sonst sind es in der Regel 400 bis 500 EUR, jeweils höchstens bis zu den nachgewiesenen Kosten.',
    ],
  ],
  'bkk-firmus-bonusprogramm-2026': [
    [
      'In einem passenden Maßnahmenmodell sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr ohne Schwangerschaft möglich. Healio nennt dafür realistisch 400 bis 700 EUR als Planungsorientierung. Das setzt ausreichend anerkannte eigene Kosten voraus und ist kein Anspruch jedes Versicherten. In § 34 der IKK-Satzung werden die einzelnen Maßnahmen und der dreifache Zuschuss geregelt; 810 EUR sind keine pauschale Satzungsobergrenze.',
      'In einem passenden Maßnahmenmodell sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich. Healio nennt dafür in der Regel 400 bis 500 EUR als Planungsorientierung. Das setzt ausreichend anerkannte eigene Kosten voraus und ist kein Anspruch jedes Versicherten. In § 34 der IKK-Satzung werden die einzelnen Maßnahmen, der dreifache Zuschuss und ab 2027 die Obergrenze von 500 EUR je Kalenderjahr geregelt.',
    ],
    [
      'IKK-§ 34 Abs. 2, 7 und 8: 2 × 10 EUR + 3 × 5 EUR ergeben 35 EUR Berechnungsbasis und dreifach 105 EUR Zuschuss. Vier weitere anerkannte Maßnahmen × 25 EUR ergeben insgesamt 135 EUR Basis und dreifach 405 EUR.',
      'IKK-§ 34 Abs. 2, 7 und 8 in der Fassung des 81. Nachtrags: 2 × 10 EUR + 3 × 10 EUR ergeben 50 EUR Berechnungsbasis und dreifach 150 EUR Zuschuss. Vier weitere anerkannte Maßnahmen × 25 EUR ergeben insgesamt 150 EUR Basis und dreifach 450 EUR, unter dem Höchstbetrag von 500 EUR.',
    ],
    ['105 EUR nutzbarer Zuschuss', '150 EUR nutzbarer Zuschuss'],
    ['405 EUR nutzbarer Zuschuss', '450 EUR nutzbarer Zuschuss'],
    ['minus 295,70 EUR', 'minus 250,70 EUR'],
    ['plus 4,30 EUR', 'plus 49,30 EUR'],
  ],
  'bonusheft-zahnarzt': [
    [
      'Dort sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der breiten Masse sind es 400 bis 700 EUR, jeweils als Zuschuss zum Beitrag deiner Zusatzversicherung.',
      'Dort sind laut Satzung bis zu 500 EUR im Jahr möglich, in der Regel sind es 400 bis 500 EUR, jeweils als Zuschuss zum Beitrag deiner Zusatzversicherung.',
    ],
  ],
  'bonusprogramm-krankenkasse': [
    [
      'Bei der IKK classic sind im passenden Maßnahmenmodell laut Satzung bis zu 810 EUR Zuschusswert im Jahr ohne Schwangerschaft möglich, wenn die passenden Maßnahmen ausgeschöpft werden und anerkannte eigene Kosten vorliegen. Healio nennt realistisch 400 bis 700 EUR als Planungsorientierung, keinen Anspruch jedes Versicherten. § 34 enthält einzelne Maßnahmewerte und den dreifachen Zuschuss, keine pauschale 810-EUR-Grenze.',
      'Bei der IKK classic sind im passenden Maßnahmenmodell laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, wenn die passenden Maßnahmen zusammenkommen und anerkannte eigene Kosten vorliegen. Healio nennt in der Regel 400 bis 500 EUR als Planungsorientierung, keinen Anspruch jedes Versicherten. § 34 enthält einzelne Maßnahmewerte, den dreifachen Zuschuss und ab 2027 die Obergrenze von 500 EUR je Kalenderjahr.',
    ],
    [
      'Angenommene 405 EUR nutzbarer IKK-Zuschuss abzüglich 350,70 EUR und eines alternativen firmus-Bonus von 50 EUR ergeben nur 4,30 EUR Unterschied zugunsten der IKK.',
      'Angenommene 450 EUR nutzbarer IKK-Zuschuss abzüglich 350,70 EUR und eines alternativen firmus-Bonus von 50 EUR ergeben 49,30 EUR Unterschied zugunsten der IKK.',
    ],
    [
      'IKK-Zuschuss aus anerkannter Basis, höchstens eigene Kosten',
      'IKK-Zuschuss aus anerkannter Basis, höchstens eigene Kosten und 500 EUR im Jahr',
    ],
    [
      'Bei der IKK classic ist er dreimal so hoch wie die anerkannte Berechnungsbasis, bei TK und Barmer doppelt.',
      'Bei der IKK classic ist er dreimal so hoch wie die anerkannte Berechnungsbasis, ab 2027 höchstens 500 EUR im Jahr, bei TK und Barmer doppelt.',
    ],
    [
      'Dreifacher Wert der nach § 34 anerkannten Berechnungsbasis; einzelne Maßnahmen haben eigene Bedingungen.',
      'Dreifacher Wert der nach § 34 anerkannten Berechnungsbasis, ab 2027 höchstens 500 EUR im Jahr; einzelne Maßnahmen haben eigene Bedingungen.',
    ],
  ],
  'familienzimmer-krankenhaus': [
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Höchstwerte. Realistisch liegen aktive Versicherte in der breiten Masse bei 400 bis 700 EUR im Jahr.',
      'Bei der IKK classic gilt laut Satzung ein Höchstbetrag von 500 EUR Zuschuss im Jahr, aktive Versicherte liegen in der Regel bei 400 bis 500 EUR. Wer schwanger ist, kommt mit der vollständigen Mutterschaftsvorsorge allein auf 300 EUR Zuschuss.',
    ],
  ],
  'hebamme-kosten-krankenkasse': [
    [
      'Bei der IKK classic zählt jede gesetzliche Mutterschaftsvorsorge einzeln (Nr. 09), je 10 EUR Geldbonus oder 30 EUR Zuschusswert. Die Rückbildungsgymnastik bringt 25 EUR Geldbonus oder 75 EUR Zuschusswert (Nr. 44). In der breiten Masse liegen aktive Versicherte bei 400 bis 700 EUR im Jahr.',
      'Bei der IKK classic zählt die vollständige Mutterschaftsvorsorge (Nr. 09) pauschal mit 100 EUR Geldbonus oder 300 EUR Zuschuss. Die Rückbildungsgymnastik bringt 25 EUR Geldbonus oder 75 EUR Zuschuss (Nr. 44). Der Zuschuss ist auf 500 EUR im Jahr begrenzt, aktive Versicherte liegen in der Regel bei 400 bis 500 EUR.',
    ],
  ],
  'heilpraktiker-kosten': [
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR; das sind theoretische Höchstwerte. In der breiten Masse kommen nach unserer Einschätzung aus der Beratung 400 bis 700 EUR zusammen.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich. In der Regel kommen nach unserer Einschätzung aus der Beratung 400 bis 500 EUR zusammen, in der Schwangerschaft bringt schon die vollständige Mutterschaftsvorsorge 300 EUR.',
    ],
    [
      'Zuschusswerte nach Satzung und Infoblatt der IKK classic zum Bonusjahr 2026 (Zuschuss in dreifacher Höhe des Bonus, höchstens die nachgewiesenen Kosten).',
      'Zuschusswerte nach der Satzung der IKK classic in der Fassung des 81. Nachtrags, gültig ab 01.01.2027 (Zuschuss in dreifacher Höhe des Bonus, höchstens 500 EUR im Jahr und höchstens die nachgewiesenen Kosten).',
    ],
    ['105 EUR Zuschuss', '150 EUR Zuschuss'],
    ['405 EUR', '450 EUR'],
  ],
  'heilpraktiker-zusatzversicherung': [
    ['ergeben als Zuschuss 405 EUR im Jahr', 'ergeben als Zuschuss 450 EUR im Jahr'],
    [
      'Der Zuschuss kann ihn in diesem Fall ganz tragen, erstattet wird aber höchstens der gezahlte Beitrag.',
      'Der Zuschuss, laut Satzung auf 500 EUR im Jahr begrenzt, kann ihn in diesem Fall ganz tragen, erstattet wird aber höchstens der gezahlte Beitrag.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR. Das sind Höchstwerte. In der breiten Masse kommen nach unserer Erfahrung aus der Beratung 400 bis 700 EUR zusammen.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, das ist der Höchstwert. In der Regel kommen nach unserer Erfahrung aus der Beratung 400 bis 500 EUR zusammen. Wer schwanger ist, erreicht mit der vollständigen Mutterschaftsvorsorge allein schon 300 EUR.',
    ],
  ],
  'homoeopathie-krankenkasse-2027': [
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, das sind theoretische Höchstwerte. In der breiten Masse sind 400 bis 700 EUR realistisch.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, in der Regel sind 400 bis 500 EUR realistisch, in der Schwangerschaft bringt allein die vollständige Mutterschaftsvorsorge 300 EUR.',
    ],
  ],
  'ikk-classic-bonusprogramm-2026': [
    // Kurzantwort, Einstieg und Kurz gesagt
    [
      'Er beträgt das Dreifache des Bonusbetrags, höchstens aber deine nachgewiesenen Kosten.',
      'Er beträgt das Dreifache des Bonusbetrags, höchstens aber deine nachgewiesenen Kosten und 500 EUR im Jahr.',
    ],
    [
      'Die IKK classic zahlt für Vorsorge, Impfungen und Sport einen Geldbonus schon ab der ersten anerkannten Maßnahme,',
      'Ab dem Bonusjahr 2027 gilt laut 81. Satzungsnachtrag: höchstens 500 EUR Zuschuss im Jahr, Zahnvorsorge und Impfung bringen je 10 EUR Geldbonus, die vollständige Mutterschaftsvorsorge pauschal 100 EUR. Die Werte auf dieser Seite gelten ab dem Bonusjahr 2027; den Antrag für das Bonusjahr 2026 stellst du bis zum 31.03.2027. Die IKK classic zahlt für Vorsorge, Impfungen und Sport einen Geldbonus schon ab der ersten anerkannten Maßnahme,',
    ],
    [
      'Vorsorge und Zahnkontrollen bringen 5 bis 10 EUR je Position, Kurse, Studio, Verein und Statuswerte je 25 EUR.',
      'Vorsorge, Zahnkontrollen und Impfungen bringen 10 EUR je Position, die vollständige Mutterschaftsvorsorge pauschal 100 EUR, Kurse, Studio, Verein und Statuswerte je 25 EUR.',
    ],
    ['Gedeckelt auf deine echten Kosten.', 'Gedeckelt auf deine echten Kosten und auf 500 EUR im Jahr.'],
    [
      'Laut Satzung sind bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Werte.',
      'Laut Satzung sind bis zu 500 EUR Zuschuss im Jahr möglich, in der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge allein 300 EUR.',
    ],
    [
      'Nach unserer Einschätzung aus der Beratung, ausdrücklich keine Belegzahl, kommen in der breiten Masse 400 bis 700 EUR zusammen; belegt durchgerechnet sind 105, 405 und 810 EUR. Wer als Modellfall wirklich jede für ihn geltende Vorsorge in einem Jahr mitnimmt und dazu vier Aktivitäten plus zwei Abzeichen nachweist, kommt auf 810 EUR.',
      'Nach unserer Einschätzung aus der Beratung, ausdrücklich keine Belegzahl, kommen in der Regel 400 bis 500 EUR zusammen; durchgerechnet sind 150, 450 und 500 EUR. Wer als Modellfall wirklich jede für ihn geltende Vorsorge in einem Jahr mitnimmt und dazu vier Aktivitäten plus zwei Abzeichen nachweist, erreicht mit 500 EUR den Höchstbetrag.',
    ],
    ['Frist 31.03.2027,', 'Frist 31.03.2028,'],
    // Funktionsweise
    ['Wie funktioniert das IKK classic Bonusprogramm 2026?', 'Wie funktioniert das IKK classic Bonusprogramm 2027?'],
    [
      'Du sammelst im Kalenderjahr 2026 Vorsorgeuntersuchungen',
      'Du sammelst im Kalenderjahr 2027 Vorsorgeuntersuchungen',
    ],
    [
      'oder den zweckgebundenen Zuschuss in dreifacher Höhe. Beides zusammen geht nicht. Jede Maßnahme muss zwischen dem 01.01.2026 und dem 31.12.2026 stattfinden, der vollständige Antrag muss bis zum 31.03.2027 vorliegen',
      'oder den zweckgebundenen Zuschuss in dreifacher Höhe, höchstens 500 EUR im Jahr. Beides zusammen geht nicht. Jede Maßnahme muss zwischen dem 01.01.2027 und dem 31.12.2027 stattfinden, der vollständige Antrag muss bis zum 31.03.2028 vorliegen',
    ],
    // Antrag und Bonusheft
    ['Teilnahmebedingungen zum Bonusjahr 2026 stellt die IKK classic', 'Teilnahmebedingungen stellt die IKK classic'],
    ['das Infoblatt und die Teilnahmebedingungen 2026.', 'das Infoblatt und die Teilnahmebedingungen.'],
    // Positionen
    ['Welche Positionen sind 2026 bonusfähig?', 'Welche Positionen sind 2027 bonusfähig?'],
    ['Bonusfähige Positionen der IKK classic 2026', 'Bonusfähige Positionen der IKK classic 2027'],
    [
      'Mutterschaftsvorsorge (09)',
      'Mutterschaftsvorsorge (09): bis 2026 je Untersuchung (Werte rechts), ab 2027 die vollständige Vorsorge pauschal mit 100 EUR Geldbonus und 300 EUR Zuschuss',
    ],
    ['je 5 EUR', 'je 10 EUR'],
    ['je 15 EUR', 'je 30 EUR'],
    [
      'Sportabzeichen, Leistungsabzeichen, BMI, Blutdruck (50 bis 53)',
      'Sportabzeichen (mit regelmäßiger qualitätsgesicherter Vorbereitung), Leistungsabzeichen, BMI, Blutdruck (50 bis 53)',
    ],
    [
      'Zwei Regeln entscheiden über die Summe. Nur die Nummern 01, 09, 26 und 27 sind mehrfach im selben Jahr nachweisbar, alle anderen zählen einmal je Teilnahmezeitraum.',
      'Drei Regeln entscheiden über die Summe. Nur die Nummern 01, 26 und 27 sind mehrfach im selben Jahr nachweisbar, die vollständige Mutterschaftsvorsorge (09) zählt einmal pauschal, alle anderen zählen einmal je Teilnahmezeitraum. Der Zuschuss ist außerdem auf 500 EUR im Jahr begrenzt.',
    ],
    [
      'Einen Nichtraucher-Status bonifiziert die IKK classic 2026 nicht',
      'Einen Nichtraucher-Status bonifiziert die IKK classic nicht',
    ],
    // Dreifacher Zuschuss
    [
      'Der Satzungswortlaut ist klar: Der Zuschuss beträgt das Dreifache der berechneten Bonuszahlung, und bei Kosten unterhalb dieses Zuschusses werden maximal die tatsächlichen Aufwendungen erstattet.',
      'Der Satzungswortlaut ist klar: Der Zuschuss beträgt das Dreifache der berechneten Bonuszahlung, ausgezahlt wird er maximal bis zur Höhe der nachgewiesenen Kosten und höchstens bis zu 500 EUR je Teilnahmezeitraum, also je Kalenderjahr.',
    ],
    ['Bedingung ist, dass du im Jahr 2026 selbst', 'Bedingung ist, dass du im Jahr 2027 selbst'],
    // Realistische Beispiele
    [
      'Belegbar sind drei durchgerechnete Stufen. Die vierte Zeile ist keine Erfahrung, sondern die rechnerische Obergrenze aus der Satzung:',
      'Durchgerechnet sind vier Stufen nach den Werten ab 2027. In den beiden letzten Zeilen greift der Höchstbetrag von 500 EUR aus dem 81. Satzungsnachtrag:',
    ],
    [
      'Satzungs-Top-Szenario mit Schwangerschaftsvorsorge (rechnerische Obergrenze, nicht belegt)',
      'Schwangerschaft mit vollständiger Mutterschaftsvorsorge und allen übrigen Positionen',
    ],
    [
      'Das Satzungs-Top-Szenario von bis zu 1.155 EUR setzt voraus, dass wirklich jede Position zusammenkommt, einschließlich der Schwangerschaftsvorsorgen. Das erreicht kaum jemand, deshalb ist es ein theoretischer Wert. Unsere Einschätzung aus der Beratung, ausdrücklich keine Belegzahl: In der breiten Masse landen aktive Versicherte beim Zuschusswert zwischen 400 und 700 EUR im Jahr, also zwischen dem sportlichen und dem voll ausgeschöpften Szenario.',
      'Den Höchstbetrag von 500 EUR erreichst du, wenn viele Positionen zusammenkommen, in der Schwangerschaft schon mit wenigen, weil die vollständige Mutterschaftsvorsorge allein 300 EUR Zuschuss bringt. Darüber hinaus zahlt die IKK classic nichts mehr, auch wenn rechnerisch mehr zusammenkäme. Unsere Einschätzung aus der Beratung, ausdrücklich keine Belegzahl: In der Regel landen aktive Versicherte beim Zuschuss zwischen 400 und 500 EUR im Jahr, also in der Nähe des sportlichen Szenarios und des Höchstbetrags.',
    ],
    // Schwangerschaft
    [
      'Warum in der Schwangerschaft besonders viele Positionen zusammenkommen',
      'Warum in der Schwangerschaft der Höchstbetrag besonders schnell erreicht ist',
    ],
    [
      'In der Schwangerschaft kommen mehr bonusfähige Positionen zusammen als sonst, weil jede Mutterschaftsvorsorge bei der IKK classic einzeln zählt. Wie viele davon anerkannt werden, nennt die IKK classic in keinem öffentlichen Dokument; der Satzungswert von 1.155 EUR bleibt deshalb auch hier ein theoretischer Rechenwert. Wer schwanger ist, ohnehin zu jeder Vorsorge geht und Zahnarzt, Impfschutz, Sport und Statuswerte mitnimmt, kommt dem Wert näher als andere.',
      'In der Schwangerschaft kommt mehr zusammen als sonst, weil die vollständige Mutterschaftsvorsorge bei der IKK classic pauschal mit 100 EUR Geldbonus zählt, als Zuschuss 300 EUR. Wer schwanger ist, ohnehin zu jeder Vorsorge geht und Zahnarzt, Impfschutz, Sport und Statuswerte mitnimmt, erreicht damit den Höchstbetrag von 500 EUR im Jahr.',
    ],
    // Gegenrechnung
    [
      '810 EUR: lohnt deutlich, wieder nur bis zur Höhe der nachgewiesenen Kosten.',
      '500 EUR, der Höchstbetrag: lohnt deutlich, wieder nur bis zur Höhe der nachgewiesenen Kosten.',
    ],
    // FAQ, Handlungsaufforderung, Fußnote
    ['Bis wann muss ich das Bonusheft 2026 abgeben?', 'Bis wann muss ich das Bonusheft 2027 abgeben?'],
    [
      'Der vollständige Bonusantrag für 2026 muss bis zum 31.03.2027 bei der IKK classic sein. Jede Maßnahme und jede Ausgabe muss ins Kalenderjahr 2026 fallen.',
      'Der vollständige Bonusantrag für 2027 muss bis zum 31.03.2028 bei der IKK classic sein, der für 2026 noch bis zum 31.03.2027. Jede Maßnahme und jede Ausgabe muss ins Kalenderjahr fallen, für das du den Antrag stellst.',
    ],
    [
      'den dreifachen Zuschuss, der höchstens deine nachgewiesenen Kosten erstattet.',
      'den dreifachen Zuschuss, der höchstens deine nachgewiesenen Kosten und höchstens 500 EUR im Jahr erstattet.',
    ],
    [
      'Ausgezahlt wird höchstens der nachgewiesene Betrag.',
      'Ausgezahlt wird höchstens der nachgewiesene Betrag, im Jahr aber nicht mehr als 500 EUR.',
    ],
    [
      'der Zuschuss läuft in dreifacher Höhe, gedeckelt auf das, was du wirklich gezahlt hast.',
      'der Zuschuss läuft in dreifacher Höhe, gedeckelt auf das, was du wirklich gezahlt hast, und auf 500 EUR im Jahr.',
    ],
    [
      'Angaben nach Satzung, Teilnahmebedingungen und Infoblatt der IKK classic zum Bonusjahr 2026, maßgeblich',
      'Angaben nach Satzung einschließlich 81. Nachtrag, Teilnahmebedingungen und Infoblatt der IKK classic, maßgeblich',
    ],
    // Einzelwerte in Tabellen und Beispielen, zuletzt, damit sie keine längeren Sätze zerschneiden
    ['135 EUR', '150 EUR'],
    ['35 EUR', '50 EUR'],
    ['105 EUR', '150 EUR'],
    ['405 EUR', '450 EUR'],
    ['270 EUR', '280 EUR'],
    ['810 EUR', '500 EUR (Höchstbetrag)'],
    ['1.155 EUR', '500 EUR (Höchstbetrag)'],
  ],
  'krankenhauszusatzversicherung-senioren': [
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der breiten Masse sind es 400 bis 700 EUR, höchstens bis zur Höhe deines nachgewiesenen Beitrags.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, in der Regel sind es 400 bis 500 EUR, höchstens bis zur Höhe deines nachgewiesenen Beitrags.',
    ],
  ],
  'krankenkassen-bonus-zusatzversicherung': [
    [
      'Laut Satzung sind bis zu 810 Euro im Jahr möglich, in der Schwangerschaft bis zu 1.155 Euro, beides theoretische Werte. In der breiten Masse kommen 400 bis 700 Euro zusammen.',
      'Laut Satzung sind bis zu 500 Euro Zuschuss im Jahr möglich, in der Schwangerschaft bringt allein die vollständige Mutterschaftsvorsorge 300 Euro. In der Regel kommen 400 bis 500 Euro zusammen.',
    ],
  ],
  'schwanger-zusatzversicherung': [
    [
      'Genau in dieser Phase liegt der Kassenbonus so hoch wie in kaum einer anderen Lebenslage, weil jede Mutterschaftsvorsorge einzeln zählt.',
      'Genau in dieser Phase ist der Kassenbonus so schnell beisammen wie in kaum einer anderen Lebenslage, weil die vollständige Mutterschaftsvorsorge allein 300 EUR Zuschuss bringt.',
    ],
    [
      'Laut Satzung der IKK classic sind in der Schwangerschaft bis zu 1.155 EUR Zuschusswert möglich, ein rechnerischer Höchstwert, den niemand einfach so abruft. In der breiten Masse liegen aktive Versicherte bei 400 bis 700 EUR im Jahr.',
      'Laut Satzung der IKK classic sind bis zu 500 EUR Zuschuss im Jahr möglich, in der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge allein schon 300 EUR. In der Regel liegen aktive Versicherte bei 400 bis 500 EUR im Jahr.',
    ],
    [
      'Warum ist der Kassenbonus in der Schwangerschaft so hoch?',
      'Warum ist der Kassenbonus in der Schwangerschaft so schnell beisammen?',
    ],
    [
      'Weil die Mutterschaftsvorsorge bei der IKK classic unter Nummer 09 läuft und dort mehrfach im selben Jahr nachweisbar ist. Jede gesetzliche Untersuchung zählt als eigene Position, je 10 EUR Geldbonus oder 30 EUR Zuschusswert. Dazu kommt nach der Geburt die Rückbildungsgymnastik unter Nummer 44 mit 25 EUR Geldbonus oder 75 EUR Zuschusswert.',
      'Weil die vollständige Mutterschaftsvorsorge bei der IKK classic unter Nummer 09 läuft und pauschal zählt, mit 100 EUR Geldbonus oder 300 EUR Zuschuss. Dazu kommt nach der Geburt die Rückbildungsgymnastik unter Nummer 44 mit 25 EUR Geldbonus oder 75 EUR Zuschuss.',
    ],
    [
      'Nur vier Positionen sind überhaupt mehrfach anrechenbar, und Nummer 09 ist eine davon. Deshalb kommt in der Schwangerschaft mehr zusammen als in einem Jahr ohne sie. Laut Satzung sind bis zu 1.155 EUR Zuschusswert möglich, ohne Schwangerschaftsvorsorge bis zu 810 EUR. Das sind rechnerische Höchstwerte aus einem Korb, in dem alles gleichzeitig zutrifft, keine Beträge, die die IKK classic irgendwo nennt. In der breiten Masse liegen aktive Versicherte bei 400 bis 700 EUR im Jahr.',
      'Deshalb kommt in der Schwangerschaft mehr zusammen als in einem Jahr ohne sie: Die Pauschale bringt allein 300 EUR Zuschuss, mit wenigen weiteren Maßnahmen ist der Höchstbetrag von 500 EUR im Jahr erreicht. In der Regel liegen aktive Versicherte bei 400 bis 500 EUR im Jahr.',
    ],
    [
      'wird aber höchstens in Höhe deiner tatsächlichen Kosten ausgezahlt.',
      'wird aber höchstens in Höhe deiner tatsächlichen Kosten und höchstens mit 500 EUR im Jahr ausgezahlt.',
    ],
    [
      'Rechnerisch 405 EUR Zuschuss bei 240 EUR Jahresbeitrag',
      'Rechnerisch 450 EUR Zuschuss bei 240 EUR Jahresbeitrag',
    ],
    [
      'Für Mutterschaftsvorsorgen ist ein schriftlicher Nachweis Pflicht, der Mutterpass genügt, und es gibt je Untersuchung ein eigenes Antragsfeld. Für das Bonusjahr 2026 muss der vollständige Antrag bis zum 31.03.2027 bei der IKK classic sein.',
      'Für die Mutterschaftsvorsorge ist ein schriftlicher Nachweis Pflicht, der Mutterpass genügt. Für das Bonusjahr 2027 muss der vollständige Antrag bis zum 31.03.2028 bei der IKK classic sein.',
    ],
    [
      'Anzahl der bonusfähigen Mutterschaftsvorsorgen, von der IKK classic nicht öffentlich beziffert',
      'Ob die Maßnahmen neben der Mutterschaftsvorsorge für den Höchstbetrag von 500 EUR im Jahr reichen',
    ],
    [
      'Muss ich für den Bonus jede Vorsorge einzeln einreichen?',
      'Wie weise ich die Mutterschaftsvorsorge für den Bonus nach?',
    ],
    [
      'Ja. Jede Mutterschaftsvorsorge bekommt ein eigenes Antragsfeld, und ein schriftlicher Nachweis ist Pflicht. Der Mutterpass reicht dafür aus, wenn Name, Maßnahme, Praxis und Datum daraus hervorgehen. Alle Maßnahmen müssen in dasselbe Kalenderjahr fallen. Für das Bonusjahr 2026 muss der vollständige Antrag bis zum 31.03.2027 bei der IKK classic sein, danach verfällt der Anspruch.',
      'Für die vollständige Mutterschaftsvorsorge ist ein schriftlicher Nachweis Pflicht. Der Mutterpass reicht dafür aus, wenn Name, Maßnahme, Praxis und Datum daraus hervorgehen. Alle Maßnahmen müssen in dasselbe Kalenderjahr fallen. Für das Bonusjahr 2027 muss der vollständige Antrag bis zum 31.03.2028 bei der IKK classic sein, danach verfällt der Anspruch.',
    ],
  ],
  'schwangerschaft-was-steht-mir-zu': [
    [
      '30 EUR Zuschuss je gesetzlich vorgesehener Vorsorge; Rückbildungskurs bis 75 EUR Zuschuss; Zuschuss nur bis zur Höhe nachgewiesener Kosten',
      '300 EUR Zuschuss für die vollständige Mutterschaftsvorsorge; Rückbildungskurs bis 75 EUR Zuschuss; Zuschuss höchstens 500 EUR im Jahr und nur bis zur Höhe nachgewiesener Kosten',
    ],
    [
      'Bei der IKK classic zählt jede gesetzlich vorgesehene Vorsorge einzeln, bei TK und Barmer gibt es einen Betrag einmal für die vollständige Vorsorge.',
      'Bei der IKK classic, der TK und der Barmer gibt es einen Betrag einmal für die vollständige Vorsorge.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschuss im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, weil jede gesetzliche Vorsorge einzeln zählt. Nach unserer Einschätzung aus der Beratung landen viele zwischen 400 und 700 EUR.',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich, in der Schwangerschaft bringt die vollständige Vorsorge allein schon 300 EUR. Nach unserer Einschätzung aus der Beratung landen viele zwischen 400 und 500 EUR.',
    ],
    [
      'Bei der IKK classic zählen dann nur die Vorsorgen ab diesem Tag, jede mit 30 EUR als Zuschuss zur Zusatzversicherung, höchstens bis zur Höhe deines Beitrags, dazu die Extras, die ab dann anfallen. Die Vorsorgen davor bringen dir dort nichts. Bist du schon bei der IKK classic, zählt jede Vorsorge.',
      'Bei der IKK classic zählt dann nur, was ab diesem Tag stattfindet, dazu kommen die Extras, die ab dann anfallen. Die Vorsorgen davor bringen dir dort nichts, und ob die Pauschale für die vollständige Mutterschaftsvorsorge, 300 EUR als Zuschuss zur Zusatzversicherung, bei einem Beitritt mitten in der Schwangerschaft greift, fragst du vor dem Wechsel bei der IKK classic nach. Bist du schon bei der IKK classic, läuft die Vorsorge von Anfang an mit.',
    ],
    [
      'Nur IKK classic: Bonusantrag für 2026 einreichen, jede Mutterschaftsvorsorge einzeln mit Nachweis aus dem Mutterpass',
      'Nur IKK classic: Bonusantrag für 2026 einreichen, die Mutterschaftsvorsorge mit Nachweis aus dem Mutterpass; für 2027 gilt die Frist 31.03.2028',
    ],
    [
      'Bei der IKK classic zählt im Bonusprogramm jede gesetzlich vorgesehene Vorsorge einzeln.',
      'Bei der IKK classic zählt im Bonusprogramm die vollständige Mutterschaftsvorsorge pauschal mit 100 EUR Geldbonus, als Zuschuss 300 EUR.',
    ],
  ],
  'schwangerschaft-worauf-achten': [
    ['Der Kassenbonus ist jetzt am höchsten.', 'Der Kassenbonus ist jetzt schnell beisammen.'],
    [
      'Bei der IKK classic zählt jede gesetzliche Mutterschaftsvorsorge einzeln als bonusfähige Maßnahme. Das ist in kaum einer anderen Lebensphase so.',
      'Bei der IKK classic zählt die vollständige Mutterschaftsvorsorge pauschal mit 300 EUR Zuschuss als bonusfähige Maßnahme. So schnell kommt in kaum einer anderen Lebensphase Bonus zusammen.',
    ],
    [
      'jede Mutterschaftsvorsorge zählt einzeln (IKK classic Nr. 09), je 10 EUR Geldbonus oder alternativ 30 EUR Zuschusswert',
      'die vollständige Mutterschaftsvorsorge zählt pauschal (IKK classic Nr. 09), 100 EUR Geldbonus oder alternativ 300 EUR Zuschuss',
    ],
    [
      'Vorsorgen zählen weiter einzeln, Gesundheitskurs bonusfähig (Nr. 40)',
      'Vorsorgen laufen weiter, Gesundheitskurs bonusfähig (Nr. 40)',
    ],
    [
      'Vorsorgen zählen weiter, danach Rückbildungsgymnastik (Nr. 44), 25 EUR Geldbonus oder alternativ 75 EUR Zuschusswert',
      'Mit der letzten Vorsorge ist die Pauschale komplett, danach Rückbildungsgymnastik (Nr. 44), 25 EUR Geldbonus oder alternativ 75 EUR Zuschuss',
    ],
    [
      'Warum ist der Kassenbonus ausgerechnet jetzt am höchsten?',
      'Warum ist der Kassenbonus ausgerechnet jetzt so schnell beisammen?',
    ],
    [
      'Weil die Mutterschaftsvorsorge bei der IKK classic unter Nummer 09 läuft und dort mehrfach im selben Jahr nachweisbar ist. Jede gesetzliche Untersuchung zählt als eigene Position, je 10 EUR Geldbonus oder 30 EUR Zuschusswert. Nur vier Positionen im gesamten Programm sind überhaupt mehrfach anrechenbar, Nummer 09 ist eine davon. Nach der Geburt kommt die Rückbildungsgymnastik unter Nummer 44 dazu, 25 EUR Geldbonus oder 75 EUR Zuschusswert.',
      'Weil die vollständige Mutterschaftsvorsorge bei der IKK classic unter Nummer 09 läuft und pauschal zählt: 100 EUR Geldbonus oder 300 EUR Zuschuss, bevor überhaupt eine weitere Maßnahme dazukommt. Nach der Geburt kommt die Rückbildungsgymnastik unter Nummer 44 dazu, 25 EUR Geldbonus oder 75 EUR Zuschuss.',
    ],
    [
      'Deshalb kommt in der Schwangerschaft eine Summe zusammen, die in anderen Lebensphasen selten erreicht wird. Laut Satzung sind bis zu 1.155 EUR Zuschusswert möglich, ein theoretischer Höchstwert, der voraussetzt, dass wirklich jede Position zusammenkommt. In der breiten Masse liegen aktive Versicherte bei 400 bis 700 EUR im Jahr.',
      'Deshalb ist in der Schwangerschaft der Höchstbetrag schneller erreicht als in anderen Lebensphasen. Laut Satzung zahlt die IKK classic den Zuschuss mit höchstens 500 EUR im Jahr, mit wenigen weiteren Maßnahmen neben der Mutterschaftsvorsorge ist das drin. In der Regel liegen aktive Versicherte bei 400 bis 500 EUR im Jahr.',
    ],
    [
      'auf deine tatsächlichen Kosten. Rechnerisch 405 EUR bei 240 EUR Jahresbeitrag ergeben 240 EUR, nie mehr.',
      'auf deine tatsächlichen Kosten und auf 500 EUR im Jahr. Rechnerisch 450 EUR bei 240 EUR Jahresbeitrag ergeben 240 EUR, nie mehr.',
    ],
    [
      'Für Mutterschaftsvorsorgen ist ein schriftlicher Nachweis Pflicht, der Mutterpass genügt, und jede Untersuchung braucht ein eigenes Antragsfeld. Wer alle Termine in eine Zeile schreibt, verschenkt den Rest.',
      'Für die Mutterschaftsvorsorge ist ein schriftlicher Nachweis Pflicht, der Mutterpass genügt. Damit die Pauschale zählt, muss die Vorsorge vollständig sein, lass dir deshalb jeden Termin im Mutterpass eintragen.',
    ],
    [
      'Zählt jede Vorsorgeuntersuchung einzeln für den Kassenbonus?',
      'Wie zählt die Mutterschaftsvorsorge für den Kassenbonus?',
    ],
    [
      'Bei der IKK classic ja. Die Mutterschaftsvorsorge läuft dort unter Nummer 09 und ist mehrfach im selben Jahr nachweisbar, je 10 EUR Geldbonus oder 30 EUR Zuschusswert.',
      'Bei der IKK classic zählt die vollständige Mutterschaftsvorsorge pauschal. Sie läuft dort unter Nummer 09 und bringt 100 EUR Geldbonus oder 300 EUR Zuschuss.',
    ],
  ],
  'zahnzusatzversicherung-fehlender-zahn': [
    [
      'Ausgezahlt wird höchstens so viel, wie du an eigenen Kosten nachweist, ein Plus entsteht also nie.',
      'Ausgezahlt wird höchstens so viel, wie du an eigenen Kosten nachweist, und im Jahr höchstens 500 EUR. Ein Plus entsteht also nie.',
    ],
    [
      'Beantragen musst du den Bonus für 2026 bis zum 31.03.2027, danach verfällt der Anspruch;',
      'Beantragen musst du den Bonus für 2027 bis zum 31.03.2028, danach verfällt der Anspruch;',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR; das sind theoretische Höchstwerte. In der breiten Masse kommen 400 bis 700 EUR zusammen,',
      'Bei der IKK classic sind laut Satzung bis zu 500 EUR Zuschuss im Jahr möglich. In der Regel kommen 400 bis 500 EUR zusammen,',
    ],
  ],
  'zahnzusatzversicherung-laufende-behandlung': [
    [
      'erstattet werden höchstens deine nachgewiesenen Kosten.',
      'erstattet werden höchstens deine nachgewiesenen Kosten und im Jahr höchstens 500 EUR.',
    ],
    [
      'Bei der IKK classic sind laut Satzung bis zu 810 EUR Zuschusswert im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, beides theoretische Höchstwerte. In der breiten Masse sind es 400 bis 700 EUR, das ist unsere Einschätzung aus der Beratung.',
      'Bei der IKK classic liegt der Höchstbetrag laut Satzung bei 500 EUR Zuschuss im Jahr. In der Regel sind es 400 bis 500 EUR, das ist unsere Einschätzung aus der Beratung.',
    ],
    [
      'Ein Zuschuss von 400 bis 700 EUR im Jahr trägt davon einen großen Teil.',
      'Ein Zuschuss von 400 bis 500 EUR im Jahr trägt davon einen großen Teil.',
    ],
  ],
};

const ersetzeTexte = (wert, paare) => {
  if (typeof wert === 'string') {
    return paare.reduce((text, [alt, neu]) => text.split(alt).join(neu), wert);
  }
  if (Array.isArray(wert)) return wert.map((eintrag) => ersetzeTexte(eintrag, paare));
  if (wert && typeof wert === 'object') {
    return Object.fromEntries(Object.entries(wert).map(([schluessel, eintrag]) => [schluessel, ersetzeTexte(eintrag, paare)]));
  }
  return wert;
};

export const ratgeberMitIkkStand = (slug, article, ab2027 = istIkkBonus2027()) => {
  const paare = IKK_BONUS_2027_RATGEBER[slug];
  if (!ab2027 || !paare || paare.length === 0) return article;
  return ersetzeTexte(article, paare);
};
