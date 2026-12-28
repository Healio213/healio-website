import { makeAltersvorsorgeArticle } from './altersvorsorge/shared.js';

// Alle Modellwerte: berechneVorsorgeModell aus src/lib/altersvorsorgeVormerkung.js
// (Beitrag am Monatsende, Grundzulage am Jahresende, Ende mit 67), auf 100 EUR
// gerundet wie im Zinseszinsrechner. Bei neuen Fördersätzen neu rechnen.
export const article = makeAltersvorsorgeArticle({
    slug: 'altersvorsorgedepot-zinseszins',
    cluster: 'entscheidung',
    audience: 'standard',
    nextStep: 'calculator',
    zinseszinsRechner: true,
    publishedAt: '2026-12-28',
    publishedAtLabel: '28. Dezember 2026',
    sourcesCheckedAt: '2026-12-28',
    sourcesCheckedAtLabel: '28. Dezember 2026',
    metaTitle: 'Altersvorsorgedepot: Was der Zinseszins ausmacht | Healio',
    metaDescription: 'Was aus 50, 100 oder 150 EUR im Monat bis 67 werden kann: Zinseszins, Zulage, Kosten und schlechte Börsenjahre mit drei Szenarien gerechnet.',
    headline: 'Zinseszins im Altersvorsorgedepot: Was aus 50, 100 oder 150 EUR im Monat werden kann',
    lead: 'Ein Dauerauftrag über 50 EUR fällt nach ein paar Monaten kaum noch auf. Nach dreißig Jahren schon. Hier siehst du, was im Altersvorsorgedepot daraus werden kann und was die Zulage beiträgt. Und du siehst, was Kosten und schlechte Börsenjahre daran ändern.',
    listTeaser: 'Was 50, 100 oder 150 EUR im Monat bis 67 ausmachen können, mit Zulage, Kosten und schlechten Börsenjahren.',
    quickAnswer: {
      title: '100 EUR im Monat, von 37 bis 67',
      icon: 'calculator',
      facts: [
        { value: '55.500 EUR', label: 'im Modell bei 1 % Wertzuwachs im Jahr' },
        { value: '90.400 EUR', label: 'im Modell bei 4 % Wertzuwachs im Jahr' },
        { value: '128.300 EUR', label: 'im Modell bei 6 % Wertzuwachs im Jahr' },
      ],
      text: 'Eingezahlt sind dann 47.700 EUR: 36.000 EUR von dir und 11.700 EUR Grundzulage. Gerechnet ist nach angenommenen Kosten, ohne Steuern und Inflation, gerundet auf 100 EUR. Es ist eine Modellrechnung, keine Zusage. Der Wert schwankt, auch Verluste sind möglich.',
      path: { to: '/altersvorsorgedepot#rechner', text: 'Was wäre es bei dir?', label: 'Zulage und Zinseszins rechnen' },
    },
    sections: [
      {
        id: 'zinseszins-erklaert',
        heading: 'Zinseszins heißt: Der Ertrag wächst mit',
        blocks: [
          { type: 'paragraph', text: 'Du legst einmal 1.000 EUR an und nimmst nichts heraus. Im ersten Jahr wächst nur dein eigenes Geld. Ab dem zweiten Jahr wächst auch der Ertrag aus dem ersten mit. Bei Fonds heißt dieser Ertrag nicht Zins, sondern Wertzuwachs oder Ausschüttung. Das Prinzip ist dasselbe, solange alles angelegt bleibt.' },
          { type: 'paragraph', text: 'Nach vierzig Jahren wären aus den 1.000 EUR im Rechenbeispiel 1.489 EUR geworden, wenn es 1 Prozent im Jahr sind. Bei 4 Prozent sind es 4.801 EUR, bei 6 Prozent 10.286 EUR. Gerechnet ist mit gleichmäßigem Wertzuwachs nach Kosten, ohne Steuern und Inflation. Echte Börsenjahre schwanken.' },
          { type: 'paragraph', text: 'Schau dir die 4 Prozent genauer an. In den ersten zehn Jahren kommen 480 EUR dazu. In den letzten zehn sind es 1.558 EUR, ohne dass du etwas nachgelegt hast.' },
        ],
      },
      {
        id: 'betraege',
        heading: 'Was aus 50, 100 oder 150 EUR im Monat werden kann',
        blocks: [
          { type: 'paragraph', text: 'Du bist 37 und zahlst bis 67 jeden Monat denselben Betrag ein. Dazu kommt die Grundzulage vom Staat. Drei Annahmen zum Wertzuwachs zeigen, wie weit das Ergebnis auseinanderliegen kann.' },
          { type: 'table', mobile: 'cards', caption: 'Start mit 37, Ende mit 67', head: ['Beitrag', 'Eingezahlt mit Zulage', 'Bei 1 % im Jahr', 'Bei 4 % im Jahr', 'Bei 6 % im Jahr'], rows: [
            ['50 EUR im Monat', '25.200 EUR', '29.300 EUR', '47.700 EUR', '67.700 EUR'],
            ['100 EUR im Monat', '47.700 EUR', '55.500 EUR', '90.400 EUR', '128.300 EUR'],
            ['150 EUR im Monat', '70.200 EUR', '81.700 EUR', '133.100 EUR', '188.900 EUR'],
          ], note: 'Unverbindliche Modellrechnung für ein Depot ohne Garantie. Angenommen sind 1, 4 oder 6 Prozent Wertzuwachs im Jahr nach Kosten, gleiche Beiträge und die Grundzulage nach heutiger Regel. Kinderzulagen, Steuern und Inflation sind nicht eingerechnet. Alle Ergebnisse sind auf 100 EUR gerundet.' },
          { type: 'honest', heading: 'Ehrlich gesagt', text: 'Niemand kennt die nächsten dreißig Jahre. Die Tabelle zeigt drei Annahmen und keine Vorhersage.', items: [
            'Der Wert deines Depots schwankt. Am Ende kann weniger da sein, als eingezahlt wurde.',
            'Frühere Wertentwicklung ist kein verlässlicher Hinweis auf künftige Ergebnisse.',
            'Preise steigen. Mit 90.400 EUR kaufst du in dreißig Jahren weniger als heute.',
            'Die Auszahlung im Alter musst du versteuern.',
          ] },
        ],
      },
      {
        id: 'zulage',
        heading: 'Die Zulage wächst mit, wenn sie im Vertrag liegt',
        blocks: [
          { type: 'paragraph', text: 'Auf die ersten 360 EUR im Jahr legt der Staat 50 Cent je Euro drauf. Für weitere Beiträge bis 1.800 EUR im Jahr sind es 25 Cent. Die Zulage fließt in deinen Vertrag und wird dort mit angelegt.' },
          { type: 'cards', heading: 'So viel Grundzulage kommt im Jahr dazu', hint: 'Wische für die nächsten Beträge.', items: [
            { icon: 'money', tone: 'mint', eyebrow: '50 EUR im Monat', title: '240 EUR Zulage', text: 'Das sind 40 Cent auf jeden Euro, den du selbst einzahlst.' },
            { icon: 'bonus', tone: 'butter', eyebrow: '100 EUR im Monat', title: '390 EUR Zulage', text: 'Im Schnitt gibt es gut 32 Cent auf jeden Euro von dir.' },
            { icon: 'budget', tone: 'mint', eyebrow: '150 EUR im Monat', title: '540 EUR Zulage', text: 'Das ist die volle Grundzulage. Im Schnitt sind es 30 Cent je Euro.' },
            { icon: 'family', tone: 'butter', eyebrow: 'Mit Kindern', title: 'Bis zu 300 EUR je Kind', text: 'Die Kinderzulage kommt extra dazu. In den Rechnungen hier steckt sie nicht.' },
          ] },
          { type: 'segments', segments: [
            { text: 'Voraussetzung ist, dass du förderberechtigt bist und die Zulage beantragst. Wie das geht, steht im Ratgeber zur ' },
            { text: 'Förderung im Altersvorsorgedepot', to: '/ratgeber/altersvorsorgedepot-foerderung' },
            { text: '.' },
          ] },
        ],
      },
      {
        id: 'frueher-oder-mehr',
        heading: 'Früher anfangen bringt oft mehr als mehr einzahlen',
        blocks: [
          { type: 'paragraph', text: 'Jana und Tom zahlen beide 24.000 EUR aus eigener Tasche ein. Jana beginnt mit 27 und nimmt 50 EUR im Monat. Tom beginnt mit 47 und nimmt dafür 100 EUR.' },
          { type: 'table', mobile: 'cards', caption: 'Gleicher Eigenbeitrag, anderer Start', head: ['Mit 67 Jahren', 'Selbst eingezahlt', 'Grundzulage insgesamt', 'Bei 1 % im Jahr', 'Bei 4 % im Jahr', 'Bei 6 % im Jahr'], rows: [
            ['Jana, Start mit 27', '24.000 EUR', '9.600 EUR', '41.200 EUR', '80.900 EUR', '132.500 EUR'],
            ['Tom, Start mit 47', '24.000 EUR', '7.800 EUR', '35.100 EUR', '48.000 EUR', '59.700 EUR'],
          ], note: 'Gleiche Annahmen wie oben. Modellrechnung nach angenommenen Kosten, keine Zusage.' },
          { type: 'paragraph', text: 'Bei 1 Prozent liegt Jana gut 6.000 EUR vorn. Bei 4 Prozent sind es fast 33.000 EUR. Zeit hilft also vor allem dann, wenn sich das Geld auch entwickelt.' },
          { type: 'paragraph', text: 'Mit 47 ist es trotzdem nicht zu spät. Tom kommt auf 7.800 EUR Grundzulage, die er ohne eigenen Vertrag nicht hätte. Wer später startet, hat aber weniger Zeit, einen Kursrutsch auszusitzen.' },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calculator', text: 'Mit deinem Alter und deinem Beitrag', label: 'Zulage und Zinseszins rechnen', placement: 'mitte' },
        ],
      },
      {
        id: 'kosten',
        heading: 'Ein Prozentpunkt Kosten fehlt am Ende gleich mehrfach',
        blocks: [
          { type: 'paragraph', text: 'Kosten gehen jedes Jahr vom Wertzuwachs ab. Was einmal weg ist, kann auch nicht mehr mitwachsen. So sieht das bei 100 EUR im Monat von 37 bis 67 aus:' },
          { type: 'table', mobile: 'cards', caption: 'Wirkung von einem Prozentpunkt mehr Kosten im Jahr', head: ['100 EUR im Monat', 'Bei 1 % im Jahr', 'Bei 4 % im Jahr', 'Bei 6 % im Jahr'], rows: [
            ['Rechnung oben', '55.500 EUR', '90.400 EUR', '128.300 EUR'],
            ['1 Prozentpunkt teurer', '47.700 EUR', '76.400 EUR', '107.400 EUR'],
          ], note: 'Gleiche Annahmen wie oben. Mit einem Prozentpunkt mehr Kosten bleiben nur 0, 3 oder 5 Prozent Wertzuwachs im Jahr.' },
          { type: 'segments', segments: [
            { text: 'Die Kennzahl dafür heißt Effektivkosten. Du findest sie im Produktinformationsblatt, das du vor dem Abschluss bekommst. Nur beim Standarddepot sind sie in der Ansparphase auf 1,0 Prozent im Jahr begrenzt. Welche Kosten sonst anfallen, liest du unter ' },
            { text: 'Kosten im Altersvorsorgedepot', to: '/ratgeber/altersvorsorgedepot-kosten' },
            { text: '.' },
          ] },
        ],
      },
      {
        id: 'schlechte-jahre',
        heading: 'Bei schlechten Börsenjahren zählt, wann sie kommen',
        blocks: [
          { type: 'paragraph', text: 'Im Modell wächst das Geld jedes Jahr gleich. An der Börse ist das nicht so. Nimm an, dein Depot verliert einmal 30 Prozent. Früh trifft das wenig Geld, kurz vor der Rente fast alles.' },
          { type: 'table', mobile: 'cards', caption: 'Einmal 30 Prozent Verlust, früh oder spät', head: ['Wertzuwachs sonst', 'Ohne Verlust', 'Verlust nach 5 Jahren', 'Verlust kurz vor 67'], rows: [
            ['1 % im Jahr', '55.500 EUR', '52.400 EUR', '38.800 EUR'],
            ['4 % im Jahr', '90.400 EUR', '83.400 EUR', '63.300 EUR'],
            ['6 % im Jahr', '128.300 EUR', '116.500 EUR', '89.800 EUR'],
          ], note: 'Rechenbeispiel mit 100 EUR im Monat, Start mit 37. Die 30 Prozent sind eine Annahme. Es kann auch mehr sein.' },
          { type: 'paragraph', text: 'Bei 1 Prozent und einem späten Verlust bleiben 38.800 EUR. Eingezahlt waren aber 47.700 EUR. So kann ein Depot ohne Garantie auch ausgehen.' },
          { type: 'list', items: [
            { lead: 'Schrittweise umschichten:', text: 'Rückt die Rente näher, kannst du Geld nach und nach in ruhigere Anlagen legen.' },
            { lead: 'Standarddepot:', text: 'Hier ist das eingebaut. Fünf Jahre vor der Auszahlung liegt höchstens die Hälfte im riskanteren Fonds, zwei Jahre vorher höchstens 30 Prozent. Du kannst andere Werte verlangen.' },
            { lead: 'Freies Depot:', text: 'Frag, ob der Anbieter umschichtet oder ob du dich selbst darum kümmerst.' },
          ] },
        ],
      },
      {
        id: 'naechster-schritt',
        heading: 'So rechnest du es für dich durch',
        blocks: [
          { type: 'steps', items: [
            { title: 'Beitrag festlegen', text: 'Nimm einen Betrag, der auch in einem teuren Monat noch passt. Das Geld ist grundsätzlich bis zur Rente gebunden.' },
            { title: 'Zulage und Zinseszins rechnen', text: 'Gib Alter, Beitrag und Kinder ein. Du siehst alle drei Szenarien nebeneinander.' },
            { title: 'Termin wählen', text: 'Bring deine Rechnung mit. Wir klären Förderung, Kosten und Risiko an deinem Beispiel.' },
          ] },
          { type: 'paragraph', text: 'Healio vermittelt nur die Versicherungsvarianten der geförderten Altersvorsorge. Reine Depots bei Banken und Brokern vermitteln wir nicht. Die Rechnung auf dieser Seite hilft dir auch bei deren Angeboten.' },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calendar', text: 'Erst rechnen, danach Termin wählen', label: 'Zum Altersvorsorgedepot', placement: 'ende' },
        ],
      },
    ],
    faqs: [
      { question: 'Reichen auch 10 EUR im Monat?', answer: 'Ja. Ab 120 EUR Eigenbeitrag im Jahr gibt es Grundzulage, das sind im Schnitt 10 EUR im Monat. Dazu kommen dann 60 EUR Grundzulage im Jahr. Achte bei kleinen Beiträgen besonders auf feste Gebühren.' },
      { question: 'Kann ich am Ende weniger haben, als ich eingezahlt habe?', answer: 'Ja, bei einem Depot ohne Garantie ist das möglich. Die Zulage gleicht einen Teil möglicher Verluste aus, hebt das Risiko aber nicht auf. Bei einem Vertrag mit Garantie sind 80 oder 100 Prozent der Beiträge und Zulagen zum Beginn der Auszahlung zugesagt.' },
      { question: 'Was passiert, wenn ich eine Zeit lang nichts einzahle?', answer: 'Du kannst den Vertrag ruhen lassen. Das vorhandene Geld bleibt angelegt und kann weiter wachsen oder fallen. Ohne eigenen Beitrag gibt es für diese Zeit aber keine neue Grundzulage, und laufende Kosten können weiter anfallen.' },
      { question: 'Muss ich die Erträge jedes Jahr versteuern?', answer: 'Nein. Solange du ansparst, werden Kapitalerträge im Altersvorsorgedepot nicht besteuert. Steuern fallen auf die Auszahlung im Alter an, dann mit deinem persönlichen Steuersatz.' },
    ],
    sourceIds: ['gesetz', 'bmf', 'bafin', 'rv84'],
    sourceReviewNote: 'Die Förderregeln stammen aus den verlinkten Quellen. Die Eurobeträge in den Tabellen sind eigene Modellrechnungen von Healio.',
    relatedSlugs: ['altersvorsorgedepot-kosten', 'altersvorsorgedepot-wie-viel-wird-angelegt', 'altersvorsorgedepot-etf-sparplan'],
  });
