/**
 * Ratgeberartikel 2. Organischer Ratgeber, wird NICHT bezahlt beworben:
 * Die IKK-Kampagne K4 ist aus und der Artikel ist von der Artikel-Werbung
 * ausgeschlossen (Frank 03.10.2026: Bonus-Suchende wollen meist keinen
 * Schutz). Frueher Landingpage der Anzeigengruppe G1-A.
 *
 * Quelle: Healio/Ratgeber/artikel-ratgeber-02-ikk-bonusprogramm-2026.md,
 * Stand 21.09.2026. Die Abschnitte "Belege" und "Offen" der Markdown-Quelle
 * kommen bewusst NICHT auf die Seite.
 *
 * Abweichungen von der Quelle, alle bewusst:
 *   - Anrede durchgehend klein (du, dir, dein), die Quelle schreibt Du gross.
 *   - Zuschussleistung Nr. 67 steht neutral als "Zyklus-App samt Zubehoer".
 *     Der Kinderwunsch ist als Argument im Healio-Content gesperrt. Die
 *     Zweckbindung der Satzung bleibt bestehen und wird hier nur nicht
 *     ausformuliert; in der Spalte "Besonderheit" steht deshalb der Hinweis
 *     auf den Anwendungsfall, den die Satzung nennt.
 *   - Der "Geheimtipp fuer Schwangere" ist ein eigener H2-Abschnitt, weil
 *     die Artikelvorlage nur H2 kennt.
 *
 * Zahlenregel (Franks Entscheidung 18.12.2026, 81. Satzungsnachtrag): ab 2027
 * laut Satzung bis zu 500 EUR Zuschuss im Jahr, in der Regel 400 bis 500 EUR
 * als gekennzeichnete Einschaetzung. Die Werte 2026 stehen nicht mehr im Text.
 * Keine persoenliche Bonuszahl.
 *
 * Ausbau 05.10.2026 (Marktanalyse, Semrush DE): Die meisten Suchen zur
 * IKK classic betreffen das Bonusheft (PDF, Formular, anfordern,
 * ausdrucken, zusammen rund 1.200 im Monat) neben "ikk classic
 * bonusprogramm" (1.000) und "bonusprogramm ikk classic" (880). Neuer
 * Abschnitt "bonusheft-antrag" und vier FAQ dazu. Am Ende des Abschnitts
 * auf Franks Wunsch ein kurzer Hinweis auf Healios Angebot (Zuschuss traegt
 * den Beitrag) mit drei Textlinks ambulant, Zahn, Krankenhaus (Frank: alle
 * Versicherungsbereiche zeigen; /leistungen enthaelt auch Tier, das zaehlt
 * nicht als Zuschussleistung Nr. 63), kein zweiter Button. Belege: KassenBoost-Profil
 * GKV-Vergleichskampagne/profile/ikk-classic.md (R-04, R-12, R-13, R-17,
 * R-19) und Bonusseite der IKK classic (kein gedrucktes Bonusheft genannt,
 * keine Bearbeitungszeit genannt, abgerufen 05.10.2026). Steuer-FAQ auf den
 * unstrittigen Teil gekuerzt (Profil L-07: Freigrenze 150 EUR ist in der
 * Quelle widerspruechlich).
 *
 * Korrektur 05.10.2026: Die Saetze "Einen Maximalbetrag gibt es nicht" bzw.
 * "nennen die Teilnahmebedingungen ausdruecklich nicht" sind gestrichen. Sie
 * lasen sich wie "ohne Obergrenze" (Sperrliste) und hoben den Satzungswert
 * daneben wieder auf. Seit dem 81. Satzungsnachtrag gilt ab 2027 ohnehin der
 * Höchstbetrag von 500 EUR.
 *
 * 01.01.2027: Titel und Frist auf das Bonusjahr 2027 gestellt, gegen die Satzung mit Stand
 * 01.01.2027 (§ 34) und die Teilnahmebedingungen IKK Bonus 2027 geprüft. Neu daraus: Antrag
 * über die App oder per Post, Z1 bis Z6 ohne Nachweispflicht. Adresse der Seite bleibt -2026.
 */

