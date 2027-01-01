/**
 * Welle B, Feld kasse_bonus. Recherche und Entwurf: 7. Oktober 2026.
 * Quellen und Einzelbelege: zusatzbeitrag-rentner.belege.md.
 * Bewusste Grenzen: Keine Betriebsrentenberechnung, keine PKV-Zuschusszahlen, keine pauschale Übertragung der zweimonatigen Wirkung auf freiwillige Mitgliedsbeiträge oder Kassenwechsel. Die DRV-Meldung vom 23.03.2026 nennt im PKV-Abschnitt einen abweichenden Durchschnitt; nur den konsistenten GKV-Abschnitt verwendet. Kassenbeiträge vor Einbau aktualisieren.
 */
export const article = {
  "slug": "zusatzbeitrag-rentner",
  "kind": "ratgeber",
  "rechner": { "title": "Welche Kasse zahlt dir am meisten?" },
  "group": "kasse-bonus",
  "metaTitle": "Krankenkassen Zusatzbeitrag Rentner 2027: Anteil | Healio",
  "metaDescription": "Zusatzbeitrag für Rentner 2027: Anteil der Rentenversicherung, Wirkung ab März und eigene Beispiele. Gesetzliche Rente und weitere Einnahmen trennen.",
  "publishedAt": "2026-10-07",
  "publishedAtLabel": "7. Oktober 2026",
  "updatedAt": "2027-01-01",
  "updatedAtLabel": "1. Januar 2027",
  "readingTimeMinutes": 7,
  "listTitle": "Krankenkassen-Zusatzbeitrag für Rentner 2027: Wer zahlt was?",
  "listTeaser": "Den Zusatzbeitrag aus einer gesetzlichen Rente tragen pflichtversicherte Rentner und die Rentenversicherung jeweils zur Hälfte. Änderungen des Zusatzbeitragssatzes wirken für diese Rentenbeiträge gesetzlich erst vom ersten Tag des zweiten folgenden Kalendermonats an.",
  "headline": "Krankenkassen-Zusatzbeitrag für Rentner 2027: Wer zahlt was?",
  "author": "frank-steinfurt",
  "toc": "auto",
  "faqStyle": "accordion",
  "quickAnswer": {
    "title": "Das Wichtigste in Kürze",
    "icon": "comparison",
    "facts": [
      {
        "value": "50 Prozent",
        "label": "des Zusatzbeitrags aus der gesetzlichen Rente trägt die RV"
      },
      {
        "value": "2 Monate später",
        "label": "wirkt eine Änderung des Zusatzbeitragssatzes"
      }
    ],
    "text": "Den Zusatzbeitrag aus einer gesetzlichen Rente tragen pflichtversicherte Rentner und die Rentenversicherung jeweils zur Hälfte.",
    "path": {
      "to": "/kassenbonus",
      "text": "Als Rentner mehr vom Kassenbonus haben",
      "label": "Kassenbonus ansehen"
    }
  },
  "lead": "Deine Kasse erhöht den Zusatzbeitrag und du fragst dich, was das für deine Rente heißt? Änderungen des Zusatzbeitragssatzes wirken für Beiträge aus der gesetzlichen Rente gesetzlich erst vom ersten Tag des zweiten folgenden Kalendermonats an.",
  "sections": [
    {
      "id": "regel",
      "heading": "Welcher Zusatzbeitrag gilt für Rentner 2027?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Für die Krankenversicherung aus einer gesetzlichen Rente gilt der individuelle Zusatzbeitrag der jeweiligen Krankenkasse. Es gibt keinen eigenen Zusatzbeitragssatz nur für Rentner oder ein bestimmtes Bundesland. Regional geöffnete Kassen können sich im Preis unterscheiden; innerhalb derselben Kasse entscheidet die Beitragsregel und nicht der Wohnort über den Satz."
        },
        {
          "type": "paragraph",
          "text": "Der amtliche durchschnittliche Zusatzbeitrag von 2,9 Prozent für 2027 ist nicht automatisch dein Kassensatz. Beim Vergleich brauchst du den tatsächlich geltenden Zusatzbeitrag deiner Kasse. Den findest du in der amtlichen Liste des GKV-Spitzenverbandes. Für die dort aufgeführten Kassen wird auch angegeben, ob sie bundesweit oder nur regional geöffnet sind."
        },
        {
          "type": "paragraph",
          "text": "Aus der gesetzlichen Rente gilt zusätzlich der allgemeine Beitragssatz von 14,6 Prozent. Beide Bestandteile bilden den Krankenversicherungsbeitrag. Die Pflegeversicherung wird gesondert berechnet. Wenn deine Rentenüberweisung kleiner wird, solltest du daher prüfen, welche Abzugsposition sich verändert hat, statt jede Differenz dem Zusatzbeitrag zuzuordnen."
        }
      ]
    },
    {
      "id": "aufteilung",
      "heading": "Wer zahlt den Zusatzbeitrag aus deiner Rente?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Bist du in der Krankenversicherung der Rentner pflichtversichert, trägt die Rentenversicherung die Hälfte des Krankenversicherungsbeitrags aus der gesetzlichen Rente. Das schließt den individuellen Zusatzbeitrag ein. Für diesen hälftigen Beitrag brauchst du nach der Information der Deutschen Rentenversicherung keinen gesonderten Zuschussantrag."
        },
        {
          "type": "paragraph",
          "text": "Deinen Anteil behält die Rentenversicherung im Beitragsverfahren von der Rente ein. Die Angabe eines Zusatzbeitrags von beispielsweise 2,69 Prozent bedeutet deshalb nicht, dass du diesen vollen Anteil allein aus der Bruttorente trägst. Für die gesetzliche Rente sind es bei diesem Satz rechnerisch 1,345 Prozent, zusätzlich zu deinem Anteil am allgemeinen Beitrag."
        },
        {
          "type": "table",
          "mobile": "cards",
          "caption": "Eigene Monatsrechnung bei angenommener Bruttorente von 2.000 EUR",
          "head": [
            "Kassenbeispiel 2027",
            "Zusatzbeitrag insgesamt",
            "Dein Anteil Zusatzbeitrag",
            "Dein gesamter KV-Anteil"
          ],
          "rows": [
            [
              "TK, 2,69 Prozent",
              "53,80 EUR",
              "26,90 EUR",
              "172,90 EUR"
            ],
            [
              "BARMER, 3,29 Prozent",
              "65,80 EUR",
              "32,90 EUR",
              "178,90 EUR"
            ]
          ],
          "note": "Eigene Rechnung ohne Pflegeversicherung: 2.000 EUR × Kassensatz ÷ 100; davon jeweils die Hälfte für Rentner und Rentenversicherung. Gesamter eigener KV-Anteil = 2.000 EUR × (14,6 + Zusatzbeitrag) ÷ 100 ÷ 2. Kassensätze aus der amtlichen Liste vom 01.01.2027. Annahme: nur gesetzliche Rente, Pflichtversicherung und der jeweilige Satz ist bereits für den Rentenbeitrag wirksam."
        },
        {
          "type": "paragraph",
          "text": "Der Unterschied beträgt in diesem Beispiel 6 EUR im Monat und über zwölf volle Monate 72 EUR. Dies ist ein Unterschied vor steuerlichen Auswirkungen. Mit einer anderen Bruttorente verändert sich der Betrag entsprechend. Ein Wechsel mitten im Jahr führt nicht automatisch zur vollen hier gezeigten Jahresdifferenz. Verwende für deine Rechnung den Bruttorentenbetrag, nicht den ausgezahlten Nettobetrag."
        }
      ]
    },
    {
      "id": "zeitpunkt",
      "heading": "Warum steigt der Abzug oft erst im März?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Ändert eine Kasse ihren Zusatzbeitrag zum ersten Januar, wird der geänderte Satz für Beiträge aus gesetzlichen Renten grundsätzlich erst am ersten März berücksichtigt. Grundlage ist § 247 SGB V. Hat deine Kasse zum 1. Januar 2027 erhöht, siehst du den höheren Abzug bei der gesetzlichen Rente also erst ab März 2027. Die Deutsche Rentenversicherung hat diesen Ablauf bereits zum Jahresbeginn 2026 ausdrücklich erläutert."
        },
        {
          "type": "table",
          "mobile": "cards",
          "caption": "Eigene Kalenderanwendung für eine Satzänderung innerhalb derselben Kasse",
          "head": [
            "Zusatzbeitrag ändert sich ab",
            "Für gesetzliche Rentenbeiträge grundsätzlich ab"
          ],
          "rows": [
            [
              "1. Januar 2027",
              "1. März 2027"
            ],
            [
              "1. Juli 2027",
              "1. September 2027"
            ],
            [
              "1. Oktober 2027",
              "1. Dezember 2027"
            ]
          ],
          "note": "Eigene Anwendung von § 247 SGB V: erster Tag des zweiten auf die Änderung folgenden Kalendermonats. Das Gesetz nimmt ausländische Renten ausdrücklich von dieser Verzögerungsregel aus. Keine Berechnung freiwilliger Mitgliedsbeiträge oder eines Kassenwechsels."
        },
        {
          "type": "paragraph",
          "text": "Die Verzögerung gilt nach der gesetzlichen Formulierung für Änderungen, nicht nur für Erhöhungen. Wann du die Überweisung tatsächlich siehst, hängt zusätzlich von der Rentenzahlung ab. Die Rentenversicherung beschreibt für die Märzänderung einen Hinweis auf dem Kontoauszug und schriftliche Bescheide in Ausnahmefällen. Ein fehlender Brief bedeutet deshalb nicht, dass dein Beitrag unverändert geblieben ist."
        }
      ]
    },
    {
      "id": "weitere-einnahmen",
      "heading": "Zahlt die Rentenversicherung auch für deine Betriebsrente mit?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Die hälftige Beteiligung aus der gesetzlichen Rente lässt sich nicht auf jede andere Einkunft übertragen. Das Bundesgesundheitsministerium beschreibt für pflichtversicherte Rentner Beiträge aus Versorgungsbezügen oder relevantem Arbeitseinkommen aus Selbstständigkeit als allein vom Rentner zu tragen. Eine Betriebsrente gehört daher nicht in dieselbe Beispielrechnung wie die gesetzliche Rente."
        },
        {
          "type": "paragraph",
          "text": "Für Betriebsrenten können zusätzliche gesetzliche Freibetragsregeln relevant sein. Diese Seite berechnet keine Betriebsrente und mischt deren Sonderregeln nicht in den Rentenvergleich. Wenn du mehrere Einnahmearten hast, lass dir von der Kasse zeigen, auf welche Grundlage jede Abzugsposition entfällt. So vergleichst du den Beitrag aus deiner Rente und die Beiträge aus weiteren Einnahmen getrennt."
        },
        {
          "type": "paragraph",
          "text": "Bei freiwillig versicherten Rentnern können neben Rente und Versorgungsbezügen auch weitere Einnahmen wie Einkünfte aus Vermietung oder Kapitalvermögen in die Beitragsbemessung einfließen. Eine pauschale Rechnung nur mit der gesetzlichen Rente unterschätzt dann möglicherweise die Beiträge. Maßgeblich ist dein Mitgliedsstatus und der konkrete Beitragsbescheid."
        }
      ]
    },
    {
      "id": "freiwillig",
      "heading": "Was gilt bei freiwilliger gesetzlicher Krankenversicherung?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Freiwillig gesetzlich versicherte Rentner können für den Beitrag aus ihrer gesetzlichen Rente einen Zuschuss der Rentenversicherung beantragen. Die Deutsche Rentenversicherung nennt dafür den halben allgemeinen Beitrag und die Hälfte des individuellen Zusatzbeitrags auf Grundlage der Bruttorente. Die Rentenversicherung empfiehlt, den Zuschuss zusammen mit der Rente zu beantragen."
        },
        {
          "type": "paragraph",
          "text": "Dieser Zuschuss deckt nicht automatisch die Hälfte sämtlicher GKV-Beiträge aus allen Einnahmen. Stelle daher zwei Unterlagen nebeneinander: den Beitragsbescheid deiner Kasse und die Zuschussentscheidung der Rentenversicherung. Der Zuschuss zur freiwilligen gesetzlichen Krankenversicherung und derjenige zu einer privaten Krankenversicherung folgen unterschiedlichen Berechnungsregeln. Hier wird nur der gesetzliche Fall beschrieben."
        }
      ]
    },
    {
      "id": "wechsel",
      "heading": "Lohnt sich ein Kassenvergleich für Rentner?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Ein Vergleich zeigt, wie groß dein Beitragsunterschied tatsächlich wäre. Je niedriger deine beitragspflichtige Grundlage, desto kleiner fällt der absolute Unterschied bei derselben Prozentdifferenz aus. Prüfe daneben die Satzungsleistungen, das Bonusprogramm, Erreichbarkeit und die Abläufe für bereits genehmigte Leistungen."
        },
        {
          "type": "paragraph",
          "text": "Für den regulären Kassenwechsel gelten grundsätzlich zwölf Monate Bindung und die zwei vollen folgenden Kalendermonate bis zum Mitgliedschaftsende. Bei einer Zusatzbeitragserhöhung besteht grundsätzlich ein Sonderkündigungsrecht bis Ende des Erhöhungsmonats. Die spätere Berücksichtigung bei Rentenbeiträgen verschiebt diesen Erhöhungsmonat nicht automatisch. Warte daher nicht erst auf einen geänderten Rentenzahlbetrag, wenn du wegen einer Beitragserhöhung wechseln möchtest."
        },
        {
          "type": "honest",
          "heading": "Ehrlich gesagt",
          "items": [
            {
              "lead": "Die Rechnung betrifft nur die gesetzliche Rente.",
              "text": "Betriebsrenten, ausländische Renten, Arbeitseinkommen und freiwillige Mitgliedschaften können andere Regeln auslösen."
            },
            {
              "lead": "Beitrag und Auszahlung sind verschiedene Zeitpunkte.",
              "text": "Für die Wirkung zählt die gesetzliche Rentenbeitragsregel, für den Kontoeingang zusätzlich der Auszahlungstermin."
            },
            {
              "lead": "Die jährliche Differenz setzt ein volles Jahr voraus.",
              "text": "Bei einem späteren Wechsel oder einer weiteren Satzänderung verändert sich die tatsächliche Summe."
            }
          ]
        },
        {
          "type": "path",
          "to": "/kassenbonus",
          "icon": "comparison",
          "text": "Neben dem Beitrag zählt, was deine Kasse dir als Bonus zahlt. Sieh nach, wie du ihn nutzen kannst.",
          "label": "Kassenbonus ansehen"
        }
      ]
    },
    {
      "id": "weiterlesen",
      "heading": "Welche Ratgeber helfen dir weiter?",
      "blocks": [
        {
          "type": "cards",
          "items": [
            {
              "icon": "bonus",
              "title": "Krankenkasse und Bonus im Überblick",
              "text": "Leistungen und Bonusprogramme getrennt vergleichen.",
              "to": "/ratgeber/bonusprogramm-krankenkasse",
              "linkLabel": "Zur Bereichsseite"
            },
            {
              "icon": "document",
              "title": "Krankenkasse wechseln als Rentner",
              "text": "Mitgliedschaft und Ablauf beim Wechsel.",
              "to": "/ratgeber/krankenkasse-wechseln-rentner",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "icon": "document",
              "title": "Zusatzbeitrag 2027",
              "text": "Kassensätze und Unterschiede verständlich erklärt.",
              "to": "/ratgeber/zusatzbeitrag-krankenkasse-2026",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "icon": "document",
              "title": "Zuzahlungsbefreiung für Rentner",
              "text": "Die jährliche Belastungsgrenze ist eine andere Rechnung.",
              "to": "/ratgeber/zuzahlungsbefreiung-rentner",
              "linkLabel": "Ratgeber lesen"
            }
          ]
        }
      ]
    }
  ],
  "factNugget": "Healio ist ein unabhängiger Versicherungsmakler und verbindet Zusatzversicherungen mit dem Bonusprogramm der Krankenkasse. Healio hilft dir, gesetzliche Kassenleistungen, Bonusprogramme und private Zusatzversicherungen auseinanderzuhalten. Ein niedriger Zusatzbeitrag sagt nichts über einen persönlichen Bonusanspruch aus. KassenBoost verbindet den Beitragsvergleich mit quellenbezogenen Informationen zu Kassenleistungen. Prüfe bei einem Wechsel auch die Bedingungen der Leistungen, die du tatsächlich nutzen möchtest.",
  "faqs": [
    {
      "question": "Zahlen Rentner den Zusatzbeitrag allein?",
      "answer": "Aus einer gesetzlichen Rente bei Pflichtversicherung tragen Rentner und Rentenversicherung ihn zur Hälfte. Für weitere beitragspflichtige Einnahmen gilt diese Beteiligung nicht pauschal."
    },
    {
      "question": "Wann wirkt eine Erhöhung zum ersten Januar 2027?",
      "answer": "Für Beiträge aus gesetzlichen Renten grundsätzlich ab dem ersten März 2027. § 247 SGB V sieht den ersten Tag des zweiten folgenden Kalendermonats vor. Ausländische Renten sind von dieser Verzögerungsregel ausgenommen."
    },
    {
      "question": "Muss ich den Zuschuss der Rentenversicherung beantragen?",
      "answer": "Bei Pflichtversicherung in der gesetzlichen Kasse ist für die hälftige Beteiligung kein Zuschussantrag nötig. Freiwillig gesetzlich versicherte Rentner beantragen den Zuschuss bei der Rentenversicherung."
    },
    {
      "question": "Gibt es in NRW einen besonderen Zusatzbeitrag für Rentner?",
      "answer": "Nein. Maßgeblich ist der Beitragssatz deiner Krankenkasse. In NRW sind unterschiedliche Kassen wählbar; der Wohnort kann die Auswahl beeinflussen, führt aber nicht zu einem eigenen Rentner-Zusatzbeitrag."
    }
  ],
  "onward": {
    "heading": "Dein nächster Schritt",
    "segments": [
      {
        "text": "Prüfe zuerst die Unterlagen deiner Kasse. Beiträge und ausgewählte Kassenleistungen kannst du anschließend bei "
      },
      {
        "text": "KassenBoost",
        "href": "https://kassenboost.de/zusatzbeitrag"
      },
      {
        "text": " vergleichen. Der bestätigte Beginn einer neuen Mitgliedschaft gehört zu deiner Entscheidung dazu."
      }
    ]
  },
  "sources": {
    "checkedAt": "2027-01-01",
    "checkedAtLabel": "1. Januar 2027",
    "intro": "Gesetzliche Regeln, aktuelle Beitragsstände und Leistungsbedingungen sind unten verlinkt. Beispielbeträge sind eigene Rechnungen mit ausdrücklich genannten Annahmen.",
    "items": [
      {
        "label": "Durchschnittlicher Zusatzbeitragssatz 2027",
        "publisher": "Bundesministerium für Gesundheit",
        "href": "https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt",
        "stand": "Pressemitteilung vom 30.10.2026",
        "accessedAt": "01.01.2027"
      },
      {
        "label": "SGB V § 247: Beitragssatz aus der Rente",
        "publisher": "Gesetze im Internet, BMJV",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__247.html",
        "stand": "geltende Fassung am 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Neue Krankenkassenbeiträge wirken ab März",
        "publisher": "Deutsche Rentenversicherung",
        "href": "https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/260225-neue-kv-beitraege.html",
        "stand": "25. Februar 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Zuschuss zur Krankenversicherung",
        "publisher": "Deutsche Rentenversicherung",
        "href": "https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/260323-zuschuss-krankenversicherung",
        "stand": "23. März 2026, nur Abschnitt zur freiwilligen GKV verwendet",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Aktuelle Krankenkassenliste und Öffnungsgebiete",
        "publisher": "GKV-Spitzenverband",
        "href": "https://www.gkv-spitzenverband.de/service/krankenkassenliste/krankenkassen.jsp",
        "stand": "Listenstand 01.01.2027",
        "accessedAt": "01.01.2027"
      },
      {
        "label": "Krankenkassenliste zum Download",
        "publisher": "GKV-Spitzenverband",
        "href": "https://www.gkv-spitzenverband.de/krankenkassenliste.pdf",
        "stand": "Listenstand 01.01.2027",
        "accessedAt": "01.01.2027"
      },
      {
        "label": "SGB V § 175: Ausübung des Wahlrechts",
        "publisher": "Gesetze im Internet, BMJV",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__175.html",
        "stand": "geltende Fassung am 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      }
    ]
  },
  "footnote": "Healio GmbH, unabhängiger Versicherungsmakler nach Paragraf 93 HGB. Kein Vertreter einer einzelnen Gesellschaft. Angaben nach dem Stand der genannten Quellen. Maßgeblich sind die geltenden gesetzlichen Regeln, die Satzung deiner Kasse und bei Zusatzversicherungen die Tarifbedingungen."
};

export default article;
