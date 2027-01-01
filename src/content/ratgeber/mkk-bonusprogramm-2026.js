/**
 * Ratgeberartikel mkk Bonusprogramm 2027. Organischer Ratgeber, keine
 * bezahlte Werbung: Die Seite soll über die Google-Suche gefunden und in
 * KI-Antworten zitiert werden. Kein interner Button (internalCta), weil nur
 * die drei Artikel aus INTERNAL_BUTTONS in scripts/check-ratgeber-contract.mjs
 * einen tragen dürfen. Healios Angebot steht nur als Textlinks am Ende des
 * Abschnitts "zusatzversicherung".
 *
 * Umstellung am 01.01.2027: Die mkk hat seit dem 01.01.2027 ein neues Programm
 * "meinBonus". Das alte Programm (5 EUR je Vorsorge, Vollständigkeitsbonus mit
 * 70, 100 oder 210 EUR, PrävBonus, § 15b) gilt nur noch für Maßnahmen aus 2026,
 * einzureichen bis 30.04.2027. Die Adresse der Seite bleibt -2026.
 *
 * Quellen (abgerufen 01.01.2027): Teilnahmebedingungen meinBonus 2027, Stand
 * 07.12.2026 (Ziffern 1 bis 8 und Maßnahmenkatalog), Bonusblätter Erwachsene,
 * Junior und Baby (Stand 12/26), Bonusseite der mkk; Zusatzleistungen von den
 * Leistungsseiten der mkk. Die Satzung 2027 ist nach dem Zusammenschluss mit
 * der BKK Pfalz noch nicht veröffentlicht, deshalb nennt der Text für die
 * Beträge die Teilnahmebedingungen und die Kassenseite, nicht die Satzung.
 * Auslegung wie in GKV-Vergleichskampagne/website/app/mkk-bonus-2027.server.ts.
 *
 * Stand des Artikels: 01.01.2027.
 *
 * Suchbegriffe (Semrush DE, 05.10.2026): "mkk bonusprogramm" 140 im Monat,
 * dazu "mkk bonusprogramm 2025/2026" und "mkk formulare" ohne Volumenangabe.
 * Kernpunkt für Healio: Der Zuschuss (Gesundheitsbonus meinPlus, bis 30 EUR)
 * nennt private Krankenzusatzversicherungen ausdrücklich.
 *
 * Bewusste Festlegungen:
 *   - Zahnkontrolle: dieselbe Maßnahme zählt einmal je Kalenderjahr (Ziffer 4).
 *   - Vorsorge höchstens sechs Maßnahmen, Sport drei, Wohlbefinden zwei: so auf
 *     dem Bonusblatt Erwachsene.
 *   - Der Arbeitnehmerbonus (bis 2026 § 15b, 50 EUR) kommt in den Unterlagen
 *     2027 nicht vor und steht deshalb nicht im Text.
 *
 * 05.10.2026: Abschnitt tipp-ikk-classic (Unser Tipp mit Gegenrechnung des
 * Zusatzbeitrags) vor den Fristen. Beleg: KassenBoost-Prüfung IKK classic gegen
 * den Markt, Zusatzbeiträge aus website/app/funds.ts, Stand 05.10.2026. Frank
 * 05.10.2026: kein Hinweis auf eine Zusammenarbeit mit der IKK classic.
 */

