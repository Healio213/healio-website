import { makeAltersvorsorgeArticle } from './altersvorsorge/shared.js';

// Rechenbeispiel im Abschnitt „rechenbeispiel“: gebundener Teil = Zusage / 1,01^20
// (Höchstzinssatz nach § 2 DeckRV), ohne Kosten, auf 100 EUR gerundet. Stark
// vereinfacht und so gekennzeichnet; keine Angabe zu einem Anbieter.
export const article = makeAltersvorsorgeArticle({
    slug: 'altersvorsorgedepot-wie-viel-wird-angelegt',
    cluster: 'entscheidung',
    audience: 'standard',
    nextStep: 'check',
    publishedAt: '2026-12-28',
    publishedAtLabel: '28. Dezember 2026',
    sourcesCheckedAt: '2026-12-28',
    sourcesCheckedAtLabel: '28. Dezember 2026',
    metaTitle: 'Altersvorsorge: Wie viel Beitrag wird angelegt? | Healio',
    metaDescription: 'Depot ohne Garantie oder Vertrag mit Garantie: Wie viel von deinem Beitrag am Markt arbeitet, was das ändert und welche fünf Fragen du stellst.',
    headline: 'Depot oder Garantie: Wie viel von deinem Beitrag arbeitet am Markt?',
    lead: 'Zwei Nachbarinnen zahlen jeden Monat 100 EUR fürs Alter. Fallen die Kurse, sieht die eine es sofort auf ihrem Kontoauszug, die andere kaum. Der Grund steht in ihren Verträgen: Bei der einen liegt fast alles in Fonds, bei der anderen ein großer Teil fest. Was das für dich bedeutet, zeigt dieser Ratgeber.',
    listTeaser: 'Warum bei einer Garantie weniger Geld in Fonds liegt und welche fünf Fragen du jedem Anbieter stellst.',
    quickAnswer: {
      title: 'Das Wichtigste in Kürze',
      icon: 'weighing',
      facts: [
        { value: 'Ohne Garantie', label: 'Dein Geld geht nach Kosten in Fonds oder Anleihen und schwankt' },
        { value: '80 Prozent', label: 'Ein Teil liegt fest, der Rest darf stärker schwanken' },
        { value: '100 Prozent', label: 'Noch mehr liegt fest, dafür bleibt weniger Chance' },
      ],
      text: 'Die Prozentzahl einer Garantie sagt dir, wie viel zu Beginn der Auszahlung mindestens da sein soll. Wie viel von deinem Beitrag in Fonds fließt, steht dort nicht. Danach musst du fragen.',
      path: { to: '/altersvorsorgedepot#rechner', text: 'Erst die Förderung kennen', label: 'Zulage und Zinseszins rechnen' },
    },
    sections: [
      {
        id: 'aufteilung',
        heading: 'Depot und Garantievertrag teilen dein Geld anders auf',
        blocks: [
          { type: 'paragraph', text: 'Ab 2027 gibt es geförderte Verträge mit und ohne Garantie. In beiden Fällen gehen zuerst die Kosten ab. Danach trennen sich die Wege.' },
          { type: 'table', mobile: 'cards', caption: 'So wird dein Beitrag aufgeteilt', head: ['Vertrag', 'Geld fließt in', 'Zugesagt'], rows: [
            ['Freies Depot', 'Fonds, ETFs, Anleihen', 'Kein Mindestbetrag'],
            ['Standarddepot', 'Zwei Fonds', 'Kein Mindestbetrag'],
            ['Garantie 80 Prozent', 'Teils fest, teils Fonds', '80 % der Einzahlungen'],
            ['Garantie 100 Prozent', 'Mehr fest, weniger Fonds', '100 % der Einzahlungen'],
          ], note: 'Einzahlungen sind deine Beiträge und die Zulagen. Die Garantie gilt zum Beginn der Auszahlung. Bei Kündigung oder Wechsel vorher kann weniger da sein.' },
          { type: 'paragraph', text: 'Im Standarddepot gibt es einen ruhigeren Fonds und einen mit mehr Risiko. Auch ein freies Depot muss nicht nur aus Aktien bestehen. Liegt die Hälfte in einem ruhigen Anleihenfonds, schwankt nur die andere Hälfte stark. Das Wort „Depot“ allein verrät dir also noch nichts über das Risiko.' },
        ],
      },
      {
        id: 'rechenbeispiel',
        heading: 'Warum eine Garantie Geld festhält',
        blocks: [
          { type: 'paragraph', text: 'Stell dir vor, du legst einmal 10.000 EUR für zwanzig Jahre an. Am Ende sollen 10.000 EUR zugesagt sein. Dafür legt der Anbieter einen Teil fest an. Mit 1 Prozent Zins im Jahr muss daraus wieder der volle Betrag werden. Nur der Rest ist frei für Fonds.' },
          { type: 'table', mobile: 'cards', caption: 'Rechenbeispiel mit 10.000 EUR und zwanzig Jahren', head: ['Zusage am Ende', 'Fest angelegt', 'Frei für Fonds'], rows: [
            ['100 Prozent, also 10.000 EUR', '8.200 EUR', '1.800 EUR'],
            ['80 Prozent, also 8.000 EUR', '6.600 EUR', '3.400 EUR'],
            ['Keine Garantie', '0 EUR', '10.000 EUR'],
          ], note: 'Stark vereinfachtes Rechenbeispiel, kein Angebot. Kosten sind nicht eingerechnet, Beträge auf 100 EUR gerundet. Der Zins von 1 Prozent entspricht dem Höchstzins, mit dem Lebensversicherer die Rücklagen für neue Zusagen berechnen dürfen. Echte Verträge teilen anders auf, der Anteil in Fonds kann höher oder niedriger sein.' },
          { type: 'paragraph', text: 'Auch die Laufzeit zählt. Bei zehn statt zwanzig Jahren wären für die volle Garantie schon rund 9.100 EUR fest angelegt. Für Fonds blieben etwa 900 EUR.' },
        ],
      },
      {
        id: 'folgen',
        heading: 'Weniger Schwankung, dafür weniger Chance',
        blocks: [
          { type: 'paragraph', text: 'Was heißt das am Ende in Euro? Wir rechnen das Beispiel weiter. Der feste Teil bringt 1 Prozent im Jahr, für die Fonds nehmen wir vier verschiedene Verläufe an.' },
          { type: 'table', mobile: 'cards', caption: 'Was nach zwanzig Jahren aus 10.000 EUR wird', head: ['Fonds nach Kosten', 'Ohne Garantie', '80 Prozent', '100 Prozent'], rows: [
            ['Halbieren sich insgesamt', '5.000 EUR', '9.700 EUR', '10.900 EUR'],
            ['1 % im Jahr', '12.200 EUR', '12.200 EUR', '12.200 EUR'],
            ['4 % im Jahr', '21.900 EUR', '15.500 EUR', '14.000 EUR'],
            ['6 % im Jahr', '32.100 EUR', '19.000 EUR', '15.800 EUR'],
          ], note: 'Fortsetzung des vereinfachten Rechenbeispiels, keine Zusage und keine Vorhersage. Steuern und Inflation sind nicht eingerechnet. Frühere Wertentwicklung ist kein verlässlicher Hinweis auf künftige Ergebnisse.' },
          { type: 'honest', heading: 'Ehrlich gesagt', text: 'Beide Wege haben einen Preis.', items: [
            { lead: 'Ohne Garantie', text: 'kann am Ende deutlich weniger da sein, als du eingezahlt hast.' },
            { lead: 'Mit Garantie', text: 'verzichtest du auf einen Teil der Chance. Und 10.000 EUR kaufen in zwanzig Jahren weniger als heute.' },
          ] },
          { type: 'segments', segments: [
            { text: 'Was die Zusage genau abdeckt und was nicht, liest du im Ratgeber ' },
            { text: 'Altersvorsorgedepot mit oder ohne Garantie', to: '/ratgeber/altersvorsorgedepot-garantie' },
            { text: '.' },
          ] },
        ],
      },
      {
        id: 'umschichten',
        heading: 'Der Anteil in Fonds kann sich mit der Zeit ändern',
        blocks: [
          { type: 'paragraph', text: 'Die Aufteilung vom ersten Tag bleibt selten für immer. Je nach Vertrag wird das Geld im Lauf der Jahre umgeschichtet.' },
          { type: 'cards', heading: 'Wann umgeschichtet wird', hint: 'Wische für die nächste Karte.', items: [
            { icon: 'protection', tone: 'mint', eyebrow: 'Mit Garantie', title: 'Umschichten nach Börsenlage', text: 'Fallen die Kurse, kann Geld aus den Fonds in den festen Teil wandern. Steigen sie wieder, hast du davon unter Umständen wenig.' },
            { icon: 'calendar', tone: 'butter', eyebrow: 'Standarddepot', title: 'Umschichten nach Alter', text: 'Fünf Jahre vor der Auszahlung liegt höchstens die Hälfte im riskanteren Fonds. Zwei Jahre vorher sind es höchstens 30 Prozent.' },
            { icon: 'choice', tone: 'mint', eyebrow: 'Freies Depot', title: 'Umschichten nach Vertrag', text: 'Hier gibt es keine feste Vorgabe. Frag, wer sich darum kümmert und was es kostet.' },
            { icon: 'document', tone: 'butter', eyebrow: 'Vor der Unterschrift', title: 'Lass dir die Regel zeigen', text: 'Schau in die Vertragsbedingungen. Achte darauf, wer entscheidet und ob du widersprechen kannst.' },
          ] },
          { type: 'paragraph', text: 'Den ersten Fall beschreibt die Finanzaufsicht BaFin für bestimmte Garantieverträge, sogenannte dynamische Hybridprodukte. Nach einem starken Einbruch kann dort fast alles fest liegen. Im Standarddepot kannst du andere Prozentsätze verlangen, wenn dir die Vorgabe nicht passt.' },
        ],
      },
      {
        id: 'fragen',
        heading: 'Fünf Fragen, die du jedem Anbieter stellst',
        blocks: [
          { type: 'paragraph', text: 'Vor dem Abschluss bekommst du ein Produktinformationsblatt. Dort stehen Kosten, Risiko und Beispielrechnungen. Nimm es dir vor und stell dazu diese Fragen:' },
          { type: 'table', mobile: 'cards', caption: 'Checkliste für dein Gespräch', head: ['Deine Frage', 'Klare Antwort'], rows: [
            ['1. Wie viel Prozent meines Geldes liegen in Fonds?', 'Eine Zahl für heute und eine für später'],
            ['2. Was kostet der Vertrag im Jahr?', 'Die Effektivkosten in Prozent'],
            ['3. Welche Fonds kann ich wählen?', 'Eine Liste mit Risikoklassen und Regeln zum Tausch'],
            ['4. Was passiert, wenn ich wechseln will?', 'Frist, Kosten und der Betrag, den du mitnimmst'],
            ['5. Ist etwas zugesagt, 80 oder 100 Prozent?', 'Ein Betrag in Euro und ab wann er gilt'],
          ], note: 'Effektivkosten zeigen, um wie viel Prozentpunkte die Kosten den Wertzuwachs im Jahr drücken. Nur beim Standarddepot gibt es dafür in der Ansparphase eine gesetzliche Grenze von 1,0 Prozent.' },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calculator', text: 'Für das Gespräch gut zu wissen', label: 'Zulage und Zinseszins rechnen', placement: 'mitte' },
        ],
      },
      {
        id: 'passt-zu-dir',
        heading: 'Welcher Anteil passt zu dir?',
        blocks: [
          { type: 'paragraph', text: 'Dafür gibt es keine feste Formel. Drei Punkte helfen dir beim Sortieren:' },
          { type: 'steps', items: [
            { title: 'Zeit bis zur Rente', text: 'Mit dreißig Jahren vor dir kannst du einen Einbruch eher aussitzen als mit fünf. Weg ist das Risiko dadurch nicht.' },
            { title: 'Andere Einkünfte', text: 'Decken Rente und Miete schon das Nötige, trägst du Schwankungen leichter. Sonst zählt ein fester Betrag mehr.' },
            { title: 'Dein Bauchgefühl', text: 'Stell dir vor, dein Guthaben fällt um ein Drittel. Bleibst du dabei, oder willst du raus?' },
          ] },
          { type: 'segments', segments: [
            { text: 'Wie stark sich ein paar Prozent über Jahrzehnte auswirken, zeigt der Ratgeber zum ' },
            { text: 'Zinseszins im Altersvorsorgedepot', to: '/ratgeber/altersvorsorgedepot-zinseszins' },
            { text: '. Hast du schon einen Riestervertrag mit Garantie, gilt: nicht kündigen, erst prüfen.' },
          ] },
          { type: 'paragraph', text: 'Healio vermittelt nur die Versicherungsvarianten der geförderten Altersvorsorge. Reine Depots bei Banken und Brokern gehören nicht dazu. Die fünf Fragen kannst du dort genauso stellen.' },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calendar', text: 'Erst rechnen, danach Termin wählen', label: 'Zum Altersvorsorgedepot', placement: 'ende' },
        ],
      },
    ],
    faqs: [
      { question: 'Wird mein Geld bei 100 Prozent Garantie gar nicht angelegt?', answer: 'Doch, es wird angelegt, nur vorsichtiger. Ein großer Teil liegt in Anlagen, die wenig schwanken. Wie viel zusätzlich in Fonds geht, ist je nach Vertrag verschieden und kann sich während der Laufzeit ändern.' },
      { question: 'Geht beim Depot jeder Euro an die Börse?', answer: 'Nein. Zuerst gehen die Kosten ab. Etwas Geld kann auf einem Verrechnungskonto liegen. Und wenn du einen ruhigen Fonds oder Anleihen wählst, schwankt dieser Teil weniger als ein Aktienfonds.' },
      { question: 'Kann ich den Anteil später ändern?', answer: 'Im Standarddepot darfst du über die Aufteilung auf die beiden Fonds entscheiden. Beim freien Depot kommt es darauf an, ob dein Vertrag eine eigene Auswahl vorsieht. Bei Garantieverträgen steuert meist der Anbieter. Lass dir die Regel vor dem Abschluss zeigen.' },
      { question: 'Ist ein hoher Anteil in Fonds immer besser?', answer: 'Nein. Er bringt mehr Chance und mehr Verlustrisiko. Ob das passt, hängt von deiner Laufzeit, deinen anderen Einkünften und deinen Nerven ab. Es gibt keinen Anteil, der für alle richtig ist.' },
    ],
    sourceIds: ['gesetz', 'bmf', 'bafin', 'bafin-hybrid', 'deckrv2'],
    sourceReviewNote: 'Die Regeln zu Depot, Garantie und Umschichtung stammen aus den verlinkten Quellen. Das Rechenbeispiel mit 10.000 EUR ist eine eigene, vereinfachte Rechnung von Healio.',
    relatedSlugs: ['altersvorsorgedepot-garantie', 'altersvorsorgedepot-kosten', 'altersvorsorgedepot-zinseszins'],
  });
