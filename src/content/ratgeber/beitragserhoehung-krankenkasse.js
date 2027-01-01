/**
 * Welle C, Kasse/Bonus, CSV-Zeile 105. Quellen und Grenzen in gleichnamiger Belegdatei.
 * Aktueller § 175 am 01.01.2027 direkt gelesen. Hinweispflicht der Kasse war vom
 * 30.07. bis 17.12.2026 gestrichen, seit 18.12.2026 wieder da (BGBl. 2026 I Nr. 383,
 * Art. 1 Nr. 20a). Sonderrecht und Frist unverändert.
 * Erhöhungsmonat, Erklärung und zwei volle Folgemonate getrennt. Ausnahme für
 * Krankengeld-Wahltarife nach § 53 Abs.6 ausdrücklich. § 247 Rentenabzug zeitversetzt.
 * §§ 242/249a wegen Timeout der Einzelnormen im aktuellen Gesetzesvolltext gelesen.
 * GKV-Liste zeigt neue Sätze erst ab Gültigkeit, keine Zukunftsliste erfunden.
 * Eigene angenommene Kostenrechnung und fiktiver Fristablauf klar gekennzeichnet;
 * keine konkreten künftigen Erhöhungen, Bonusbeträge oder pauschalen Ersparnisse.
 */