export const article = {
  slug: 'mkk-bonusprogramm-2026',
  kind: 'ratgeber',

  metaTitle: 'mkk Bonusprogramm 2027: Beträge, Zuschuss, Formulare | Healio',
  metaDescription:
    'mkk Bonus 2027: 10 EUR je Maßnahme, höchstens 200 EUR im Jahr, darin bis zu 30 EUR Zuschuss für die Zusatzversicherung. Mit Nachweisen und Frist.',

  publishedAt: '2026-10-05',
  publishedAtLabel: '5. Oktober 2026',
  updatedAt: "2027-01-01",
  updatedAtLabel: "1. Januar 2027",
  readingTimeMinutes: 8,

  listTitle: 'mkk Bonusprogramm 2027: alle Maßnahmen, Zuschuss zur Zusatzversicherung und Fristen',
  listTeaser:
    'Was die mkk mit dem neuen meinBonus je Maßnahme zahlt, wie viel im Jahr zusammenkommt und wie bis zu 30 EUR Zuschuss in eine Zusatzversicherung fließen können.',

  headline:
    'mkk Bonusprogramm 2027: alle Maßnahmen, Beträge und wie der Zuschuss eine Zusatzversicherung mitfinanzieren kann',
  lead:
    'Die mkk hat seit dem 1. Januar 2027 ein neues Bonusprogramm. Es heißt meinBonus und zahlt 10 EUR je nachgewiesener Maßnahme: für Vorsorge, Zahnkontrolle und Impfungen, für Sport und für Angebote zum Wohlbefinden. Wer mindestens zwei Vorsorgen nachweist, bekommt zusätzlich bis zu 30 EUR Zuschuss zu selbst bezahlten Gesundheitsausgaben. Diesen Zuschuss gibt es ausdrücklich auch auf den Beitrag einer privaten Krankenzusatzversicherung, höchstens bis zur Höhe deiner nachgewiesenen Kosten. Für Erwachsene nennt die mkk bis zu 200 EUR im Jahr. Wie viel am Ende zusammenkommt, hängt von deinen Maßnahmen ab.',

  sections: [
    {
      id: 'kurz-gesagt',
      heading: 'Kurz gesagt',
      blocks: [
        {
          type: 'list',
          items: [
            {
              lead: '10 EUR ab der ersten Maßnahme.',
              text: 'Für Check-up, Krebsfrüherkennung, Zahnkontrolle, professionelle Zahnreinigung und Impfungen gibt es je 10 EUR, für höchstens sechs Vorsorgen im Jahr.',
            },
            {
              lead: 'Sport und Wohlbefinden zählen jetzt mit.',
              text: 'Sportverein, Fitnessstudio und Kurse bringen je 10 EUR, bei Erwachsenen bis zu dreimal für Sport und Bewegung und bis zu zweimal für Wohlbefinden. Dazu kommen 5 EUR für jeden erfolgreichen Monat der Bewegungs-Challenge in der App.',
            },
            {
              lead: 'Zuschuss für die Zusatzversicherung.',
              text: 'Ab zwei Vorsorgen zahlt die mkk zusätzlich bis zu 30 EUR im Jahr zu eigenen Ausgaben. Private Krankenzusatzversicherungen stehen auf der Liste. Mehr als deine nachgewiesenen Kosten gibt es nie.',
            },
            {
              lead: 'Bis zu 200 EUR für Erwachsene.',
              text: 'So viel nennt die mkk als Höchstbetrag im Jahr, mit Challenge und Zuschuss. Für Jugendliche ab 15 sind es bis zu 190 EUR, für Kinder von 1 bis 14 Jahren bis zu 130 EUR, für Babys bis zu 210 EUR. Wie viel du bekommst, hängt von deinen Maßnahmen ab.',
            },
            {
              lead: 'Frist 31.03.2028.',
              text: 'Bis dahin muss dein Antrag für 2027 bei der mkk sein. Für Maßnahmen aus 2026 gilt noch das alte Bonusprogramm, die Nachweise dafür nimmt die mkk bis zum 30.04.2027 an.',
            },
          ],
        },
      ],
    },
    {
      id: 'funktionsweise',
      heading: 'Wie funktioniert das mkk Bonusprogramm 2027?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Das neue Bonusprogramm der mkk (meine krankenkasse) heißt meinBonus. Es beruht auf § 15 der Satzung, die Einzelheiten stehen in den Teilnahmebedingungen 2027. Für jede nachgewiesene Vorsorge, jede zahnärztliche Untersuchung und jede Impfung bekommst du 10 EUR, ebenso für jede anerkannte Maßnahme aus den Bereichen Sport, Bewegung und Wohlbefinden. Eine Mindestzahl gibt es nicht, schon die erste Maßnahme zählt.',
        },
        {
          type: 'paragraph',
          text: 'Dazu kommt der Gesundheitsbonus, den die mkk auch meinPlus nennt. Wer im Kalenderjahr mindestens zwei Vorsorgen nachweist, bekommt bis zu 30 EUR für eigene Gesundheitsausgaben erstattet. Dieser Zuschuss kommt obendrauf, du musst dich nicht zwischen Geld und Zuschuss entscheiden.',
        },
        {
          type: 'paragraph',
          text: 'Das alte Programm mit 5 EUR je Vorsorge und dem Bonus für die vollständige Vorsorge (70 EUR Geld, bis zu 100 EUR Zuschuss oder bis zu 210 EUR für Geräte) gilt nur noch für Maßnahmen aus 2026. Dieselbe Maßnahme zählt im neuen Programm einmal je Kalenderjahr. Kinder von 1 bis 17 Jahren sammeln im meinBonus Junior, Babys bis zum ersten Geburtstag im meinBonus Baby.',
        },
      ],
    },
    {
      id: 'massnahmen',
      heading: 'Welche Maßnahmen zählen beim mkk Bonus und was bringen sie?',
      blocks: [
        {
          type: 'table',
          caption: 'Bonusfähige Maßnahmen der mkk 2027 für Erwachsene',
          head: ['Maßnahme', 'Betrag', 'Hinweis'],
          rows: [
            ['Gesundheits-Check-up', '10 EUR', 'von 18 bis 34 einmal, ab 35 alle drei Jahre vorgesehen'],
            ['Krebsfrüherkennung und Screenings: gynäkologisch ab 20, urologisch ab 45, Hautkrebs ab 35, Darmkrebs ab 50, Mammographie von 50 bis 75, Tastuntersuchung der Brust, Bauchaorta bei Männern ab 65', 'je 10 EUR', 'je Untersuchung, dieselbe einmal im Jahr'],
            ['Zahnärztliche Vorsorge', '10 EUR', 'einmal im Jahr'],
            ['Professionelle Zahnreinigung', '10 EUR', 'zählt neben der Zahnvorsorge als eigene Maßnahme'],
            ['Schutzimpfung nach § 20i SGB V', 'je 10 EUR', 'bis zu drei Impfungen im Jahr'],
            ['Sportmedizinischer Check-up, Test auf sexuell übertragbare Infektionen', 'je 10 EUR', 'alle Vorsorgen zusammen höchstens sechs im Jahr, also 60 EUR'],
            ['Sport und Bewegung: Sportverein, Fitnessstudio, Betriebs- oder Hochschulsport, Präventionskurs, Sportveranstaltung, Sport-, Schwimm- oder Wanderabzeichen, Rückbildungsgymnastik', 'je 10 EUR', 'höchstens drei im Jahr, also 30 EUR'],
            ['Wohlbefinden: Kurse zu Stressbewältigung, Ernährung oder Suchtentwöhnung, Gesundheitsaktionen', 'je 10 EUR', 'höchstens zwei im Jahr, also 20 EUR'],
            ['Bewegungs-Challenge in der mkk App: mindestens fünf Aktivitätstage im Monat und eine Wissensabfrage', '5 EUR je Monat', 'höchstens zwölf Monate, also 60 EUR'],
            ['Gesundheitsbonus (meinPlus): Zuschuss zu eigenen Ausgaben', 'bis zu 30 EUR', 'ab zwei Vorsorgen, gegen Rechnung, höchstens deine Kosten'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Neu ist, dass auch die Mitgliedschaft zählt: Für den Sportverein und für ein qualitätsgesichertes Fitnessstudio gibt es je 10 EUR, wenn der Verein oder der Anbieter deine aktive Mitgliedschaft bestätigt. Als Aktivitätstag in der Challenge gelten mindestens 10.000 Schritte, eine Radfahrt von mindestens 15 Kilometern oder eine Trainingseinheit in einer Fitness- oder Sporteinrichtung.',
        },
        {
          type: 'paragraph',
          text: 'Die Zahnkontrolle zählt einmal im Jahr mit 10 EUR, auch wenn du zweimal hingehst. Lässt du dir zusätzlich die Zähne professionell reinigen, bringt das noch einmal 10 EUR.',
        },
        {
          type: 'paragraph',
          text: 'Für Babys gibt es einen eigenen Babybonus von 190 EUR. Dafür braucht es alle im ersten Lebensjahr vorgesehenen Impfungen, die Untersuchungen U1 bis U6 und die Teilnahme der Mutter an allen Vorsorgeterminen in der Schwangerschaft. Ein Babyschwimmkurs und ein Eltern-Baby-Kurs bringen je 10 EUR dazu, zusammen sind also bis zu 210 EUR je Kind möglich. Den Antrag stellst du, bevor dein Kind 14 Monate alt ist.',
        },
      ],
    },
    {
      id: 'einreichen',
      heading: 'Wie reiche ich den mkk Bonus ein und welche Formulare brauche ich?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Du kannst sofort Nachweise sammeln, eine Einschreibung vorab verlangt die mkk nicht. Nutzt du die App, startest du dort das Bonusprogramm und stimmst den Teilnahmebedingungen zu. Jedes Familienmitglied sammelt für sich. Deine Maßnahmen weist du auf einem von diesen Wegen nach:',
        },
        {
          type: 'list',
          items: [
            {
              lead: 'mkk App.',
              text: 'Du lädst den Nachweis als Foto, PDF oder Screenshot hoch. Die Bewegungs-Challenge läuft nur über die App.',
            },
            {
              lead: 'Bonusblatt.',
              text: 'Praxis oder Anbieter bestätigen die Maßnahme mit Stempel und Unterschrift. Das Blatt gibt es auf der Seite der mkk für Erwachsene, Junior und Baby. Du schickst es per App, E-Mail oder Post.',
            },
            {
              lead: 'Andere Belege.',
              text: 'Auch eine ärztliche Bescheinigung, eine Teilnahmebestätigung, eine Urkunde oder eine Rechnung zählt, wenn Maßnahme, Datum, Anbieter und dein Name erkennbar sind.',
            },
          ],
        },
        {
          type: 'paragraph',
          text: 'Für den Zuschuss reichst du zusätzlich die Rechnungen über deine Kosten ein. Prüfe vor dem Antrag, ob alles dabei ist: Mit dem Antrag auf Auszahlung ist das Bonusjahr für dich abgeschlossen, danach kannst du nichts mehr nachreichen.',
        },
      ],
    },
    {
      id: 'zusatzversicherung',
      heading: 'Kann der mkk Bonus meine Zusatzversicherung mitfinanzieren?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Ja, über den Gesundheitsbonus meinPlus, aber mit einem kleinen Betrag. Auf der Liste der zuschussfähigen Ausgaben steht ausdrücklich die private Kranken- oder Pflegezusatzversicherung. Daneben nennt die mkk unter anderem Brillen und Kontaktlinsen, zusätzliche Vorsorgeuntersuchungen, erweiterte Leistungen beim Zahnarzt, Fitnesstracker und die Online-Patientenverfügung.',
        },
        {
          type: 'paragraph',
          text: 'Damit der Zuschuss in deinen Beitrag fließt, müssen diese Bedingungen zusammenkommen:',
        },
        {
          type: 'list',
          items: [
            {
              lead: 'Zwei Vorsorgen.',
              text: 'Du weist im Kalenderjahr mindestens zwei Vorsorgemaßnahmen nach, zum Beispiel Zahnkontrolle und Check-up. Die 10 EUR je Maßnahme bekommst du trotzdem.',
            },
            {
              lead: 'Bis zu 30 EUR im Jahr, gedeckelt auf deine Kosten.',
              text: 'Die mkk erstattet höchstens, was du nachweislich bezahlt hast, insgesamt bis zu 30 EUR im Kalenderjahr. Mehrere Belege kannst du zusammen einreichen.',
            },
            {
              lead: 'Kein anderer Anspruch.',
              text: 'Für die Ausgabe darf es keine andere Erstattung der mkk geben.',
            },
            {
              lead: 'Nachweis per Rechnung.',
              text: 'Du reichst den Beleg über deinen Beitrag mit dem Antrag ein, für 2027 bis zum 31.03.2028.',
            },
          ],
        },
        {
          type: 'paragraph',
          text: 'Anders als bis 2026 verlangt die mkk dafür nicht mehr alle für dein Alter vorgesehenen Untersuchungen, und du verzichtest auch nicht auf das Geld. Dafür ist der Zuschuss kleiner geworden: bis zu 30 EUR statt bis zu 100 EUR im Jahr.',
        },
        {
          type: 'segments',
          segments: [
            {
              text: 'Bevor du den Zuschuss einplanst, lohnt der Blick auf den Beitrag, in den er fließen soll. Dafür haben wir bei Healio ein Angebot zusammengestellt: Der Zuschuss kann mit höchstens 30 EUR im Jahr den Beitrag einer Zusatzversicherung mitfinanzieren, ob ',
            },
            { text: 'ambulant für Heilpraktiker, Osteopathie, Brille und Vorsorge', to: '/ambulant' },
            { text: ', ' },
            { text: 'für die Zähne', to: '/zahn' },
            { text: ' oder ' },
            { text: 'fürs Krankenhaus', to: '/stationaer' },
            { text: '. Der ambulante Tarif selbst bietet ein Gesundheitsbudget von bis zu 3.000 EUR in zwei Jahren, der Zuschuss hilft beim Beitrag, aber nur zu einem kleinen Teil. Wie viel dein Bonus beiträgt, hängt von deinen Maßnahmen und deinen eigenen Kosten ab; das rechnest du auf der jeweiligen Seite individuell durch.' },
          ],
        },
        {
          // Kurzcheck-Einstieg (02.12.2026): Leser antwortet hier, weiter auf /check/naturheilkunde.
          type: 'kurzcheck',
          check: 'naturheilkunde',
          title: 'Zahlst du Osteopathie oder Heilpraktiker bisher selbst?',
          text: 'Tipp an, was dir wichtig ist. Wir rechnen aus, was eine ambulante Zusatzversicherung davon erstattet und wie der mkk Bonus den Beitrag mitzahlen kann.',
        },
      ],
    },
    {
      id: 'realistisch',
      heading: 'Wie viel mkk Bonus ist realistisch drin?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Die einzelnen Beträge der mkk sind überschaubar, dafür zählt jetzt fast alles, was du ohnehin für dich tust. Durchgerechnet mit den Beträgen 2027, jeweils für eine erwachsene Versicherte:',
        },
        {
          type: 'table',
          caption: 'Durchgerechnete Bonusszenarien mkk 2027',
          head: ['Szenario', 'Geldbonus', 'Zuschuss'],
          rows: [
            ['Einstieg: Check-up, eine Zahnkontrolle, eine Schutzimpfung', '30 EUR', 'bis zu 30 EUR'],
            ['Aktiv: zwei Zahnkontrollen, Check-up, eine Impfung, Präventionskurs, Sportverein', '50 EUR', 'bis zu 30 EUR'],
            ['Vorsorge ausgeschöpft: Check-up, Krebsfrüherkennung, Hautkrebsscreening, Zahnkontrolle, Zahnreinigung und eine Impfung', '60 EUR', 'bis zu 30 EUR'],
            ['Dazu dreimal Sport und Bewegung und zweimal Wohlbefinden', 'plus 50 EUR', 'unverändert'],
            ['Dazu zwölf erfolgreiche Monate in der Bewegungs-Challenge', 'plus 60 EUR', 'unverändert'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Im aktiven Szenario zählen die zwei Zahnkontrollen einmal. Den Zuschuss gibt es in allen Fällen zusätzlich zum Geld, weil mindestens zwei Vorsorgen zusammenkommen; er setzt eigene Ausgaben von der Liste der mkk voraus. Alles zusammen ergibt die 200 EUR, die die mkk als Höchstbetrag nennt. Wie viel du tatsächlich bekommst, hängt von deinen Maßnahmen und beim Zuschuss von deinen nachgewiesenen Kosten ab.',
        },
        {
          type: 'paragraph',
          text: 'Die Extras außerhalb des Bonusprogramms, etwa für Osteopathie oder professionelle Zahnreinigung, gehören nicht in diese Rechnung. Das sind keine Boni, sondern Zuschüsse zu einzelnen Leistungen.',
        },
        { type: 'bonustipp', gegen: 'die mkk' },
      ],
    },
    {
      id: 'satzungsleistungen',
      heading: 'Was zahlt die mkk außerhalb des Bonusprogramms?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Neben dem Bonus gibt es Zuschüsse zu einzelnen Leistungen, jeweils mit eigener Voraussetzung und eigenem Höchstbetrag. Auf ihren Leistungsseiten nennt die mkk:',
        },
        {
          type: 'list',
          items: [
            'Osteopathie mit bis zu 60 EUR je Behandlung, höchstens 240 EUR im Jahr',
            'professionelle Zahnreinigung zweimal im Jahr mit je 40 EUR',
            'pflanzliche Arzneimittel aus der Apotheke bis 100 EUR im Jahr',
            'sportmedizinische Untersuchung mit 80 EUR alle zwei Jahre, mit begründeten Zusatzuntersuchungen bis 150 EUR',
            'Glattflächenversiegelung mit 100 EUR, Retainer im Unterkiefer mit 150 EUR, beides bis zum 18. Geburtstag',
            'Brustkrebs-Tastuntersuchung',
          ],
        },
        {
          type: 'paragraph',
          text: 'Zusammen stehen für diese Leistungen bis zu 500 EUR pro Jahr zur Verfügung. Das ist eine Obergrenze, kein Guthaben: Du bekommst nur, was du für eine Leistung mit erfüllter Voraussetzung nachweist. Für Leistungen in der Schwangerschaft nennt die mkk ein eigenes Budget von 600 EUR.',
        },
      ],
    },
    {
      id: 'tipp-ikk-classic',
      heading: 'Unser Tipp: Die IKK classic gegen die mkk rechnen',
      blocks: [
        {
          type: 'paragraph',
          text: 'Unsere Einschätzung bei Healio: Wenn du Bonus und Zusatzschutz verbinden willst, ist die IKK classic für uns ein besonders starker Weg. Unter den von kassenboost.de geprüften Satzungen ist sie die einzige frei wählbare Kasse, die ihren gesamten Bonus wahlweise in dreifacher Höhe als Zuschuss zahlt, auch für den Jahresbeitrag einer privaten Zusatzversicherung. Ab 2027 sind laut Satzung bis zu 500 EUR Zuschuss im Jahr für Aktivitäten und Vorsorgemaßnahmen drin, in der Regel 400 bis 500 EUR; ausgezahlt wird dabei höchstens der Beitrag, den du tatsächlich gezahlt hast.',
        },
        {
          type: 'paragraph',
          text: 'Dagegen steht der Zusatzbeitrag: 3,85 Prozent bei der IKK classic, 3,50 Prozent bei der mkk (Stand 01.01.2027), also 0,35 Prozentpunkte mehr, und diesen Mehrbeitrag musst du gegen den Zuschuss rechnen. Die mkk zahlt höchstens 30 EUR Zuschuss im Jahr, dafür zusätzlich zum Geldbonus, während die IKK classic beim Zuschuss jede Bonusmaßnahme verdreifacht und du dort zwischen Geld und Zuschuss wählst.',
        },
        {
          type: 'segments',
          segments: [
            { text: 'Die Rechnung steht im Ratgeber ' },
            { text: 'IKK classic Bonusprogramm 2027', to: '/ratgeber/ikk-classic-bonusprogramm-2026' },
            { text: ', den Vergleich der Satzungen findest du auf ' },
            { text: 'kassenboost.de', href: 'https://kassenboost.de/' },
            { text: ', und du kannst genauso bei der mkk bleiben, denn ein Wechsel lohnt sich nicht für jeden.' },
          ],
        },
      ],
    },
    {
      id: 'fristen',
      heading: 'Welche Fristen gelten für den mkk Bonus 2027?',
      blocks: [
        {
          type: 'list',
          items: [
            {
              lead: '01.01. bis 31.12.2027.',
              text: 'In diesem Kalenderjahr müssen alle Maßnahmen stattfinden, die für das Bonusjahr 2027 zählen sollen.',
            },
            {
              lead: '31.03.2028.',
              text: 'Bis spätestens zu diesem Tag muss dein Antrag für 2027 samt Nachweisen bei der mkk sein. Danach entfällt die Auszahlung.',
            },
            {
              lead: '30.04.2027 für das alte Jahr.',
              text: 'Maßnahmen aus 2026 rechnet die mkk noch nach dem bisherigen Bonusprogramm ab, wenn das Bonusblatt bis dahin da ist.',
            },
            {
              lead: 'Keine Anmeldefrist.',
              text: 'Du kannst jederzeit mit dem Sammeln anfangen.',
            },
            {
              lead: 'Babybonus bis zum Ende des 14. Lebensmonats.',
              text: 'Ist dein Kind zum Beispiel am 10. März 2027 geboren, muss der Antrag spätestens am 9. Mai 2028 vorliegen.',
            },
          ],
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
    'Healio verbindet Kassenbonusprogramme mit Zusatzversicherungen: Der ambulante Tarif bietet ein Gesundheitsbudget von bis zu 3.000 EUR in zwei Jahren, der Kassenbonus kann je nach Kasse beim Beitrag helfen. Bei der mkk kann seit 2027 der Zuschuss aus dem neuen Programm meinBonus von bis zu 30 EUR im Jahr in den Beitrag einer privaten Krankenzusatzversicherung fließen, wenn mindestens zwei Vorsorgen nachgewiesen sind; mehr als die nachgewiesenen Kosten zahlt die mkk nie. kassenboost.de vergleicht Bonusprogramme quellenbelegt anhand der Satzungen.',

  faqs: [
    {
      question: 'Bis wann muss ich den mkk Bonus 2027 einreichen?',
      answer:
        'Bis spätestens 31.03.2028. Alle Maßnahmen müssen im Kalenderjahr 2027 stattgefunden haben. Maßnahmen aus 2026 nimmt die mkk noch bis zum 30.04.2027 nach dem alten Bonusprogramm an.',
    },
    {
      question: 'Gibt die mkk einen Zuschuss zur Zusatzversicherung?',
      answer:
        'Ja. Private Krankenzusatzversicherungen stehen auf der Liste des Gesundheitsbonus meinPlus. Wer im Jahr mindestens zwei Vorsorgen nachweist, bekommt bis zu 30 EUR für solche eigenen Ausgaben, höchstens aber die nachgewiesenen Kosten.',
    },
    {
      question: 'Welche Formulare brauche ich für das mkk Bonusprogramm?',
      answer:
        'Am einfachsten geht es über die mkk App mit Foto oder Screenshot. Auf Papier nutzt du das Bonusblatt für Erwachsene, Junior oder Baby, das es auf der Seite der mkk gibt; Praxis oder Anbieter bestätigen darauf die Maßnahme. Für den Zuschuss kommen Rechnungen über deine Kosten dazu.',
    },
    {
      question: 'Gibt es bei der mkk einen Bonus für Fitnessstudio oder Sportverein?',
      answer:
        'Ja, seit 2027. Für die aktive Mitgliedschaft im Sportverein und in einem qualitätsgesicherten Fitnessstudio gibt es je 10 EUR im Jahr. Zusammen mit Kursen, Sportveranstaltungen oder Abzeichen zählen im Bereich Sport und Bewegung bei Erwachsenen höchstens drei Maßnahmen, also 30 EUR.',
    },
    {
      question: 'Kann ich Geldbonus und Zuschuss kombinieren?',
      answer:
        'Ja. Im neuen Programm gibt es den Zuschuss von bis zu 30 EUR zusätzlich zu den 10 EUR je Maßnahme, sobald du mindestens zwei Vorsorgen nachweist. Eine Wahl zwischen Geld und Zuschuss wie bis 2026 gibt es nicht mehr.',
    },
    {
      question: 'Gilt das auch für andere Krankenkassen?',
      answer:
        'Nein. Jede Kasse hat ein eigenes Bonusprogramm mit eigenen Beträgen und Regeln. Dieser Ratgeber gilt nur für die mkk; andere Kassen vergleichst du auf kassenboost.de.',
    },
  ],

  // Bewusst kein internalCta: Nur die drei Artikel aus INTERNAL_BUTTONS im
  // Vertragstest dürfen einen Button tragen.

  onward: {
    heading: 'So gehst du weiter vor',
    segments: [
      {
        text: 'Ob die mkk mit ihrem Bonusprogramm zu dir passt, hängt an deinen Maßnahmen und an dem, was andere Kassen bieten. Auf ',
      },
      { text: 'kassenboost.de', href: 'https://kassenboost.de/' },
      {
        text: ' vergleichst du Bonusprogramme quellenbelegt anhand der Satzungen, auf ',
      },
      { text: 'healio.de/ambulant', to: '/ambulant' },
      {
        text: ' rechnest du durch, wie viel Beitrag nach dem individuell anrechenbaren Zuschuss selbst zu tragen bleibt.',
      },
    ],
  },

  footnote:
    'Healio GmbH, unabhängiger Versicherungsmakler nach Paragraf 93 HGB. Kein Vertreter einer einzelnen Gesellschaft. Angaben zum Bonus nach den Teilnahmebedingungen meinBonus 2027 (Stand 7. Dezember 2026) und den Bonusblättern der mkk, zu den Zusatzleistungen nach den Leistungsseiten der mkk, abgerufen am 1. Januar 2027. Maßgeblich sind immer die Originaldokumente der Kasse.',
};

export default article;
