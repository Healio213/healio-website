// Anfrageseite /altersvorsorgedepot/riester (Umzug ins neue Depot).
// Zahlen: FAKTENBASIS.md und Quellenprüfung vom 08.10.2026.
// Öffentliche Kernbotschaft bei Riester: „Nicht kündigen, erst prüfen.“
export default {
  slug: 'riester',
  // Fünf Fragen statt Zulagenrechner (RiesterStrecke.jsx), Franks Auftrag 28.12.2026.
  strecke: 'riester',
  seo: {
    title: 'Riester ins Altersvorsorgedepot übertragen? Erst prüfen | Healio',
    description: 'Ab 2027 kann dein Riestervertrag ins neue Depot umziehen. Vergleiche Förderung, Kosten und Garantie, bevor du etwas änderst. Nicht kündigen, erst prüfen.',
    ogImageAlt: 'Healio: Riestervertrag ins Altersvorsorgedepot übertragen',
  },
  hero: {
    brotkrume: 'Riestervertrag',
    eyebrow: 'Das Altersvorsorgedepot löst Riester ab 2027 ab',
    h1: 'Du hast noch Riester? In fünf Fragen siehst du, was der Wechsel ins Altersvorsorgedepot bringt.',
    unterzeile: 'Ab 2027 gibt es die neue Förderung mit dem Altersvorsorgedepot. Dein alter Vertrag darf weiterlaufen, ruhen oder umziehen. Sieh dir erst an, wo du stehst. Danach legen wir im Termin die echten Zahlen nebeneinander.',
    fussnote: 'Nicht kündigen, erst prüfen: Eine Kündigung mit Auszahlung kann Zulagen und Steuervorteile kosten.',
    knopf: 'Zeig mir, wo ich stehe',
    linkInhalt: 'Erst die Regeln für den Umzug lesen',
    vertrauenszeile: 'Umzug per Übertragungsauftrag · Kostengrenzen im Gesetz · Vergleich mit deinen Unterlagen',
    karte: {
      titel: 'Alte und neue Förderung im Vergleich',
      kacheln: [
        { key: 'grundzulage', wert: 'bis zu 540 EUR', text: 'neue Grundzulage, unabhängig vom Einkommen' },
        { key: 'alt', motiv: 'riester', wert: '175 EUR', text: 'alte Grundzulage, höchstens' },
        { key: 'kosten', motiv: 'check', wert: '150 EUR', text: 'höchstens für die Übertragung beim neuen Vertrag' },
      ],
      hinweis: 'Neue Grundzulage bei 150 EUR Monatsbeitrag, alte Grundzulage bei vollem Mindesteigenbeitrag. Was dein alter Vertrag für die Übertragung verlangt, kann abweichen.',
    },
  },
  fakten: {
    ueberschrift: 'Was beim Umzug gilt',
    intro: 'Diese fünf Punkte prüfst du vor jedem Umzug. Zu jedem steht die Quelle dabei.',
    karten: [
      { wert: '3 Wege', titel: 'Behalten, ruhen, umziehen', text: 'Du führst den Vertrag weiter. Oder du stellst ihn beitragsfrei und sparst neu. Oder du überträgst das Guthaben samt Zulagen in einen neuen Vertrag.', quelle: 'drvReform' },
      { wert: 'endgültig', titel: 'Der Förderwechsel', text: 'Ein neuer geförderter Vertrag ab 2027 bringt alle deine Riesterverträge ins neue Fördersystem. Zur alten Förderung führt kein Weg zurück.', quelle: 'gesetz' },
      { wert: 'Auftrag', titel: 'Übertragen statt kündigen', text: 'Das Guthaben wandert per ausdrücklichem Übertragungsauftrag direkt in den neuen Vertrag. Lass dir das Geld nicht erst selbst auszahlen.', quelle: 'zfaWechsel' },
      { wert: '150 EUR', titel: 'Kostengrenze beim neuen Vertrag', text: 'Der neue Vertrag darf auf das übertragene geförderte Kapital keine neuen Abschlusskosten nehmen. Für die Übertragung sind höchstens 150 EUR Verwaltungskosten erlaubt. Was der alte Vertrag verlangt, steht in seinen Bedingungen.', quelle: 'gesetz' },
      { wert: '80 oder 100 %', titel: 'Garantie im Blick', text: 'Alte Riesterverträge haben meist eine volle Beitragsgarantie. Ein Depot ohne Garantie schwankt. Garantieprodukte sagen 80 oder 100 Prozent der Beiträge samt Zulagen zum Beginn der Auszahlung zu.', quelle: 'gesetz' },
    ],
  },
  beispiele: {
    ueberschrift: 'Alt und neu bei gleichem Beitrag',
    labels: { beitrag: 'Beitrag jährlich', zulage: 'Neue Zulage pro Jahr', quote: 'neue Förderquote {quote}' },
    karten: [
      { titel: 'Alte Riesterförderung', festwerte: { eigenbeitrag: '4 %', eigenbeitragRest: 'Gesamtbeitrag in Prozent des Vorjahreseinkommens', zulage: '175 EUR', zulageRest: 'Grundzulage höchstens' }, text: 'Für die volle Zulage mussten Beitrag und Zulagen zusammen 4 Prozent des Vorjahreseinkommens erreichen, höchstens 2.100 EUR. Mindestens 60 EUR im Jahr.' },
      { titel: 'Neue Förderung, 100 EUR im Monat', eingabe: { monatsbeitrag: 100 }, text: 'Unabhängig vom Einkommen. Die ersten 360 EUR werden mit 50 Prozent gefördert, der Rest bis 1.800 EUR mit 25 Prozent.' },
      { titel: 'Neue Förderung, ein Kind', eingabe: { monatsbeitrag: 150, kinder: 1 }, text: 'Je Kind bis zu 300 EUR. Bei Riester gab es je nach Geburtsjahr 185 oder 300 EUR.' },
    ],
    kleingedruckt: 'Gegenüberstellung bei gleichem Eigenbeitrag für unmittelbar Förderberechtigte. Mit kleinem Einkommen oder vielen Kindern kann im Einzelfall die alte Förderung vorn liegen. Nicht eingerechnet sind Vertragskosten, Garantiekosten und Wertentwicklung.',
  },
  vertiefung: {
    ueberschrift: 'Was wir vor einem Umzug vergleichen',
    intro: 'Ein Umzug lohnt sich nur, wenn die neue Lösung bei deinem Beitrag mehr bringt, als du aufgibst.',
    bloecke: [
      { titel: 'Deine Unterlagen', text: 'In Jahresmitteilung und Zulagenbescheinigung siehst du Guthaben, Beiträge und Zulagen. Garantie und Kosten stehen in deinen Vertragsunterlagen. Mehr brauchst du für den Vergleich nicht.' },
      { titel: 'Förderung bei gleichem Beitrag', text: 'Wir stellen gegenüber, was dir die alte und die neue Förderung bei deinem Beitrag bringen. Wer wenig verdient oder mehrere Kinder hat, fährt mit der alten Förderung manchmal besser.' },
      { titel: 'Kosten auf beiden Seiten', text: 'Was der alte Anbieter für die Übertragung verlangt, regelt dein Vertrag. Beim neuen Vertrag gelten die gesetzlichen Grenzen. Erst wenn beide Zahlen schriftlich vorliegen, ergibt ein Umzug Sinn.' },
      { titel: 'Garantie oder Chance', text: 'Willst du die Garantie behalten, kommt ein Garantieprodukt mit 80 oder 100 Prozent in Frage. Ein Depot ohne Garantie hat mehr Chancen und mehr Schwankung. Diese Abwägung triffst du, nicht der Rechner.' },
      { titel: 'Partner mit mittelbarer Förderung', text: 'Wird dein Ehepartner über dich mittelbar gefördert, wirkt sich der Wechsel auch auf ihn aus. Rechnet das vor der Entscheidung gemeinsam durch.' },
      { titel: 'Kein Zeitdruck', text: 'Eine allgemeine Wechselfrist gibt es nicht. Für 2027 zählen Beiträge, die im Jahr 2027 geleistet werden, und den Zulagenantrag für 2027 kannst du bis 31.12.2029 stellen.' },
    ],
  },
  rechner: {
    voreinstellung: { monatsbeitrag: 100, kinder: 0, unter25: false, selbststaendig: false, riester: true },
    felder: ['monatsbeitrag', 'kinder'],
  },
  check: {
    eyebrow: 'Unverbindlich, mit deinem Vertrag',
    ueberschrift: 'Dein Riester-Check vor dem Umzug',
    unterzeile: 'Wir vergleichen deinen Vertrag mit der neuen Förderung, bevor du irgendetwas unterschreibst.',
    karten: [
      { icon: 'rechnung', titel: 'Stand ansehen', text: 'Fünf Fragen zu Vertrag, Beitrag und Alter. Danach kennst du die neue Zulage und weißt, was du mitbringen solltest.' },
      { icon: 'vertragsvergleich', titel: 'Vertrag nebeneinanderlegen', text: 'Im Termin schauen wir auf Jahresmitteilung, Kosten und Garantie. Rechne mit rund 10 Minuten.' },
      { icon: 'weg', titel: 'Weg wählen', text: 'Weiterführen, ruhen lassen oder übertragen. Für einen Umzug in eine Versicherungsvariante bereiten wir den schriftlichen Übertragungsauftrag vor.' },
    ],
    ablaufzeile: 'Such dir einen Termin aus und leg deine letzte Jahresmitteilung bereit.',
    startzeile: 'Zielverträge für einen Umzug dürfen seit dem 1. Januar 2027 angeboten werden. Eine allgemeine Wechselfrist existiert nicht.',
    knopfTermin: 'Erst die fünf Fragen',
    knopfRueckruf: 'Rückruf zum Riestervertrag',
  },
  startinfo: {
    eyebrow: 'Du willst noch nichts entscheiden?',
    ueberschrift: 'Wir melden uns, wenn der Umzug möglich wird',
    text: 'Mit Vorname und E-Mail kommst du auf unsere Infoliste. Du erfährst, wann die ersten Zielverträge verfügbar sind und was das für bestehende Riesterverträge heißt. Abbestellen kannst du mit einem Klick.',
    knopf: 'Auf die Infoliste setzen',
    fahrplan: 'Zuschuss-Fahrplan ansehen (PDF)',
    rechnerLink: 'Nur auf die Infoliste',
  },
  passt: {
    passtTitel: 'Ein Umzug kann passen, wenn',
    passtItems: [
      'dein Riestervertrag wenig Zulage bringt oder hohe Kosten hat,',
      'du mit deinem Beitrag nach der neuen Formel auf mehr Zulage kommst,',
      'du die Chancen eines Depots nutzen willst und dafür Schwankungen akzeptierst,',
      'du vor der Entscheidung beide Fördersysteme sehen willst.',
    ],
    passtNichtTitel: 'Eher nicht, wenn',
    passtNichtItems: [
      'du die volle Beitragsgarantie behalten willst und kein Garantieprodukt möchtest. Dann ist Weiterführen oft der ruhigere Weg.',
      'du ein kleines Einkommen oder mehrere Kinder hast und die alte Förderung dir mehr bringt.',
      'dein Ziel ein Bank- oder Fondssparplan ist. Diese Produkte vermittelt Healio nicht.',
    ],
  },
  faq: [
    { question: 'Muss ich meinen Riestervertrag 2027 wechseln?', answer: 'Nein. Es gibt keinen Zwang und keine allgemeine Wechselfrist. Bestehende Verträge behalten grundsätzlich ihre alte Förderung, solange du nicht selbst wechselst oder einen neuen geförderten Vertrag abschließt.' },
    { question: 'Was passiert mit meinen bisherigen Zulagen?', answer: 'Bei einer Übertragung in einen neuen zertifizierten Vertrag gehen Guthaben und Zulagen mit. Eine Kündigung mit Auszahlung kostet dich dagegen die Förderung. Deshalb gilt: nicht kündigen, erst prüfen.' },
    { question: 'Kann ich zurück, wenn mir die neue Förderung nicht gefällt?', answer: 'Nein. Der Wechsel ins neue Fördersystem ist unwiderruflich und gilt für alle deine Riesterverträge zusammen.' },
    { question: 'Wie lange dauert eine Übertragung?', answer: 'Für die Übertragung gilt in der Regel eine Frist von drei Monaten zum Quartalsende. Annahme, Frist und Kosten lassen wir uns vorher schriftlich bestätigen.' },
    { question: 'Ich habe zwei Riesterverträge. Was gilt dann?', answer: 'Der Förderwechsel gilt einheitlich für alle Bestandsverträge. Einen Vertrag in der alten und einen in der neuen Förderung zu führen, ist nicht vorgesehen.' },
    { question: 'Prüft Healio auch Bank- und Fondssparpläne?', answer: 'Die Förderregeln erklären wir dir für jeden Riestervertrag. Vermitteln kann Healio aber nur Versicherungsvarianten. Für einen Umzug in ein reines Bank- oder Fondsprodukt brauchst du einen dafür zugelassenen Anbieter oder Vermittler.' },
  ],
  quellen: [
    { id: 'drvReform', wofuer: 'Drei Wege für bestehende Verträge' },
    { id: 'gesetz', wofuer: 'Förderwechsel, Kostengrenzen und Garantie' },
    { id: 'zfaWechsel', wofuer: 'Ablauf einer Übertragung' },
    { id: 'zfaKuendigen', wofuer: 'Folgen einer Kündigung' },
    { id: 'zfa', wofuer: 'Alte und neue Förderung' },
    { id: 'estg89', wofuer: 'Frist für den Zulagenantrag' },
  ],
  weiterlesen: ['riester-altersvorsorgedepot-wechsel', 'riester-alte-oder-neue-foerderung', 'altersvorsorgedepot-garantie'],
  weiterlesenTitel: 'Weiterlesen zum Wechsel',
  abschlussKnopf: 'Meinen Stand in fünf Fragen ansehen',
  verwandt: ['riester-kuendigen', 'selbststaendige', 'ehepartner', 'eltern', 'unter-25', 'elternzeit', 'kindergeld-endet'],
  fussHinweis: 'Hinweis zu bestehenden Riesterverträgen und zur Reform. Eine Prüfung deines konkreten Vertrags ersetzt er nicht. Auch im neuen Vertrag liegt das Geld grundsätzlich bis zur Rente fest. Ohne Garantie kann ein Depot Verluste machen.',
};
