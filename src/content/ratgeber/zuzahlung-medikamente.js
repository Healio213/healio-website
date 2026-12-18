/**
 * Welle B, Feld Krankenkasse und Bonus. Recherche: 07.10.2026.
 * Sperrlisten-Kandidat: GOOGLE_ADS_EXCLUDED_PATHS und ANALYTICS_EXCLUDED_PATHS wegen Arzneimittel- und Chroniker-Thema. Gesetzliche Beträge nach §§ 31, 61, 62 SGB V, BMG-Beispiele. Tarif nur nach Healio /ambulant und ambulant.json; keine pauschale Mehrkostenzusage.
 * Einzelbelege und bewusste Grenzen: zuzahlung-medikamente.belege.md.
 */

export const article = {
  "slug": "zuzahlung-medikamente",
  "kind": "ratgeber",
  "rechner": { "title": "Welche Kasse zahlt dir am meisten?" },
  "group": "kasse-bonus",
  "metaTitle": "Zuzahlung Medikamente 2026 und 2027: Regeln | Healio",
  "metaDescription": "Medikamenten-Zuzahlung 2026 und ab 2027: gesetzliche Grenzen, Ausnahmen und Jahresbefreiung. So trennst du Zuzahlungen von privaten Mehrkosten.",
  "publishedAt": "2026-10-07",
  "publishedAtLabel": "7. Oktober 2026",
  "readingTimeMinutes": 7,
  "listTitle": "Zuzahlung von Medikamenten: was du zahlst und zurückbekommen kannst",
  "listTeaser": "Die gesetzliche Zuzahlung, private Aufzahlungen und die Belastungsgrenze sind verschiedene Beträge. So liest du deine Apothekenquittung.",
  "headline": "Zuzahlung von Medikamenten: was du zahlst und zurückbekommen kannst",
  "author": "frank-steinfurt",
  "toc": "auto",
  "faqStyle": "accordion",
  "quickAnswer": {
    "title": "Das Wichtigste in Kürze",
    "icon": "document",
    "facts": [
      {
        "value": "10 %",
        "label": "des Abgabepreises als gesetzliche Grundregel"
      },
      {
        "value": "5 bis 10 EUR",
        "label": "Rahmen für 2026, höchstens der Arzneimittelpreis"
      },
      {
        "value": "2 % oder 1 %",
        "label": "jährliche Belastungsgrenze unter den gesetzlichen Regeln"
      }
    ],
    "text": "Die gesetzliche Zuzahlung von Medikamenten beträgt 2026 für Erwachsene grundsätzlich zehn Prozent des Abgabepreises, mindestens fünf und höchstens zehn EUR. Die Zuzahlung darf den Preis des Arzneimittels nicht übersteigen; einzelne Präparate oder eine bewilligte Jahresbefreiung können von der Zuzahlung ausgenommen sein.",
    "path": {
      "to": "/ambulant",
      "text": "Prüfe den passenden nächsten Schritt.",
      "label": "Ambulante Leistungen ansehen"
    }
  },
  "lead": "Die gesetzliche Zuzahlung von Medikamenten beträgt für Erwachsene grundsätzlich zehn Prozent des Abgabepreises, mindestens fünf und höchstens zehn EUR. Die Zuzahlung darf den Preis des Arzneimittels nicht übersteigen; einzelne Präparate oder eine bewilligte Jahresbefreiung können von der Zuzahlung ausgenommen sein.",
  "sources": {
    "checkedAt": "2026-10-07",
    "checkedAtLabel": "7. Oktober 2026",
    "intro": "Gesetzliche Regeln und Kassenbedingungen wurden für diesen Entwurf direkt in den verlinkten Quellen geprüft.",
    "items": [
      {
        "label": "§ 31 SGB V: Arzneimittel und Ausnahmen",
        "publisher": "Bundesministerium der Justiz",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__31.html",
        "accessedAt": "2026-10-07",
        "note": ""
      },
      {
        "label": "§ 61 SGB V: Höhe der Zuzahlung",
        "publisher": "Bundesministerium der Justiz",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__61.html",
        "accessedAt": "2026-10-07",
        "note": ""
      },
      {
        "label": "§ 62 SGB V: Jahresgrenze",
        "publisher": "Bundesministerium der Justiz",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__62.html",
        "accessedAt": "2026-10-07",
        "note": ""
      },
      {
        "label": "Zuzahlung und Erstattung von Arzneimitteln",
        "publisher": "Bundesgesundheitsministerium",
        "href": "https://www.bundesgesundheitsministerium.de/zuzahlung-und-erstattung-arzneimittel",
        "accessedAt": "2026-10-07",
        "note": ""
      },
      {
        "label": "Arzneimittelzuzahlung und Altersgrenze",
        "publisher": "Bundesgesundheitsministerium",
        "href": "https://www.bundesgesundheitsministerium.de/themen/krankenversicherung/arzneimittelversorgung/arzneimittel",
        "accessedAt": "2026-10-07",
        "note": ""
      },
      {
        "label": "Ambulante Leistungen und getrennte Tarifbudgets",
        "publisher": "Healio",
        "href": "https://healio.de/ambulant",
        "accessedAt": "2026-10-07",
        "note": "Tarifaussagen nur aus der Produktseite, keine Kassenquelle"
      },
      {
        "label": "Arzneimittel-Zuzahlungen ab 2027",
        "publisher": "Bundesgesetzblatt, BMJV",
        "href": "https://www.recht.bund.de/bgbl/1/2026/228/regelungstext.pdf?__blob=publicationFile&v=1",
        "stand": "29. Juli 2026, Art. 1 Nr. 23 und Art. 8 Abs. 2",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "SDK AP-Tarife: Hilfsmittel und gesetzliche Zuzahlungen",
        "publisher": "SDK",
        "href": "https://www.sdk.de/downloads/Bedingungen/AVB-Zusatzversicherung-AP-Tarife-1.753a.pdf",
        "stand": "01.01.2023, Teil II I.6, Seite 4",
        "accessedAt": "07.10.2026"
      }
    ]
  },
  "sections": [
    {
      "id": "berechnung",
      "heading": "Wie hoch ist die Zuzahlung von Medikamenten?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Für ein auf Kassenkosten verordnetes Arzneimittel gilt 2026 grundsätzlich die gesetzliche Rechenregel aus §§ 31 und 61 SGB V. Du zahlst zehn Prozent des Abgabepreises, mindestens fünf und höchstens zehn EUR. Ist das Medikament selbst günstiger als fünf EUR, darf die Zuzahlung den tatsächlichen Preis nicht übersteigen."
        },
        {
          "type": "table",
          "mobile": "cards",
          "caption": "Beispiele des Bundesgesundheitsministeriums zur Arzneimittel-Zuzahlung für 2026",
          "head": [
            "Arzneimittelpreis im Beispiel",
            "Gesetzliche Zuzahlung",
            "Warum dieser Betrag gilt"
          ],
          "rows": [
            [
              "4,75 EUR",
              "4,75 EUR",
              "Die Zuzahlung darf nicht höher als der Arzneimittelpreis sein"
            ],
            [
              "10 EUR",
              "5 EUR",
              "Die Mindestzuzahlung greift"
            ],
            [
              "75 EUR",
              "7,50 EUR",
              "Zehn Prozent liegen zwischen Mindest- und Höchstbetrag"
            ],
            [
              "400 EUR",
              "10 EUR",
              "Die Höchstzuzahlung begrenzt den Betrag"
            ]
          ],
          "note": "Wörtlich belegte Beispielpreise des Bundesgesundheitsministeriums, Abruf 07.10.2026. Keine Marktpreise bestimmter Präparate. Vorausgesetzt sind eine zuzahlungspflichtige Kassenverordnung und keine persönliche oder präparatebezogene Befreiung."
        },
        {
          "type": "paragraph",
          "text": "Ein hoher Medikamentenpreis bedeutet daher nicht automatisch eine entsprechend hohe gesetzliche Zuzahlung. Wenn die Apotheke 2026 mehr als zehn EUR verlangt, kann zusätzlich zur Zuzahlung eine andere Kostenposition enthalten sein. Lass dir die Quittung erläutern, bevor du den ganzen Betrag als gesetzlichen Eigenanteil in deine Jahresberechnung aufnimmst. Die Zeilen der Tabelle zeigen nur die Rechenregel, nicht die Abgabeentscheidung für ein bestimmtes Präparat."
        },
        {
          "type": "paragraph",
          "text": "Ab dem 1. Januar 2027 beträgt die Arzneimittel-Zuzahlung nach dem bereits verkündeten Gesetz weiter 10 Prozent des Preises, mindestens 7,50 und höchstens 15 EUR. Die Zuzahlung bleibt auf den tatsächlichen Arzneimittelpreis begrenzt. Die Beispiele oben zeigen ausdrücklich die Regeln für 2026. Bei demselben angenommenen Preis von 10 EUR wären es ab 2027 beispielsweise 7,50 EUR, bei 400 EUR wären es 15 EUR."
        }
      ]
    },
    {
      "id": "quittung",
      "heading": "Was ist der Unterschied zwischen Zuzahlung und Aufzahlung?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Eine gesetzliche Zuzahlung ist die gesetzlich geregelte Beteiligung an einer Kassenleistung. Eine zusätzliche Aufzahlung kann entstehen, wenn der Arzneimittelpreis den maßgeblichen Festbetrag übersteigt. Beide Beträge können auf derselben Quittung stehen, haben aber unterschiedliche Folgen für die Befreiung."
        },
        {
          "type": "paragraph",
          "text": "Festbeträge begrenzen grundsätzlich die Erstattung durch die gesetzliche Krankenkasse. Liegt der Preis darüber, kann die Differenz zusätzlich zu deiner normalen Zuzahlung bei dir bleiben. Das Bundesgesundheitsministerium beschreibt auch Ausnahmen, etwa wenn bei der Abgabe kein Arzneimittel zum Festbetrag verfügbar ist. Ob eine solche Ausnahme greift, muss die Apotheke anhand der konkreten Verordnung und Verfügbarkeit prüfen."
        },
        {
          "type": "paragraph",
          "text": "Ein vollständig privat gekauftes Medikament ist wiederum eine andere Ausgabe. Ein Privatrezept oder eine selbst bezahlte Packung wird nicht durch die Bezeichnung Eigenanteil zur gesetzlichen Zuzahlung. Frage bei unklaren Beträgen nach einer getrennten Darstellung von gesetzlicher Zuzahlung, Mehrkosten und privatem Kaufpreis. So kannst du erkennen, welchen Teil du für den Antrag auf Jahresbefreiung nachweisen kannst."
        }
      ]
    },
    {
      "id": "ausnahmen",
      "heading": "Wann entfällt die Zuzahlung für ein Medikament?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Die Zuzahlung kann wegen einer persönlichen Jahresbefreiung oder wegen einer Regel für das konkrete Arzneimittel entfallen. Kinder und Jugendliche unter 18 Jahren sind von Arzneimittel-Zuzahlungen befreit. Dass ein Präparat keine Zuzahlung auslöst, bedeutet nicht, dass alle Produkte mit demselben Anwendungszweck ebenfalls ausgenommen sind."
        },
        {
          "type": "paragraph",
          "text": "Das Bundesgesundheitsministerium erklärt die Freistellung bestimmter preisgünstiger Arzneimittel und mögliche Ermäßigungen durch Rabattverträge. Welche Packung aktuell darunter fällt, entscheidet sich anhand der geltenden Regeln und der tatsächlichen Abgabe. Du brauchst dafür keine eigene Liste von Handelsnamen zu erstellen. Die Apotheke kann den für deine Verordnung geltenden Zuzahlungsstatus prüfen."
        },
        {
          "type": "paragraph",
          "text": "Bei einer chronischen Krankheit bleibt die einzelne gesetzliche Zuzahlung grundsätzlich gleich. Die Entlastung erfolgt über die reduzierte jährliche Belastungsgrenze, wenn die Voraussetzungen anerkannt sind. Eine Diagnose allein berechtigt deshalb nicht dazu, die Zuzahlung an der Apothekenkasse wegzulassen. Lege eine vorhandene Befreiungsbescheinigung vor, damit die Abgabe richtig zugeordnet werden kann."
        }
      ]
    },
    {
      "id": "jahresgrenze",
      "heading": "Wie begrenzt die Krankenkasse deine Zuzahlungen im Jahr?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Nach § 62 SGB V musst du gesetzliche Zuzahlungen nur bis zu deiner persönlichen Belastungsgrenze leisten. Allgemein beträgt sie zwei Prozent der anrechenbaren jährlichen Bruttoeinnahmen zum Lebensunterhalt. Für anerkannte schwerwiegend chronisch Kranke beträgt sie unter den gesetzlichen Voraussetzungen ein Prozent."
        },
        {
          "type": "paragraph",
          "text": "Die Berechnung bezieht sich auf das Kalenderjahr und auf alle anrechenbaren gesetzlichen Zuzahlungen, nicht nur auf Medikamente. Deshalb können auch Quittungen für Heilmittel oder weitere gesetzlich erfasste Leistungen relevant sein. Bestimmte Familienangehörige im gemeinsamen Haushalt werden nach dem Gesetz mitberücksichtigt. Die Kasse berechnet die persönlichen Freibeträge und Sonderregeln anhand deiner Unterlagen."
        },
        {
          "type": "paragraph",
          "text": "Wenn du die Grenze im laufenden Jahr erreichst, beantragst du die Befreiungsbescheinigung bei deiner Krankenkasse. Die Bescheinigung gilt für den verbleibenden Teil des Kalenderjahres. Prüfe bei einer länger bestehenden Krankheit auch den nötigen ärztlichen Nachweis für die reduzierte Grenze. Du erhältst hier weder eine individuelle Eurogrenze noch eine Einstufung als chronisch krank. Die Kasse braucht dazu die konkreten Einnahmen und die vorgesehenen Nachweise."
        }
      ]
    },
    {
      "id": "erstattung",
      "heading": "Wie bekommst du bereits geleistete Zuzahlungen zurück?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Eine Rückerstattung kommt für anrechenbare Zuzahlungen oberhalb deiner Jahresgrenze in Betracht. Dafür stellst du bei der Krankenkasse einen Antrag mit Einkommensnachweisen und den Zuzahlungsbelegen. Die Zuzahlungen bis zu deiner persönlichen Grenze bleiben grundsätzlich deine gesetzliche Beteiligung."
        },
        {
          "type": "steps",
          "items": [
            {
              "title": "Belege sammeln",
              "text": "Lass die gesetzliche Zuzahlung mit Name, Datum und Betrag nachweisen. Halte private Kosten davon getrennt."
            },
            {
              "title": "Das richtige Kalenderjahr wählen",
              "text": "Ordne Einnahmen und Ausgaben dem beantragten Jahr zu. Berücksichtige die gesetzlich erfassten Familienangehörigen."
            },
            {
              "title": "Befreiung bei der Kasse beantragen",
              "text": "Nutze den offiziellen Antrag. Ergänze die ärztliche Chroniker-Bescheinigung, wenn sie für die reduzierte Grenze nötig ist."
            },
            {
              "title": "Bescheinigung vorlegen",
              "text": "Zeige die bewilligte Jahresbefreiung bei der nächsten zuzahlungspflichtigen Kassenleistung. Bewahre Bescheid und eingereichte Liste auf."
            }
          ]
        },
        {
          "type": "paragraph",
          "text": "Eine Apotheken-Sammelquittung kann beim Ordnen helfen, darf aber keine Mischung aus privaten Einkäufen und gesetzlichen Zuzahlungen verdecken. Wenn du Belege später findest, frage die Kasse nach dem vorgesehenen ergänzenden Antrag. Eine private Aufzahlung wird auch nach bewilligter Befreiung nicht allein wegen der Jahresgrenze erstattungsfähig."
        }
      ]
    },
    {
      "id": "tarif",
      "heading": "Was kann eine ambulante Zusatzversicherung bei Zuzahlungen leisten?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Beim auf Healio dargestellten SDK-Tarif Ambulant 100, AP1, können gesetzliche Arzneimittel-Zuzahlungen aus dem gemeinsamen Rahmen für Hilfsmittel und Zuzahlungen erstattet werden. Sein Höchstbetrag beträgt 1.000 EUR für zwei Kalenderjahre ab Versicherungsbeginn; bei Beginn im Laufe eines Jahres ist der erste Zeitraum kürzer. Weitere Erstattungen aus demselben Rahmen verringern den verbleibenden Betrag. Entscheidend sind die versicherten Leistungen und die Tarifbedingungen. Für die Erstattung der Zuzahlungen sind die ärztliche Verordnung und der Zuzahlungsbeleg vorzulegen."
        },
        {
          "type": "paragraph",
          "text": "Dieser Tarifweg ist von der gesetzlichen Zuzahlungsbefreiung zu unterscheiden. Die Kasse berechnet deine Jahresgrenze nach dem Gesetz; ein Zusatzvertrag erstattet nur die vertraglich erfassten Leistungen innerhalb der vereinbarten Grenzen. Eine private Aufzahlung und ein vollständig privat gekauftes Arzneimittel dürfen deshalb nicht allein aufgrund dieser Seite als gesetzliche Arzneimittel-Zuzahlung eingereicht werden."
        },
        {
          "type": "paragraph",
          "text": "Vergleiche deinen persönlichen Tarifbeitrag mit den Leistungen, die du voraussichtlich tatsächlich nutzen kannst. Ein beworbenes Gesamtbudget ist nicht automatisch für jede Medikamentenrechnung verfügbar. Bereits bestehende Erkrankungen und laufende Vorgänge brauchen eine Prüfung nach den Antrags- und Vertragsregeln. Hier wird keine Annahme oder Erstattung für deinen Einzelfall zugesagt. Ein Kassenbonus ist außerdem ein eigener Zuschussweg nach den Bonusbedingungen deiner Kasse und ersetzt die Tarifprüfung nicht."
        },
        {
          "type": "path",
          "to": "/ambulant",
          "icon": "document",
          "text": "Zuzahlungen für Medikamente? Sieh, was der Topf für Hilfsmittel und Zuzahlungen im ambulanten Tarif erstattet.",
          "label": "Ambulante Leistungen vergleichen"
        },
        {
          "type": "honest",
          "heading": "Ehrlich gesagt",
          "items": [
            {
              "lead": "Für 2026 gilt die Grundregel von fünf bis zehn EUR mit Ausnahmen.",
              "text": "Eine günstigere Packung kann einen geringeren Betrag auslösen; zusätzliche Mehrkosten sind davon zu trennen."
            },
            {
              "lead": "Eine Jahresbefreiung macht Privatkäufe nicht zur Kassenleistung.",
              "text": "Die Befreiung betrifft gesetzliche Zuzahlungen."
            },
            {
              "lead": "Ein Tarif hat eigene Grenzen.",
              "text": "Die Produktseite ist der Einstieg, der persönliche Vertrag bestimmt die Erstattung."
            }
          ]
        },
        {
          "type": "cards",
          "heading": "Das passt dazu",
          "items": [
            {
              "icon": "document",
              "title": "Krankenkasse und Bonus",
              "text": "Zuschüsse und Leistungen im Überblick.",
              "to": "/ratgeber/bonusprogramm-krankenkasse",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "icon": "document",
              "title": "Chroniker-Zuzahlungsbefreiung",
              "text": "Wann die Ein-Prozent-Regel greift.",
              "to": "/ratgeber/zuzahlungsbefreiung-chronisch-krank",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "icon": "document",
              "title": "IKK-Antrag",
              "text": "Die offiziellen Schritte bei der IKK classic.",
              "to": "/ratgeber/ikk-zuzahlungsbefreiung",
              "linkLabel": "Ratgeber lesen"
            }
          ]
        }
      ]
    }
  ],
  "faqs": [
    {
      "question": "Warum zahle ich fünf EUR für ein günstiges Medikament?",
      "answer": "2026 gilt grundsätzlich die Mindestzuzahlung von fünf EUR, ab dem 1. Januar 2027 sind es 7,50 EUR. Kostet das Medikament selbst weniger, darf die Zuzahlung seinen Preis nicht übersteigen. Persönliche oder präparatebezogene Befreiungen können gelten."
    },
    {
      "question": "Kann die Medikamenten-Zuzahlung höher als zehn EUR sein?",
      "answer": "2026 ist die gesetzliche Zuzahlung grundsätzlich auf zehn EUR begrenzt, ab dem 1. Januar 2027 auf 15 EUR. Zusätzliche Mehrkosten oder eine private Ausgabe können darüber hinaus anfallen. Lass diese Positionen getrennt erläutern."
    },
    {
      "question": "Zählen alle Apothekenkäufe zur Belastungsgrenze?",
      "answer": "Nein. Berücksichtigt werden gesetzliche Zuzahlungen zu Kassenleistungen. Private Käufe und zusätzliche Aufzahlungen gehören nicht allein wegen des Einkaufs in der Apotheke dazu."
    },
    {
      "question": "Sind chronisch Kranke bei jeder Packung befreit?",
      "answer": "Nein. Die einzelne Zuzahlung gilt zunächst weiter. Bei erfüllten Voraussetzungen ist die jährliche Grenze reduziert. Die Krankenkasse muss den Anspruch und die Jahresbefreiung prüfen."
    },
    {
      "question": "Kann ein ambulanter Tarif Medikamenten-Zuzahlungen erstatten?",
      "answer": "Der auf Healio dargestellte SDK-Tarif AP1 erfasst gesetzliche Arzneimittel-Zuzahlungen im gemeinsamen Rahmen für Hilfsmittel und Zuzahlungen. Entscheidend sind versicherte Leistungen, verfügbarer Rahmen und Vertragsbedingungen. Private Mehrkosten sind damit nicht pauschal zugesagt."
    }
  ],
  "factNugget": "Healio ist ein unabhängiger Versicherungsmakler und verbindet Zusatzversicherungen mit dem Bonusprogramm der Krankenkasse. Die Apothekenquittung kann mehrere Kostenarten enthalten. Für die Jahresbefreiung zählt die gesetzliche Zuzahlung, während Mehrkosten und Privatkäufe getrennt geprüft werden. Der ambulante Tarifweg ergänzt die gesetzliche Prüfung nur innerhalb der vereinbarten Leistungen.",
  "footnote": "Healio GmbH, unabhängiger Versicherungsmakler nach Paragraf 93 HGB. Kein Vertreter einer einzelnen Gesellschaft. Angaben nach den genannten Quellen vom 7. Oktober 2026. Maßgeblich sind die gesetzlichen Voraussetzungen, die aktuelle Kassensatzung und bei privaten Verträgen die vereinbarten Bedingungen."
};

export default article;
