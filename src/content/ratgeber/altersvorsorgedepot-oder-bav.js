import { makeAltersvorsorgeArticle } from './altersvorsorge/shared.js';

// Rechengrößen 2027: Beitragsbemessungsgrenze der allgemeinen Rentenversicherung
// 106.200 EUR im Jahr (4 Prozent = 4.248 EUR, 8 Prozent = 8.496 EUR), Bezugsgröße
// 4.130 EUR im Monat (ein Zwanzigstel = 206,50 EUR). Jedes Jahr neu prüfen.
export const article = makeAltersvorsorgeArticle({
    slug: 'altersvorsorgedepot-oder-bav',
    cluster: 'entscheidung',
    audience: 'standard',
    nextStep: 'calculator',
    publishedAt: '2026-12-28',
    publishedAtLabel: '28. Dezember 2026',
    sourcesCheckedAt: '2026-12-28',
    sourcesCheckedAtLabel: '28. Dezember 2026',
    metaTitle: 'Altersvorsorgedepot oder Betriebsrente? | Healio',
    metaDescription: 'Zuschuss vom Arbeitgeber oder Zulage vom Staat? Betriebliche Altersvorsorge und Altersvorsorgedepot im Vergleich: Steuer, Abgaben, Jobwechsel, Rente.',
    headline: 'Altersvorsorgedepot oder betriebliche Altersvorsorge: Frag zuerst, was dein Arbeitgeber dazugibt',
    lead: 'Im Personalbüro liegt ein Zettel: „Wir unterstützen deine Betriebsrente.“ Zu Hause liest du vom neuen Altersvorsorgedepot mit Zulage. Beides wird gefördert, nur auf verschiedenen Wegen. Dieser Vergleich zeigt dir, wo der Unterschied liegt und in welcher Reihenfolge du vorgehen kannst.',
    listTeaser: 'Zuschuss vom Arbeitgeber oder Zulage vom Staat: Steuer, Abgaben, Jobwechsel und Rente im Vergleich.',
    quickAnswer: {
      title: 'Das Wichtigste in Kürze',
      icon: 'comparison',
      facts: [
        { value: '15 Prozent', label: 'Pflichtzuschuss vom Arbeitgeber, soweit er Sozialbeiträge spart' },
        { value: '540 EUR', label: 'höchste Grundzulage im Altersvorsorgedepot, pro Jahr' },
        { value: 'Beides geht', label: 'Die beiden Förderwege schließen sich nicht aus' },
      ],
      text: 'Kläre zuerst, was dein Arbeitgeber dazugibt. Je mehr das ist, desto eher spricht es für die Betriebsrente. Danach rechnest du aus, welche Zulage du im Altersvorsorgedepot bekommen kannst, und verteilst den Rest.',
      path: { to: '/altersvorsorgedepot#rechner', text: 'Wie viel legt der Staat dazu?', label: 'Meine Zulage berechnen' },
    },
    sections: [
      {
        id: 'unterschied',
        heading: 'Der eine Beitrag kommt vom Brutto, der andere vom Netto',
        blocks: [
          { type: 'paragraph', text: 'Bei der Betriebsrente fließt ein Teil deines Bruttolohns direkt in den Vertrag. Das heißt Entgeltumwandlung. Bis zu festen Grenzen zahlst du darauf erst einmal keine Steuer und keine Sozialbeiträge. Ins Altersvorsorgedepot zahlst du aus deinem Netto ein. Dafür gibt der Staat eine Zulage dazu, und über die Steuererklärung kann ein Steuervorteil dazukommen.' },
          { type: 'table', mobile: 'cards', caption: 'Betriebsrente und Altersvorsorgedepot im Vergleich', head: ['Worum geht es?', 'Betriebsrente', 'Depot'], rows: [
            ['Dein Beitrag', 'Aus dem Bruttolohn', 'Aus dem Netto'],
            ['Was kommt dazu?', 'Geld vom Arbeitgeber', 'Zulage vom Staat'],
            ['Wer wählt den Vertrag?', 'Dein Arbeitgeber', 'Du selbst'],
            ['Beim Jobwechsel', 'Musst du klären', 'Läuft weiter'],
            ['Steuer im Alter', 'Ja', 'Ja'],
            ['Kranken- und Pflegebeiträge im Alter', 'Meistens ja', 'Meistens nein'],
          ], note: 'Gilt für die übliche Entgeltumwandlung aus dem Brutto. Auf Geld aus dem Depot zahlst du keine Kranken- und Pflegebeiträge, wenn du im Alter gesetzlich pflichtversichert bist.' },
        ],
      },
      {
        id: 'zuschuss',
        heading: 'Was dein Arbeitgeber dazugeben muss',
        blocks: [
          { type: 'paragraph', text: 'Bist du als Arbeitnehmer gesetzlich rentenversichert, kannst du eine Entgeltumwandlung verlangen. Läuft sie über Direktversicherung, Pensionskasse oder Pensionsfonds, muss dein Arbeitgeber 15 Prozent dazulegen. Das gilt, soweit er durch die Umwandlung selbst Sozialbeiträge spart. Tarifverträge dürfen davon abweichen.' },
          { type: 'cards', heading: 'So sehen 100 EUR im Monat aus', hint: 'Wische zur zweiten Karte.', items: [
            { icon: 'document', tone: 'mint', eyebrow: 'Betriebsrente', title: '115 EUR im Vertrag', text: '100 EUR von deinem Brutto und 15 EUR Pflichtzuschuss. Auf dem Konto fehlen dir weniger als 100 EUR.' },
            { icon: 'bonus', tone: 'butter', eyebrow: 'Altersvorsorgedepot', title: '132,50 EUR im Vertrag', text: '100 EUR von deinem Netto und im Schnitt 32,50 EUR Grundzulage. Mit Kindern kann es mehr sein.' },
          ] },
          { type: 'honest', heading: 'Ehrlich gesagt', text: 'Diese beiden Zahlen darfst du nicht direkt vergleichen.', items: [
            '100 EUR brutto kosten dich weniger als 100 EUR netto. Wie viel weniger, zeigt dir eine Probeabrechnung vom Lohnbüro.',
            'Im Alter gehen bei der Betriebsrente meist mehr Abgaben ab.',
            'Liegt dein Gehalt über den Beitragsgrenzen, kann der Pflichtzuschuss kleiner sein oder wegfallen.',
          ] },
          { type: 'paragraph', text: 'Dein Arbeitgeber darf auch mehr geben. Frag also nach, denn er muss dich nicht von sich aus auf deinen Anspruch hinweisen. Ein Blick in Tarifvertrag oder Betriebsvereinbarung hilft ebenfalls.' },
        ],
      },
      {
        id: 'steuer-und-abgaben',
        heading: 'Steuer und Sozialabgaben: heute weniger, später mehr',
        blocks: [
          { type: 'paragraph', text: 'Der Vorteil der Betriebsrente steckt in der Lohnabrechnung. Für 2027 gelten diese Grenzen, wenn der Vertrag über Direktversicherung, Pensionskasse oder Pensionsfonds läuft:' },
          { type: 'table', mobile: 'cards', caption: 'Grenzen für die Betriebsrente 2027', head: ['Was gilt?', 'Im Monat', 'Im Jahr'], rows: [
            ['Ohne Sozialbeiträge bis', '354 EUR', '4.248 EUR'],
            ['Ohne Steuer bis', '708 EUR', '8.496 EUR'],
            ['Anspruch auf Umwandlung bis', '354 EUR', '4.248 EUR'],
          ], note: 'Das sind 4 und 8 Prozent der Beitragsbemessungsgrenze in der allgemeinen Rentenversicherung. 2027 beträgt diese Grenze 106.200 EUR im Jahr.' },
          { type: 'paragraph', text: 'Gesparte Sozialbeiträge haben eine Kehrseite. Wer weniger einzahlt, bekommt auch weniger heraus. Das betrifft die gesetzliche Rente, die Erwerbsminderungsrente, das Krankengeld, das Arbeitslosengeld und das Elterngeld. Ein höherer Zuschuss vom Arbeitgeber kann das ausgleichen. Planst du gerade ein Kind, frag deshalb genau nach.' },
          { type: 'segments', segments: [
            { text: 'Beim Altersvorsorgedepot bleiben deine Sozialbeiträge, wie sie sind. Wie der Steuervorteil dort funktioniert, liest du unter ' },
            { text: 'Steuern beim Altersvorsorgedepot', to: '/ratgeber/altersvorsorgedepot-steuern' },
            { text: '.' },
          ] },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calculator', text: 'Die andere Seite des Vergleichs', label: 'Zulage und Zinseszins rechnen', placement: 'mitte' },
        ],
      },
      {
        id: 'jobwechsel',
        heading: 'Was beim Jobwechsel passiert',
        blocks: [
          { type: 'paragraph', text: 'Dein Altersvorsorgedepot hängt nicht am Arbeitsplatz. Du zahlst einfach weiter ein. Bei der Betriebsrente musst du dich kümmern. Was du selbst aus deinem Lohn eingezahlt hast, verlierst du durch den Wechsel nicht.' },
          { type: 'steps', items: [
            { title: 'Prüfen, was dir gehört', text: 'Umgewandelter Lohn und der Pflichtzuschuss gehören dir sofort. Reine Arbeitgeberbeiträge bleiben dir, wenn die Zusage drei Jahre bestand und du mindestens 21 bist.' },
            { title: 'Mitnehmen', text: 'Bei Direktversicherung, Pensionskasse und Pensionsfonds kannst du innerhalb eines Jahres die Übertragung zum neuen Arbeitgeber verlangen. Es gilt eine Obergrenze.' },
            { title: 'Oder selbst weiterzahlen', text: 'Du darfst den Vertrag mit eigenen Beiträgen fortführen. Der Zuschuss vom alten Arbeitgeber fällt dann weg.' },
          ] },
          { type: 'paragraph', text: 'Der neue Arbeitgeber muss den alten Vertrag nicht unverändert übernehmen. Er gibt dir dafür eine gleichwertige Zusage. Frag vorher, ob neue Abschlusskosten entstehen und ob alte Garantien verloren gehen.' },
        ],
      },
      {
        id: 'im-alter',
        heading: 'Was im Alter davon abgeht',
        blocks: [
          { type: 'paragraph', text: 'Was aus geförderten Beiträgen stammt, versteuerst du im Alter voll. Das gilt für beide Wege. Der Unterschied liegt bei der Kranken- und Pflegeversicherung.' },
          { type: 'table', mobile: 'cards', caption: 'Abzüge im Alter, wenn du gesetzlich pflichtversichert bist', head: ['Abzug', 'Betriebsrente', 'Depot'], rows: [
            ['Einkommensteuer', 'Ja', 'Ja'],
            ['Krankenversicherung', 'Ab 206,50 EUR im Monat', 'Nein'],
            ['Pflegeversicherung', 'Ab 206,50 EUR im Monat', 'Nein'],
          ], note: 'Wert für 2027. Krankenbeiträge fallen nur auf den Teil darüber an, Pflegebeiträge dann auf die ganze Betriebsrente. Mehrere Betriebsrenten werden zusammengezählt. Wer im Alter freiwillig gesetzlich versichert ist, zahlt in der Regel auf mehr Einkünfte Beiträge.' },
          { type: 'paragraph', text: 'Ein Beispiel: Du bekommst 300 EUR Betriebsrente im Monat. Krankenbeiträge fallen dann auf 93,50 EUR an, Pflegebeiträge auf die ganzen 300 EUR. Du zahlst dabei den vollen Beitragssatz, also auch den Anteil, den früher der Arbeitgeber getragen hat.' },
        ],
      },
      {
        id: 'fuer-wen',
        heading: 'Für wen was passen kann',
        blocks: [
          { type: 'cards', heading: 'Vier Situationen aus dem Alltag', hint: 'Wische für die nächste Situation.', items: [
            { icon: 'money', tone: 'mint', eyebrow: 'Zuschuss', title: 'Dein Arbeitgeber gibt viel dazu', text: 'Dann prüfe die Betriebsrente zuerst. Je höher der Zuschuss, desto leichter gleicht er die Abgaben im Alter aus.' },
            { icon: 'switch', tone: 'butter', eyebrow: 'Beruf', title: 'Du wechselst öfter den Job', text: 'Das Depot läuft ohne Umbau weiter. Bei der Betriebsrente können sich mehrere kleine Verträge ansammeln.' },
            { icon: 'family', tone: 'mint', eyebrow: 'Familie', title: 'Du hast Kinder', text: 'Im Depot kommen je Kind bis zu 300 EUR Kinderzulage im Jahr dazu. Bei der Betriebsrente aus dem Brutto gibt es das nicht.' },
            { icon: 'choice', tone: 'butter', eyebrow: 'Selbstständig', title: 'Du arbeitest auf eigene Rechnung', text: 'Ohne Arbeitgeber gibt es in der Regel keine Betriebsrente. Das Depot kann dir offenstehen, wenn du die Voraussetzungen erfüllst.' },
          ] },
          { type: 'paragraph', text: 'Oft trifft mehr als eine Karte auf dich zu. Dann kommt es auf die Beträge an, und die kannst du ausrechnen.' },
        ],
      },
      {
        id: 'beides',
        heading: 'Beides zusammen: So gehst du vor',
        blocks: [
          { type: 'paragraph', text: 'Du musst dich nicht für einen Weg entscheiden. Du kannst Lohn umwandeln und zusätzlich in ein gefördertes Depot einzahlen. Wichtig ist, dass die Summe jeden Monat in dein Budget passt.' },
          { type: 'steps', items: [
            { title: 'Zuschuss klären', text: 'Lass dir Zuschuss, Vertrag und Kosten schriftlich geben. Bitte auch um eine Probeabrechnung.' },
            { title: 'Zulage ausrechnen', text: 'Sieh nach, was der Staat bei deinem Beitrag und deinen Kindern dazugibt.' },
            { title: 'Rest verteilen', text: 'Lege erst eine Reserve für den Alltag zurück. Aus beiden Verträgen kommst du vor der Rente nur schwer an dein Geld.' },
          ] },
          { type: 'segments', segments: [
            { text: 'Du hast schon einen Riestervertrag? Dann nicht kündigen, erst prüfen. Welche Wege es gibt, steht unter ' },
            { text: 'Riester behalten oder wechseln', to: '/ratgeber/riester-altersvorsorgedepot-wechsel' },
            { text: '.' },
          ] },
          { type: 'paragraph', text: 'Beim Altersvorsorgedepot vermittelt Healio nur die Versicherungsvarianten, keine reinen Depots bei Banken oder Brokern. Im Termin gehen wir deine Zahlen durch. Bring dazu gern das Angebot deines Arbeitgebers mit.' },
          { type: 'path', to: '/altersvorsorgedepot#rechner', icon: 'calendar', text: 'Erst Zulage rechnen, danach Termin wählen', label: 'Zum Altersvorsorgedepot', placement: 'ende' },
        ],
      },
    ],
    faqs: [
      { question: 'Kann mein Arbeitgeber in mein Altersvorsorgedepot einzahlen?', answer: 'Ja, das ist möglich. Die Zahlung zählt dann aber als steuerpflichtiger Arbeitslohn und gilt als dein eigener Beitrag. Einen Pflichtzuschuss von 15 Prozent gibt es dafür nicht. Er gehört zur Entgeltumwandlung in der Betriebsrente.' },
      { question: 'Bekomme ich den Zuschuss auch, wenn meine Betriebsrente schon lange läuft?', answer: 'Ja, der Pflichtzuschuss gilt seit 2022 auch für ältere Vereinbarungen zur Entgeltumwandlung. Ausnahmen kann es durch einen Tarifvertrag geben. Fehlt der Zuschuss auf deiner Abrechnung, frag im Personalbüro nach.' },
      { question: 'Gilt der Anspruch auch, wenn ich nach Tarif bezahlt werde?', answer: 'Tariflohn darf nur umgewandelt werden, wenn der Tarifvertrag das vorsieht oder zulässt. Dort kann auch stehen, welcher Vertrag genutzt wird und wie hoch der Zuschuss ist.' },
      { question: 'Was passiert, wenn mein Arbeitgeber pleitegeht?', answer: 'Ansprüche aus einer Entgeltumwandlung sind laut Deutscher Rentenversicherung vom ersten Tag an gegen eine Insolvenz des Arbeitgebers geschützt. Eine Direktversicherung läuft bei einem Versicherer und damit getrennt vom Vermögen deines Arbeitgebers.' },
    ],
    sourceIds: ['betravg1a', 'betravg1b', 'betravg4', 'betravg26a', 'estg3', 'svev1', 'sgb226', 'sgb229', 'sv2027', 'sv2027-drv', 'drv-bav', 'bmf', 'gesetz'],
    sourceReviewNote: 'Die Grenzen für 2027 sind aus der Verordnung über die Rechengrößen berechnet und ändern sich in der Regel jedes Jahr.',
    relatedSlugs: ['altersvorsorgedepot-steuern', 'altersvorsorgedepot-foerderung', 'altersvorsorgedepot-zinseszins'],
  });