export const article = {
  slug: 'ikk-classic-bonusprogramm-2026',
  kind: 'ratgeber',

  metaTitle: 'IKK classic Bonusprogramm 2027: Bonussystem, Bonusheft | Healio',
  metaDescription:
    'IKK Bonussystem 2027 mit Bonusheft der IKK classic: Antrag per App oder Papier, alle Positionen mit Beträgen, Frist 31.03.2028 und wie der Zuschuss den Beitrag senkt.',

  publishedAt: '2026-09-22',
  publishedAtLabel: '22. September 2026',
  updatedAt: "2027-01-01",
  updatedAtLabel: "1. Januar 2027",
  readingTimeMinutes: 8,

  listTitle: 'IKK classic Bonusprogramm 2027: Bonusheft, alle Positionen, Nachweise und Fristen',
  listTeaser:
    'Jede bonusfähige Position mit Betrag, die Regeln für den dreifachen Zuschuss und die Gegenrechnung mit dem Zusatzbeitrag.',

  headline:
    'IKK classic Bonusprogramm 2027: alle Positionen, Nachweise und wie der Bonus den Beitrag einer Zusatzversicherung senken kann',
  answerBlock: {
    question: 'Kann der IKK-classic-Bonus eine Zusatzversicherung bezahlen?',
    answer:
      'Ja, wenn du beim Antrag statt des Geldbonus den zweckgebundenen Zuschuss wählst: Er beträgt das Dreifache des Bonusbetrags, höchstens aber deine nachgewiesenen Kosten und 500 EUR im Jahr. Weil der Jahresbeitrag einer privaten Krankenzusatzversicherung zu den zuschussfähigen Leistungen zählt (Nr. 63), kann der Bonus diesen Beitrag je nach Maßnahmen und Beitragshöhe ganz oder teilweise tragen.',
  },
  lead:
    'Ab dem Bonusjahr 2027 gilt laut 81. Satzungsnachtrag: höchstens 500 EUR Zuschuss im Jahr, Zahnvorsorge und Impfung bringen je 10 EUR Geldbonus, die vollständige Mutterschaftsvorsorge pauschal 100 EUR. Die Werte auf dieser Seite gelten ab dem Bonusjahr 2027; den Antrag für das Bonusjahr 2026 stellst du bis zum 31.03.2027. Die IKK classic zahlt für Vorsorge, Impfungen und Sport einen Geldbonus schon ab der ersten anerkannten Maßnahme, und wer stattdessen den zweckgebundenen Zuschuss wählt, bekommt den dreifachen Betrag, höchstens aber die selbst nachgewiesenen Kosten. Weil der Jahresbeitrag einer privaten Krankenzusatzversicherung ausdrücklich zu den zuschussfähigen Leistungen gehört, kann der Bonus diesen Beitrag je nach nachgewiesenen Maßnahmen und eigenen Kosten ganz oder teilweise tragen. Ausgezahlt wird nie mehr, als du selbst bezahlt hast.',

  sections: [
    {
      id: 'kurz-gesagt',
      heading: 'Kurz gesagt',
      blocks: [
        {
          type: 'list',
          items: [
            {
              lead: 'Bonus ab der ersten Maßnahme.',
              text: 'Vorsorge, Zahnkontrollen und Impfungen bringen 10 EUR je Position, die vollständige Mutterschaftsvorsorge pauschal 100 EUR, Kurse, Studio, Verein und Statuswerte je 25 EUR.',
            },
            {
              lead: 'Zuschuss statt Geld bringt das Dreifache,',
              text: 'aber nur, wenn du im selben Kalenderjahr mindestens eine der Leistungen Nr. 60 bis 67 selbst bezahlt hast. Nr. 63 ist der Jahresbeitrag für Krankenzusatz-, Pflegezusatz- und Auslandsreisekrankenversicherung.',
            },
            {
              lead: 'Gedeckelt auf deine echten Kosten und auf 500 EUR im Jahr.',
              text: 'Ein rechnerischer Zuschuss von 450 EUR bei 240 EUR Jahresbeitrag ergibt 240 EUR. Ein Plus entsteht nie.',
            },
            {
              lead: 'Ab 2027 sind laut Satzung bis zu 500 EUR Zuschuss im Jahr für Aktivitäten und Vorsorgemaßnahmen drin, in der Schwangerschaft bringt die vollständige Mutterschaftsvorsorge allein 300 EUR.',
              text: 'Nach unserer Einschätzung aus der Beratung, ausdrücklich keine Belegzahl, kommen in der Regel 400 bis 500 EUR zusammen; durchgerechnet sind 150, 450 und 500 EUR. Wer als Modellfall wirklich jede für ihn geltende Vorsorge in einem Jahr mitnimmt und dazu vier Aktivitäten plus zwei Abzeichen nachweist, erreicht mit 500 EUR den Höchstbetrag.',
            },
            {
              lead: 'Frist 31.03.2028,',
              text: 'und gegenzurechnen ist der Zusatzbeitrag von 3,85 Prozent.',
            },
          ],
        },
      ],
    },
    {
      id: 'funktionsweise',
      heading: 'Wie funktioniert das IKK classic Bonusprogramm 2027?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Du sammelst im Kalenderjahr 2027 Vorsorgeuntersuchungen, Impfungen und sportliche Aktivitäten und weist sie der IKK classic nach. Jede anerkannte Maßnahme hat einen festen Geldbetrag, eine Mindestzahl gibt es nicht: Schon die erste zählt.',
        },
        {
          type: 'paragraph',
          text: 'Das IKK Bonussystem hat damit drei Stufen. Vorsorge und Impfungen bringen kleine Beträge je Termin, regelmäßige Aktivitäten wie Studio, Verein oder Gesundheitskurs bringen mehr, und die Statuswerte BMI, Blutdruck und Sportabzeichen zählen erst, wenn mindestens eine Aktivität dabei ist. Wer nur zur Vorsorge geht, bleibt deshalb im unteren Bereich. Wer dazu Sport nachweist, landet ein gutes Stück höher.',
        },
        {
          type: 'paragraph',
          text: 'Beim Antrag entscheidest du dich für genau eine von zwei Auszahlungsarten, den Geldbonus aufs Konto oder den zweckgebundenen Zuschuss in dreifacher Höhe, höchstens 500 EUR im Jahr. Beides zusammen geht nicht. Jede Maßnahme muss zwischen dem 01.01.2027 und dem 31.12.2027 stattfinden, der vollständige Antrag muss bis zum 31.03.2028 vorliegen, per App oder per Post.',
        },
      ],
    },
    {
      id: 'bonusheft-antrag',
      heading: 'IKK classic Bonusheft: Wo bekomme ich den Antrag und wie reiche ich ihn ein?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Ein gedrucktes Bonusheft nennt die IKK classic auf ihrer Bonusseite nicht. Was viele als Bonusheft suchen, ist der Bonusantrag. Den stellst du auf einem von zwei Wegen:',
        },
        {
          type: 'list',
          items: [
            {
              lead: 'In der IKK classic-App.',
              text: 'Du trägst jede Maßnahme ein und lädst die Nachweise als Foto hoch. Für die Maßnahmen ohne Nachweispflicht genügen dort Praxisname und Datum.',
            },
            {
              lead: 'Mit dem Papierantrag.',
              text: 'Du schickst ihn per Post an die IKK classic, 04063 Leipzig. Auf Papier brauchst du für die Maßnahmen ohne Nachweispflicht Stempel und Unterschrift der Praxis.',
            },
          ],
        },
        {
          type: 'segments',
          segments: [
            { text: 'Das Infoblatt und die Teilnahmebedingungen stellt die IKK classic als PDF auf ihrer ' },
            { text: 'Bonusseite', href: 'https://www.ikk-classic.de/pk/rv/produkte/bonusprogramm' },
            { text: ' bereit, dazu ein Merkblatt zum Fotonachweis in der App.' },
          ],
        },
        {
          type: 'paragraph',
          text: 'Das IKK Bonusheft ausdrucken, so wie viele danach suchen, geht deshalb nur zum Teil. Zum Ausdrucken stehen auf der Bonusseite das Infoblatt, die Teilnahmebedingungen und der Fotonachweis bereit. Den Fotonachweis lässt du in der Praxis stempeln, wenn dir kein anderer Beleg vorliegt, und lädst ihn dann in der App hoch. Das Infoblatt dort zeigt noch die Beträge für 2026, für das Bonusjahr 2027 gelten die Werte auf dieser Seite. Einen Papierantrag bietet die Bonusseite nicht als Download an (Stand 01.01.2027); wer auf Papier sammeln will, fragt ihn bei der IKK classic an. Hast du bisher auf Papier gesammelt, kannst du laut IKK classic in die App wechseln und überträgst die Nachweise dann einmalig dorthin.',
        },
        {
          type: 'paragraph',
          text: 'Für Familien gilt: Jedes Familienmitglied stellt einen eigenen Antrag. Familienversicherte Kinder bis 17 Jahre kannst du über deinen eigenen Zugang in der App anlegen, selbst versicherte Kinder brauchen einen eigenen Zugang. Ausgezahlt wird einmal pro Kalenderjahr und nur auf Antrag; eine feste Bearbeitungszeit nennt die IKK classic nicht.',
        },
        {
          type: 'segments',
          segments: [
            {
              text: 'Bevor du den Antrag abschickst, entscheidest du zwischen Geldbonus und Zuschuss. Für genau diesen Moment haben wir bei Healio ein Angebot zusammengestellt: Wählst du den Zuschuss, kann er den Jahresbeitrag einer Zusatzversicherung ganz oder teilweise tragen, ob ',
            },
            { text: 'ambulant für Heilpraktiker, Osteopathie, Brille und Vorsorge', to: '/ambulant' },
            { text: ', ' },
            { text: 'für die Zähne', to: '/zahn' },
            { text: ' oder ' },
            { text: 'fürs Krankenhaus', to: '/stationaer' },
            { text: '. Der ambulante Tarif selbst bietet ein Gesundheitsbudget von bis zu 3.000 EUR in zwei Jahren, der Zuschuss hilft beim Beitrag. Wie viel dein Bonus beiträgt, hängt von deiner Kasse, deinen Maßnahmen und deinen eigenen Kosten ab; das rechnest du auf der jeweiligen Seite individuell durch.' },
          ],
        },
      ],
    },
    {
      id: 'positionen',
      heading: 'Welche Positionen sind 2027 bonusfähig?',
      blocks: [
        {
          type: 'table',
          caption: 'Bonusfähige Positionen der IKK classic 2027',
          head: ['Bereich (Nummern)', 'Geldbonus', 'Zuschuss (3-fach)'],
          rows: [
            ['Schutzimpfung, abgeschlossene Immunisierung (01)', 'je 10 EUR', 'je 30 EUR'],
            ['Gesetzliche Vorsorge: Check-up, Krebsfrüherkennung, Darm, Haut, Mammographie, Lungenkrebs (02 bis 08, 28)', 'je 10 EUR', 'je 30 EUR'],
            ['Vollständige Mutterschaftsvorsorge (09), pauschal', '100 EUR', '300 EUR'],
            ['Zahnvorsorge, je Halbjahr eine Kontrolle ab 6 Jahren (10, 11)', 'je 10 EUR', 'je 30 EUR'],
            ['Kindervorsorge U1 bis U11, J1, J2 (12 bis 25)', 'je 10 EUR', 'je 30 EUR'],
            ['Zahnärztliche Früherkennung Z1 bis Z6 (26)', 'je 10 EUR', 'je 30 EUR'],
            ['Amblyopie-Screening (27)', 'je 10 EUR', 'je 30 EUR'],
            ['Gesundheitskurs, Studio, Sportverein, angeleiteter Gemeinschaftssport, Rückbildung (40 bis 44)', 'je 25 EUR', 'je 75 EUR'],
            ['Sportabzeichen (mit regelmäßiger qualitätsgesicherter Vorbereitung), Leistungsabzeichen, BMI, Blutdruck (50 bis 53)', 'je 25 EUR', 'je 75 EUR'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Drei Regeln entscheiden über die Summe. Nur die Nummern 01, 26 und 27 sind mehrfach im selben Jahr nachweisbar, die vollständige Mutterschaftsvorsorge (09) zählt einmal pauschal, alle anderen zählen einmal je Teilnahmezeitraum. Der Zuschuss ist außerdem auf 500 EUR im Jahr begrenzt. Und die Statuswerte sind gekoppelt: BMI, Blutdruck, Sportabzeichen und Leistungsabzeichen zählen nur, wenn du zusätzlich mindestens eine Maßnahme aus Nr. 40 bis 44 nachweist. Einen Nichtraucher-Status bonifiziert die IKK classic nicht, die Position steht weder im Infoblatt noch in § 34 der Satzung.',
        },
      ],
    },
    {
      id: 'zuschuss',
      heading: 'Wie bekomme ich den dreifachen Zuschuss?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Der Satzungswortlaut ist klar: Der Zuschuss beträgt das Dreifache der berechneten Bonuszahlung, ausgezahlt wird er maximal bis zur Höhe der nachgewiesenen Kosten und höchstens bis zu 500 EUR je Teilnahmezeitraum, also je Kalenderjahr.',
        },
        {
          type: 'paragraph',
          text: 'Bedingung ist, dass du im Jahr 2027 selbst mindestens eine von acht abschließend aufgezählten Zuschussleistungen bezahlt hast:',
        },
        {
          type: 'table',
          caption: 'Zuschussleistungen Nr. 60 bis 67',
          head: ['Nr.', 'Zuschussleistung', 'Besonderheit'],
          rows: [
            ['60', 'Gerät zur Messung des Fitness- und Gesundheitsstatus', 'Smartphones, Laptops, PCs und Tablets ausgeschlossen'],
            ['61', 'Sportveranstaltungen, Start- und Teilnahmegebühren', 'nicht, wenn schon als Bonusmaßnahme eingetragen'],
            ['62', 'Geburtsvorbereitungskurs für IKK-versicherte Partner', 'nur bei eigener Versicherung und eigenem Antrag'],
            ['63', 'Jahresbeitrag Krankenzusatz-, Pflegezusatz- und Auslandsreisekrankenversicherung', 'Berufsunfähigkeit und Unfall ab 2026 nicht mehr zuschussfähig'],
            ['64', 'Erste-Hilfe-Kurs', ''],
            ['65', 'Baby- oder Kinderschwimmen', 'nur auf den Bonus des Kindes'],
            ['66', 'Eltern-Baby-Kurse', 'Kind oder Elternteil, nicht beides'],
            ['67', 'Zyklus-App samt Zubehör', 'nur im Anwendungsfall, den die Satzung nennt'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Nr. 63 ist der Hebel, um den es hier geht. Du kreuzt auf dem Antrag "Zuschuss" an, trägst Nummer und Gesamtkosten in das Zuschussfeld ein, nicht in die Stempelfelder, und legst die Rechnungsnachweise bei. Der Zuschuss kann nie höher sein als deine eigenen Ausgaben: Erreichst du rechnerisch 450 EUR, zahlst aber nur 240 EUR Jahresbeitrag, bekommst du 240 EUR.',
        },
        {
          // Kurzcheck-Einstieg (02.12.2026): Leser antwortet hier, weiter auf /check/naturheilkunde.
          type: 'kurzcheck',
          check: 'naturheilkunde',
          title: 'Zahlst du Osteopathie oder Heilpraktiker bisher selbst?',
          text: 'Den Zuschuss der IKK classic kannst du für den Beitrag einer ambulanten Zusatzversicherung einsetzen. Tipp an, was dir wichtig ist, und wir rechnen beides für dich aus.',
        },
      ],
    },
    {
      id: 'realistisch',
      heading: 'Wie viel Bonus ist realistisch drin?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Durchgerechnet sind vier Stufen nach den Werten ab 2027. In den beiden letzten Zeilen greift der Höchstbetrag von 500 EUR aus dem 81. Satzungsnachtrag:',
        },
        {
          type: 'table',
          caption: 'Durchgerechnete Bonusszenarien',
          head: ['Szenario', 'Geldbonus', 'Zuschusswert'],
          rows: [
            ['Vorsorge-Minimum: Check-up, Krebsfrüherkennung, zwei Zahnkontrollen, eine Impfung', '50 EUR', '150 EUR'],
            ['Sportlich: dazu Studio, Verein, BMI, Blutdruck', '150 EUR', '450 EUR'],
            ['Modellfall, alle Positionen in einem Jahr, ohne Schwangerschaftsvorsorge (Frau, 50 Jahre, rauchend)', '280 EUR', '500 EUR (Höchstbetrag)'],
            ['Schwangerschaft mit vollständiger Mutterschaftsvorsorge und allen übrigen Positionen', '385 EUR', '500 EUR (Höchstbetrag)'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Den Höchstbetrag von 500 EUR erreichst du, wenn viele Positionen zusammenkommen, in der Schwangerschaft schon mit wenigen, weil die vollständige Mutterschaftsvorsorge allein 300 EUR Zuschuss bringt. Darüber hinaus zahlt die IKK classic nichts mehr, auch wenn rechnerisch mehr zusammenkäme. Unsere Einschätzung aus der Beratung, ausdrücklich keine Belegzahl: In der Regel landen aktive Versicherte beim Zuschuss zwischen 400 und 500 EUR im Jahr, also in der Nähe des sportlichen Szenarios und des Höchstbetrags.',
        },
      ],
    },
    {
      id: 'schwangerschaft',
      heading: 'Warum in der Schwangerschaft der Höchstbetrag besonders schnell erreicht ist',
      blocks: [
        {
          type: 'paragraph',
          text: 'In der Schwangerschaft kommt mehr zusammen als sonst, weil die vollständige Mutterschaftsvorsorge bei der IKK classic pauschal mit 100 EUR Geldbonus zählt, als Zuschuss 300 EUR. Wer schwanger ist, ohnehin zu jeder Vorsorge geht und Zahnarzt, Impfschutz, Sport und Statuswerte mitnimmt, erreicht damit den Höchstbetrag von 500 EUR im Jahr.',
        },
        {
          type: 'segments',
          segments: [
            {
              text: 'Der Zuschuss fließt dann in die Zusatzversicherung, die während der Schwangerschaft am meisten bringt: den ambulanten Tarif mit Vorsorge-Topf, aus dem je nach Tarifstufe ein Teil von Feinultraschall, zusätzlichen Ultraschalls und Labortests erstattet wird, die die Kasse nicht zahlt. Nicht versichert ist die Entbindung der Mutter; das Kind kommt über die Nachversicherung in den Schutz. Was in der Schwangerschaft versichert ist und was nicht, steht im Ratgeber ',
            },
            { text: 'Schwanger: welcher Zusatzschutz jetzt noch geht', to: '/ratgeber/schwanger-zusatzversicherung' },
            { text: '.' },
          ],
        },
      ],
    },
    {
      id: 'nachweise',
      heading: 'Welche Nachweise verlangt die IKK classic wirklich?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Es gibt zwei Klassen. Für Aktivitäten, Statuswerte, Schutzimpfungen, die Mutterschaftsvorsorge und U1 bis U9 ist ein schriftlicher Nachweis Pflicht. Für alle übrigen Maßnahmen genügt in der App die Eingabe der Praxisdaten und des Datums; auf dem Papierantrag brauchst du dort Stempel und Unterschrift.',
        },
        {
          type: 'paragraph',
          text: 'Aus jedem Nachweis müssen Vor- und Nachname, die Bezeichnung der Maßnahme, der Leistungserbringer und das Datum hervorgehen. Fehlt eines davon, fehlt der Nachweis. Die IKK classic prüft die Angaben und kann bei falschen Angaben Auszahlungen zurückfordern; die Kosten für die Erstellung eines Nachweises trägt die Kasse nicht.',
        },
        {
          type: 'paragraph',
          text: 'Häufige Stolpersteine: Der Zahnarzttermin vom Dezember des Vorjahres zählt nicht, jedes Familienmitglied stellt einen eigenen Antrag mit eigenem Kostendeckel, und private Aktivitäten ohne Qualifikationsnachweis der Übungsleitung zählen nicht.',
        },
      ],
    },
    {
      id: 'zusatzbeitrag',
      heading: 'Lohnt sich die IKK classic trotz 3,85 Prozent Zusatzbeitrag?',
      blocks: [
        {
          type: 'segments',
          segments: [
            { text: 'Das muss gegengerechnet werden. Der Zusatzbeitrag der IKK classic liegt 2027 unverändert bei 3,85 Prozent. Du findest ihn auf ihrer ' },
            { text: 'Seite zu den Beitragssätzen', href: 'https://www.ikk-classic.de/pk/rv/beitraege/beitragssaetze' },
            { text: ' und in der amtlichen Liste des GKV-Spitzenverbands vom 01.01.2027. Der Median der 33 bundesweit geöffneten Kassen liegt dort bei 3,40 Prozent, günstige Kassen darunter, etwa die hkk mit 2,59 Prozent oder die TUI BKK mit 2,70 Prozent.' },
          ],
        },
        {
          type: 'paragraph',
          text: 'Die Formel für pflichtversicherte Angestellte: beitragspflichtiges Bruttojahresentgelt, höchstens bis zur Beitragsbemessungsgrenze, mal Differenz in Prozentpunkten, geteilt durch zwei. Die Halbierung kommt daher, dass Arbeitgeber und Arbeitnehmer den Zusatzbeitrag je zur Hälfte tragen; freiwillig Versicherte und Selbstständige tragen ihn allein.',
        },
        {
          type: 'paragraph',
          text: 'Rechenbeispiel mit 3.500 EUR Monatsbrutto gegenüber der hkk: 42.000 mal 1,26 Prozent geteilt durch zwei ergibt 264,60 EUR Mehrkosten pro Jahr. Damit gilt:',
        },
        {
          type: 'list',
          items: [
            '150 EUR Zuschusswert: lohnt nicht.',
            '450 EUR: lohnt, sofern du auch 450 EUR eigene Kosten nach Nr. 60 bis 67 nachweist.',
            '500 EUR, der Höchstbetrag: lohnt deutlich, wieder nur bis zur Höhe der nachgewiesenen Kosten.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Wer den Geldbonus wählt, muss dieselbe Rechnung mit einem Drittel führen. Nicht eingerechnet sind Satzungsleistungen wie professionelle Zahnreinigung oder Osteopathie.',
        },
        {
          type: 'segments',
          segments: [
            { text: 'Ein Beispiel dafür: Osteopathie bezuschusst die IKK classic nach § 34f ihrer Satzung mit bis zu 40 EUR je Sitzung, höchstens vier Sitzungen im Kalenderjahr, also bis 160 EUR. Dafür brauchst du eine schriftliche ärztliche Anordnung, und die Praxis muss eine abgeschlossene Osteopathie-Ausbildung nachweisen. Die Kasse erklärt das auf ihrer ' },
            { text: 'Seite zur Osteopathie', href: 'https://www.ikk-classic.de/pk/leistungen/alternative-heilmethoden/osteopathie-kosten' },
            { text: '. Wie andere Kassen das regeln, steht im Ratgeber ' },
            { text: 'Welche Krankenkasse zahlt Osteopathie', to: '/ratgeber/osteopathie-krankenkasse' },
            { text: '.' },
          ],
        },
      ],
    },
    {
      id: 'gesundheitskonto',
      heading: 'Gibt es ein IKK Gesundheitskonto?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Nein. Der Begriff kommt in Satzung, Teilnahmebedingungen und Infoblatt der IKK classic nicht vor. Wo du ihn liest, stammt er nicht aus den Originaldokumenten der Kasse.',
        },
      ],
    },