export const article = {
  "slug": "beitragserhoehung-krankenkasse",
  "kind": "ratgeber",
  "rechner": { "title": "Welche Kasse zahlt dir am meisten?" },
  "group": "kasse-bonus",
  "metaTitle": "Krankenkasse: Erhöhung des Zusatzbeitrags | Healio",
  "metaDescription": "Krankenkasse erhöht den Zusatzbeitrag? Prüfe Sonderkündigung, Monatsfrist und Wechselbeginn. Die Kasse muss dich wieder vorab informieren.",
  "publishedAt": "2026-10-07",
  "publishedAtLabel": "7. Oktober 2026",
  "updatedAt": "2027-01-01",
  "updatedAtLabel": "1. Januar 2027",
  "readingTimeMinutes": 6,
  "listTitle": "Beitragserhöhung: Sonderkündigung und Wechsel prüfen",
  "listTeaser": "Erhöhungsmonat, Kündigungsfrist und tatsächlichen Wechselbeginn auseinanderhalten. So prüfst du Beitrag und passende Kassenextras.",
  "headline": "Krankenkasse: Erhöhung des Zusatzbeitrags und deine Fristen",
  "author": "frank-steinfurt",
  "toc": "auto",
  "faqStyle": "accordion",
  "quickAnswer": {
    "title": "Das Wichtigste in Kürze",
    "icon": "comparison",
    "facts": [
      {
        "value": "Bis Monatsende",
        "label": "Sonderkündigung bis Ende des Erhöhungsmonats erklären."
      },
      {
        "value": "2 volle Monate",
        "label": "Der Wechsel folgt grundsätzlich nach der Kündigungsfrist."
      },
      {
        "value": "Selbst nachsehen",
        "label": "Die frühere persönliche Erhöhungsmitteilung ist entfallen."
      }
    ],
    "text": "Prüfe bisherigen und neuen Zusatzbeitrag sowie das Datum der Erhöhung. Wähle fristgerecht die neue Kasse und lass den konkreten Mitgliedsbeginn bestätigen.",
    "path": {
      "to": "/kassenbonus",
      "text": "Beitrag steigt? Hol mehr aus deinem Kassenbonus",
      "label": "Kassenbonus ansehen"
    }
  },
  "lead": "Erhöht deine Krankenkasse den Zusatzbeitrag, kannst du das Sonderkündigungsrecht grundsätzlich bis zum Ende des Monats nutzen, für den der höhere Satz erstmals gilt. Die bisherige Mitgliedschaft endet grundsätzlich nach zwei vollen folgenden Kalendermonaten zum Monatsende; bis dahin zahlst du den geltenden Beitrag der bisherigen Kasse.",
  "sections": [
    {
      "id": "anlass",
      "heading": "Welche Beitragserhöhung löst das Sonderkündigungsrecht aus?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "§ 175 SGB V nennt die erstmalige Erhebung eines Zusatzbeitrags und die Erhöhung des Zusatzbeitragssatzes als Anlass. Dadurch kann die sonst geltende zwölfmonatige Kassenbindung entfallen. Eine bloß höhere Abrechnung wegen gestiegenen Einkommens ist etwas anderes. Vergleiche deshalb zuerst den bisherigen und neuen Zusatzbeitragssatz und frage nach, wodurch der höhere Abzug entstanden ist."
        },
        {
          "type": "paragraph",
          "text": "Der Zusatzbeitrag deckt nach § 242 einen kassenindividuellen Finanzbedarf, der nicht durch die Zuweisungen aus dem Gesundheitsfonds gedeckt ist. Eine Anpassung kann auch während des Jahres erfolgen. Daraus folgt keine Erhöhung aller Kassen zum selben Zeitpunkt. Der durchschnittliche Zusatzbeitrag und der tatsächliche Satz deiner Kasse sind ebenfalls verschiedene Angaben."
        }
      ]
    },
    {
      "id": "information",
      "heading": "Muss dich die Kasse über die Erhöhung informieren?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Ja. Seit dem 18. Dezember 2026 muss deine Kasse dich wieder informieren, in einem eigenen Brief oder elektronisch, und zwar bevor der höhere Satz gilt. Im Hinweis stehen dein Kündigungsrecht, der durchschnittliche Zusatzbeitrag und die Liste aller Kassen. Kommt er zu spät, gilt auch eine spätere Kündigung als im Monat der Erhöhung erklärt. Warte trotzdem nicht auf den Brief, um deinen Beitrag zu prüfen."
        },
        {
          "type": "paragraph",
          "text": "Arbeitnehmer können den geänderten Abzug auf ihrer Lohnabrechnung erkennen. Prüfe außerdem die Kassenwebsite und die offizielle Krankenkassenliste des GKV-Spitzenverbands. Notiere den bisherigen Satz und das Datum, ab dem ein neuer gilt. Ohne den früheren Vergleichswert zeigt die aktuelle Zahl allein noch nicht, ob gerade eine Erhöhung stattgefunden hat."
        },
        {
          "type": "paragraph",
          "text": "Bei Versicherungspflichtigen mit gesetzlicher Rente gelten Satzänderungen für die Beiträge aus dieser Rente erst ab dem ersten Tag des zweiten folgenden Kalendermonats. Der höhere Rentenabzug kann deshalb später sichtbar werden als die Änderung der Kasse. Behalte den Erhöhungsmonat der Kasse im Blick und warte nicht ausschließlich auf eine veränderte Rentenzahlung."
        }
      ]
    },
    {
      "id": "frist",
      "heading": "Bis wann musst du die neue Krankenkasse wählen?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Du musst das Sonderkündigungsrecht bis zum Ablauf des Monats nutzen, für den der Zusatzbeitrag erstmals erhoben oder erhöht wird. Beim Wechsel innerhalb der GKV meldest du dich bei der neuen Kasse und teilst ihr den Anlass mit. Die neue Kasse informiert die bisherige elektronisch. Ein eigener Kündigungsbrief an die alte Kasse ist für diesen Wechsel nicht erforderlich."
        },
        {
          "type": "paragraph",
          "text": "Die Wahl der neuen Kasse und das Ende der bisherigen Mitgliedschaft sind unterschiedliche Zeitpunkte. § 175 erlaubt das Ende grundsätzlich zum Ablauf des übernächsten Kalendermonats. Halte deshalb sowohl den Zugang deiner Wahlerklärung bei der neuen Kasse als auch den bestätigten Beginn der Mitgliedschaft fest. Eine Anmeldung kurz vor Monatsende solltest du nicht ohne Eingangsbestätigung lassen."
        },
        {
          "type": "table",
          "mobile": "cards",
          "caption": "Fristablauf bei einer Erhöhung zum 1. Januar 2027",
          "head": [
            "Schritt",
            "Datum",
            "Bedeutung"
          ],
          "rows": [
            [
              "Höherer Satz gilt erstmals",
              "1. Januar 2027",
              "Erhöhungsmonat bestimmt die Sonderkündigungsfrist."
            ],
            [
              "Neue Kasse wählen und Sonderkündigungsrecht nutzen",
              "Bis 31. Januar 2027",
              "Fristgerechte Erklärung bei der neuen Kasse."
            ],
            [
              "Zwei volle folgende Kalendermonate",
              "Februar und März 2027",
              "Mitgliedschaft bei der bisherigen Kasse läuft noch."
            ],
            [
              "Ende der bisherigen Mitgliedschaft",
              "31. März 2027",
              "Grundsätzlicher Ablauf nach § 175."
            ],
            [
              "Beginn bei der neuen Kasse",
              "1. April 2027",
              "Konkreten Termin bestätigen lassen."
            ]
          ],
          "note": "Ablaufbeispiel für alle Kassen, die zum Jahreswechsel erhöht haben. Vorausgesetzt sind eine fristgerechte Wahl und keine entgegenstehende besondere Wahltarifbindung."
        },
        {
          "type": "paragraph",
          "text": "Während der verbleibenden Mitgliedschaft gilt der Beitrag der bisherigen Kasse. Das Sonderkündigungsrecht verschiebt die Erhöhung nicht bis zu deinem Wechsel. Rechne daher die Übergangsmonate mit ein, wenn du die Wirkung eines niedrigeren Beitrags bei der neuen Kasse beurteilst. Ein möglicher langfristiger Unterschied beginnt erst mit der neuen Mitgliedschaft."
        }
      ]
    },
    {
      "id": "wahltarif",
      "heading": "Was gilt, wenn du einen Wahltarif abgeschlossen hast?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Ein Wahltarif kann eine zusätzliche Mindestbindung haben. § 53 nennt beispielsweise ein Jahr für die Beitragsrückerstattung nach Absatz 2 und drei Jahre für Selbstbehalt nach Absatz 1. Das Sonderkündigungsrecht wegen erhöhtem Zusatzbeitrag gilt grundsätzlich auch bei Wahltarifen, hat aber die gesetzliche Ausnahme für Krankengeld-Wahltarife nach Absatz 6."
        },
        {
          "type": "paragraph",
          "text": "Prüfe den genauen Namen und die Rechtsgrundlage deines Tarifs. Ein Gesundheitsbonus ist nicht automatisch ein solcher Wahltarif. Bitte die bisherige oder neue Kasse um den maßgeblichen frühesten Termin, wenn deine Unterlagen eine längere Bindung zeigen. Eine allgemeine Aussage, jede Beitragserhöhung beende jeden bestehenden Tarif sofort, wäre zu weitgehend."
        },
        {
          "type": "paragraph",
          "text": "Wenn du die Frist des Sonderkündigungsrechts wegen der Erhöhung verpasst, kommt grundsätzlich der reguläre Wechsel unter den geltenden Bindungs- und Kündigungsregeln in Betracht. Daneben können gesetzliche Ausnahmen relevant sein. Lass deine konkrete Mitgliedschaft prüfen, statt ein später bemerkbares Beitragsplus als neuen Beginn derselben Sonderfrist anzusehen."
        }
      ]
    },
    {
      "id": "kosten",
      "heading": "Wie viel kostet dich die Beitragserhöhung zusätzlich?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Der zusätzliche Betrag hängt von deiner beitragspflichtigen Einnahme, der Satzdifferenz und der Beitragstragung ab. Im regulären versicherungspflichtigen Beschäftigtenfall tragen Arbeitgeber und Arbeitnehmer den Beitrag aus dem Arbeitsentgelt grundsätzlich zur Hälfte. Bei versicherungspflichtiger gesetzlicher Rente teilen Versicherter und Rentenversicherungsträger den Beitrag aus der Rente. Andere Einnahmearten können anders behandelt werden."
        },
        {
          "type": "paragraph",
          "text": "Versorgungsbezüge oder beitragspflichtiges Arbeitseinkommen tragen versicherungspflichtige Mitglieder nach § 250 grundsätzlich selbst. Freiwillig Versicherte haben ebenfalls eigene Regeln, etwa zur Berücksichtigung weiterer Einnahmen. Bei freiwillig versicherten Rentnern beteiligt sich der Rentenversicherungsträger am rentenbezogenen Beitragsanteil. Verwende deshalb keine Arbeitnehmer-Rechnung ungeprüft für jede selbstständige oder rentenbezogene Situation."
        },
        {
          "type": "table",
          "mobile": "cards",
          "caption": "Eigene Kostenrechnung im regulären Beschäftigtenfall",
          "head": [
            "Rechenschritt",
            "Angenommene Werte",
            "Ergebnis"
          ],
          "rows": [
            [
              "Monatliche Gesamtdifferenz",
              "3.000 EUR beitragspflichtiges Entgelt × 0,6 Prozentpunkte",
              "18 EUR monatlich."
            ],
            [
              "Eigener Anteil bei hälftiger Beitragstragung",
              "18 EUR ÷ 2",
              "9 EUR monatlich."
            ],
            [
              "Eigener Unterschied über zwölf volle Monate",
              "9 EUR × 12",
              "108 EUR bei unveränderten Annahmen."
            ]
          ],
          "note": "Alle Werte sind angenommene Rechenbeispiele. Kein echter Kassenbeitrag und keine pauschale Ersparnis. Die Beitragsbemessungsgrenze und deine tatsächliche Beitragstragung sind zu berücksichtigen."
        },
        {
          "type": "paragraph",
          "text": "Nimm für deine eigene Rechnung nur die tatsächlich beitragspflichtige Basis. Die gesetzliche Beitragsbemessungsgrenze begrenzt die berücksichtigten Einnahmen. Bleiben Einkommen und Satz nicht über das gesamte Jahr gleich, ist ein Monatsvergleich hilfreicher als ein pauschaler Jahresbetrag. Pflegeversicherungsbeiträge und andere Abzüge gehören nicht einfach zur hier berechneten Zusatzbeitragsdifferenz."
        }
      ]
    },
    {
      "id": "kassen",
      "heading": "Wo findest du, welche Krankenkassen den Zusatzbeitrag erhöhen?",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Die offizielle GKV-Liste veröffentlicht tagesaktuell gültige Zusatzbeitragssätze und zeigt, wo eine Kasse geöffnet ist. Der Verband erklärt eine wichtige Grenze: Ein geplanter neuer Satz erscheint dort erst ab dem Tag seiner Gültigkeit. Die Liste ist deshalb eine Quelle für aktuelle Sätze und keine vollständige Vorschau künftiger Erhöhungen."
        },
        {
          "type": "paragraph",
          "text": "Für eine angekündigte spätere Änderung brauchst du die konkrete Veröffentlichung der betreffenden Kasse mit dem vorgesehenen Geltungsdatum. Prüfe Beitragssatz, Datum und Quelle zusammen. Eine ältere Vergleichstabelle oder ein veränderter Rang beweist nicht für sich, wann deine Kasse erhöht hat. Hier wird deshalb keine unbelegte Liste kommender Erhöhungen aufgestellt."
        },
        {
          "type": "paragraph",
          "text": "Vergleiche neben dem Preis die Kassenleistungen, die für dich wichtig sind. Der GKV-Spitzenverband und die Verbraucherzentrale nennen zusätzliche Leistungen und Service als wichtige Kriterien. Für Satzungsextras gelten die jeweiligen Nachweise und Grenzen. Ein bloß beworbener Bonuswert ersetzt keine eigene Kostenrechnung und wird hier nicht vom höheren Beitrag abgezogen."
        }
      ]
    },
    {
      "id": "grenzen",
      "heading": "Welche Grenzen solltest du vor dem Wechsel beachten?",
      "blocks": [
        {
          "type": "honest",
          "heading": "Ehrlich gesagt",
          "icon": "document",
          "text": "Das Sonderkündigungsrecht schafft keine sofortige neue Mitgliedschaft. Du brauchst einen fristgerechten Antrag, einen passenden Wechseltermin und die Prüfung möglicher Wahltarifbindungen. Ein niedrigerer Zusatzbeitrag allein beantwortet nicht, wie gut die Kasse zu deinen Leistungsanliegen passt."
        },
        {
          "type": "paragraph",
          "text": "Prüfe, ob die neue Kasse für dich wählbar ist, und lass den Mitgliedsbeginn bestätigen. Frage bei laufenden Leistungsanträgen nach dem weiteren Verfahren. Vergleiche auf KassenBoost den Beitrag und die nutzbaren Extras; die konkrete Satzungsregel ist für einen Zuschuss entscheidend. Dokumentiere deine bisherige und neue Mitgliedschaft, damit du später den Abrechnungszeitraum nachvollziehen kannst."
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
      "id": "weiter",
      "heading": "Welche Ratgeber helfen bei deinem Kassenvergleich?",
      "blocks": [
        {
          "type": "cards",
          "heading": "Beitrag, Wechsel und Programme genauer ansehen",
          "items": [
            {
              "title": "Bonusprogramme im Überblick",
              "text": "Gesundheitsmaßnahmen und Zuschussbedingungen verstehen.",
              "to": "/ratgeber/bonusprogramm-krankenkasse",
              "icon": "comparison",
              "linkLabel": "Zur Übersicht"
            },
            {
              "title": "Krankenkasse wechseln",
              "text": "Regulären Ablauf und die einzelnen Fristen prüfen.",
              "to": "/ratgeber/krankenkasse-wechseln",
              "icon": "document",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "title": "Zusatzbeiträge 2027",
              "text": "Aktuelle Sätze und eigenen Beitrag vergleichen.",
              "to": "/ratgeber/zusatzbeitrag-krankenkasse-2026",
              "icon": "comparison",
              "linkLabel": "Ratgeber lesen"
            },
            {
              "title": "Günstigste Krankenkasse",
              "text": "Beitrag und passende Leistungen gemeinsam betrachten.",
              "to": "/ratgeber/guenstigste-krankenkasse",
              "icon": "document",
              "linkLabel": "Ratgeber lesen"
            }
          ]
        }
      ]
    }
  ],
  "factNugget": "Healio ist ein unabhängiger Versicherungsmakler und verbindet Zusatzversicherungen mit dem Bonusprogramm der Krankenkasse. Seit dem 18. Dezember 2026 muss die Krankenkasse ihre Mitglieder vor einer Erhöhung des Zusatzbeitrags wieder informieren. Die Sonderkündigung bleibt möglich: fristgerechte Wahl bis zum Ende des Erhöhungsmonats und grundsätzlich zwei volle Kalendermonate bis zum Wechsel.",
  "faqs": [
    {
      "question": "Kann ich wegen jeder höheren Beitragsabrechnung sonderkündigen?",
      "answer": "§ 175 nennt die erstmalige Erhebung oder Erhöhung des Zusatzbeitragssatzes. Eine höhere Rechnung allein wegen gestiegenen Einkommens ist davon zu unterscheiden. Prüfe Satzänderung und Geltungsdatum, bevor du die Sonderfrist berechnest."
    },
    {
      "question": "Muss mir die Kasse eine Erhöhung mitteilen?",
      "answer": "Ja, per Brief oder elektronisch. Dazu ist die Kasse seit dem 18. Dezember 2026 wieder verpflichtet, und zwar vor der Erhöhung. Prüfe den Satz trotzdem auch selbst auf der Kassenwebsite und in der offiziellen GKV-Liste."
    },
    {
      "question": "Bis wann muss ich die Sonderkündigung erklären?",
      "answer": "Bis zum Ablauf des Monats, für den der höhere oder erstmals erhobene Zusatzbeitrag gilt. Beim Wechsel innerhalb der GKV wählst du die neue Kasse; ihre elektronische Meldung ersetzt deine eigene Kündigung bei der bisherigen Kasse."
    },
    {
      "question": "Muss ich den höheren Beitrag bis zum Wechsel zahlen?",
      "answer": "Ja, solange die bisherige Mitgliedschaft besteht, gilt deren Beitrag. Die bisherige Mitgliedschaft endet grundsätzlich nach zwei vollen folgenden Kalendermonaten zum Monatsende; die neue beginnt am Folgetag. Das Sonderkündigungsrecht bedeutet keinen unmittelbaren Wechsel am Tag der Anmeldung."
    },
    {
      "question": "Kann ein Krankengeld-Wahltarif den Wechsel begrenzen?",
      "answer": "Ja. § 53 enthält eine besondere Ausnahme für Krankengeld-Wahltarife nach Absatz 6. Prüfe deinen bestehenden Tarif und den frühesten Wechseltermin. Die Regeln anderer Wahltarife lassen sich darauf nicht pauschal übertragen."
    },
    {
      "question": "Zeigt die GKV-Liste auch schon geplante neue Sätze?",
      "answer": "Nach ihrer Erläuterung erscheint ein neuer Satz erst ab dem Tag seiner Gültigkeit. Für eine spätere angekündigte Erhöhung prüfst du zusätzlich die konkrete Veröffentlichung der Kasse. Notiere deshalb immer den Satz zusammen mit dem Geltungsdatum."
    }
  ],
  "onward": {
    "heading": "So gehst du weiter vor",
    "segments": [
      {
        "text": "Prüfe Satzänderung, Sonderfrist und Mitgliedsbeginn. Auf "
      },
      {
        "text": "KassenBoost",
        "href": "https://kassenboost.de/"
      },
      {
        "text": " kannst du Beitrag und passende Kassenextras vergleichen."
      }
    ]
  },
  "sources": {
    "checkedAt": "2026-10-07",
    "checkedAtLabel": "7. Oktober 2026",
    "intro": "Fristen folgen dem aktuellen § 175. Die inzwischen entfallene persönliche Mitteilungspflicht wird anhand der aktuellen Verbraucherzentrale-Fassung eingeordnet.",
    "items": [
      {
        "label": "Wahlrecht, Sonderkündigung und elektronische Meldung",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__175.html",
        "stand": "Geltende Fassung, Abruf 1. Januar 2027",
        "accessedAt": "01.01.2027"
      },
      {
        "label": "Entfallene Informationspflicht und Wechselablauf",
        "publisher": "Verbraucherzentrale",
        "href": "https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/zusatzbeitrag-der-krankenkasse-sonderkuendigung-und-wechsel-moeglich-10581",
        "stand": "19. August 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Aktuelle Sätze, Öffnung und Grenzen bei geplanten Änderungen",
        "publisher": "GKV-Spitzenverband",
        "href": "https://www.gkv-spitzenverband.de/service/krankenkassenliste/krankenkassen.jsp",
        "stand": "Tagesaktuelle Liste, Stand 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Zusatzbeitrag, Rentenbezug und Beitragstragung, §§ 242, 247 und 249a",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/BJNR024820988.html",
        "stand": "Geltender Gesetzesvolltext, Abruf 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Wahltarifbindung und Ausnahme für Krankengeld",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__53.html",
        "stand": "Geltende Fassung, Abruf 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Beitragstragung im regulären Beschäftigtenfall",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__249.html",
        "stand": "Geltende Fassung, Abruf 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Eigenständige Beitragstragung bei weiteren Einnahmen",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__250.html",
        "stand": "Geltende Fassung, Abruf 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Beitragspflichtige Einnahmen und Bemessungsgrenze",
        "publisher": "SGB V",
        "href": "https://www.gesetze-im-internet.de/sgb_5/__223.html",
        "stand": "Geltende Fassung, Abruf 7. Oktober 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Beitragstragung bei Renten und freiwilliger Mitgliedschaft",
        "publisher": "Bundesgesundheitsministerium",
        "href": "https://www.bundesgesundheitsministerium.de/beitraege/seite",
        "stand": "3. September 2026",
        "accessedAt": "07.10.2026"
      },
      {
        "label": "Gesetz zur Reform der Notfallversorgung: Hinweis der Kasse vor einer Erhöhung",
        "publisher": "Bundesgesetzblatt, Bundesministerium der Justiz",
        "href": "https://www.recht.bund.de/bgbl/1/2026/383/regelungstext.pdf?__blob=publicationFile&v=1",
        "stand": "17. Dezember 2026, Art. 1 Nr. 20a",
        "accessedAt": "01.01.2027"
      }
    ]
  },
  "footnote": "Healio GmbH, unabhängiger Versicherungsmakler nach Paragraf 93 HGB. Kein Vertreter einer einzelnen Gesellschaft. Angaben nach den genannten Quellen mit dem dort genannten Stand. Maßgeblich sind die gesetzlichen Voraussetzungen, die aktuelle Kassensatzung und bei privaten Verträgen die vereinbarten Bedingungen."
};

export default article;