{
  "id": "ratgeber-weiterlesen",
  "heading": "Welche Ratgeber helfen dir weiter?",
  "blocks": [
    {
      "type": "cards",
      "heading": "Zum Weiterlesen",
      "items": [
        {
          "icon": "bonus",
          "tone": "mint",
          "title": "Krankenkasse und Bonus: Bonusprogramme und Zuschüsse im Überblick",
          "text": "Was ein Bonusprogramm ist, wie die Kassen auszahlen, wann der Bonus als Zuschuss den Beitrag einer Zusatzversicherung mitträgt und welcher Ratgeber zu deiner Kasse passt.",
          "to": "/ratgeber/bonusprogramm-krankenkasse",
          "linkLabel": "Ratgeber lesen"
        }
      ]
    }
  ]
},
],

  factNugget:
    'Healio verbindet Kassenbonusprogramme mit Zusatzversicherungen: Der ambulante Tarif bietet ein Gesundheitsbudget von bis zu 3.000 EUR in zwei Jahren, der Kassenbonus kann je nach Kasse beim Beitrag helfen. Der Kassenbonus ist jährlich und fließt als zweckgebundener Zuschuss in den Zusatzschutz; je nach nachgewiesenen Maßnahmen und eigenen Kosten deckt der Zuschuss den Jahresbeitrag ganz oder teilweise, mehr als die nachgewiesenen Kosten wird nie ausgezahlt. kassenboost.de vergleicht Bonusprogramme quellenbelegt anhand der Satzungen.',

  faqs: [
    {
      question: 'Kann der IKK-classic-Bonus eine Zusatzversicherung bezahlen?',
      answer:
        'Ja, wenn du beim Antrag statt des Geldbonus den zweckgebundenen Zuschuss wählst: Er beträgt das Dreifache des Bonusbetrags, höchstens aber deine nachgewiesenen Kosten und 500 EUR im Jahr. Weil der Jahresbeitrag einer privaten Krankenzusatzversicherung zu den zuschussfähigen Leistungen zählt (Nr. 63), kann der Bonus diesen Beitrag je nach Maßnahmen und Beitragshöhe ganz oder teilweise tragen.',
    },
    {
      question: 'Bis wann muss ich das Bonusheft 2027 abgeben?',
      answer:
        'Der vollständige Bonusantrag für 2027 muss bis zum 31.03.2028 bei der IKK classic sein, der für 2026 noch bis zum 31.03.2027. Jede Maßnahme und jede Ausgabe muss ins Kalenderjahr fallen, für das du den Antrag stellst.',
    },
    {
      question: 'Wie funktioniert das IKK Bonussystem?',
      answer:
        'Du sammelst im Kalenderjahr Vorsorge, Impfungen, Aktivitäten und Statuswerte. Jede anerkannte Maßnahme hat einen festen Betrag, schon die erste zählt. Statuswerte wie BMI und Blutdruck zählen nur zusammen mit einer Aktivität. Beim Antrag wählst du Geldbonus oder den dreifachen Zuschuss, der höchstens deine nachgewiesenen Kosten und höchstens 500 EUR im Jahr erstattet.',
    },
    {
      question: 'Kann ich das IKK Bonusheft ausdrucken?',
      answer:
        'Ausdrucken kannst du von der Bonusseite das Infoblatt, die Teilnahmebedingungen und den Fotonachweis, den die Praxis stempelt. Einen Papierantrag bietet die Seite nicht als Download an (Stand 01.01.2027), ihn fragst du bei der IKK classic an. Einfacher ist die App: Dort trägst du die Maßnahmen ein und lädst die Nachweise als Foto hoch.',
    },
    {
      question: 'Gibt es das IKK classic Bonusheft als PDF?',
      answer:
        'Ein gedrucktes Bonusheft nennt die IKK classic auf ihrer Bonusseite nicht. Als PDF stehen dort das Infoblatt und die Teilnahmebedingungen. Den Antrag stellst du in der IKK classic-App oder auf dem Papierantrag, den du per Post einreichst.',
    },
    {
      question: 'Wie oft zahlt die IKK classic den Bonus aus?',
      answer:
        'Einmal pro Kalenderjahr und nur auf Antrag. Eine feste Bearbeitungszeit nennt die IKK classic nicht.',
    },
    {
      question: 'Kann ich Geldbonus und Zuschuss kombinieren?',
      answer:
        'Nein. Du kreuzt genau eines der beiden Felder an, die Wege werden nie addiert.',
    },
    {
      question: 'Zahlt der Bonus meine Zusatzversicherung?',
      answer:
        'Der Jahresbeitrag einer Krankenzusatz-, Pflegezusatz- oder Auslandsreisekrankenversicherung ist als Zuschussleistung Nr. 63 anrechenbar. Ausgezahlt wird höchstens der nachgewiesene Betrag, im Jahr aber nicht mehr als 500 EUR.',
    },
    {
      question: 'Ist der Bonus steuerpflichtig?',
      answer:
        'Bei ausschließlich gezahltem Zuschuss meldet die IKK classic laut ihren Teilnahmebedingungen nichts an die Finanzverwaltung. Wie ein Geldbonus steuerlich zu behandeln ist, klärst du im Einzelfall mit deiner Steuerberatung.',
    },
    {
      question: 'Zählen BMI und Blutdruck allein?',
      answer:
        'Nein. Statuswerte werden nur mit mindestens einer Aktivität aus Nr. 40 bis 44 anerkannt.',
    },
    {
      question: 'Gilt das auch für IKK gesund plus, IKK Südwest oder die IKK Innovationskasse?',
      answer:
        'Nein. Jede IKK hat ein eigenes Bonusprogramm mit eigenen Beträgen und Regeln. Dieser Ratgeber gilt nur für die IKK classic; andere Kassen vergleichst du auf kassenboost.de.',
    },
  ],

  // Einziger Button dieses Artikels. Kein dreifacher Auftritt, keine feste
  // Leiste: Das ist eine indexierte Seite, kein bezahltes Advertorial.
  internalCta: {
    heading: 'Bonus in Zusatzschutz umwandeln',
    to: '/ambulant',
    label: 'Bonus und Beitrag prüfen',
    blocks: [
      {
        type: 'paragraph',
        text: 'Der Bonus wird erst dann zu echtem Schutz, wenn er auf einen Beitrag trifft. Genau dafür ist Zuschussleistung Nr. 63 gedacht: Der Jahresbeitrag einer Krankenzusatzversicherung ist anrechenbar, der Zuschuss läuft in dreifacher Höhe, gedeckelt auf das, was du wirklich gezahlt hast, und auf 500 EUR im Jahr.',
      },
      {
        type: 'paragraph',
        text: 'Auf der Tarifseite siehst du, welches Leistungsbudget je Tarifstufe zusammenkommt und wie viel Beitrag nach Anrechnung eines individuell erreichbaren Bonus übrig bleibt. Bis zu 3.000 EUR Gesundheitsbudget in zwei Jahren sind darüber erreichbar. Der Bonus bleibt eine Entscheidung deiner Krankenkasse, der Tarif eine Entscheidung des Versicherers, beides wird getrennt geprüft.',
      },
    ],
  },

  onward: {
    heading: 'So gehst du weiter vor',
    segments: [
      {
        text: 'Ob sich der Wechsel oder der Verbleib bei der IKK classic für dich rechnet, hängt an deinem Brutto, deinen Maßnahmen und deinen tatsächlichen Kosten. Auf ',
      },
      { text: 'kassenboost.de', href: 'https://kassenboost.de/' },
      {
        text: ' vergleichst du Bonusprogramme quellenbelegt anhand der Satzungen, auf ',
      },
      { text: 'healio.de/ambulant', to: '/ambulant' },
      {
        text: ' rechnest du durch, wie viel Beitrag nach dem individuell anrechenbaren Bonus selbst zu tragen bleibt, und wenn du schwanger bist, lohnt vorher der ',
      },
      { text: 'Ratgeber zum Zusatzschutz in der Schwangerschaft', to: '/ratgeber/schwanger-zusatzversicherung' },
      { text: '.' },
    ],
  },

  footnote:
    'Healio GmbH, unabhängiger Versicherungsmakler nach Paragraf 93 HGB. Kein Vertreter einer einzelnen Gesellschaft. Angaben nach der Satzung, Stand 1. Januar 2027, und den Teilnahmebedingungen 2027 der IKK classic, maßgeblich sind immer die Originaldokumente der Kasse.',
};

export default article;
