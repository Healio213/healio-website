export const ALTERSVORSORGE_HUB_PATH = '/ratgeber/altersvorsorgedepot';
export const ALTERSVORSORGE_REVIEW_DATE = '2026-10-08';

export const altersvorsorgeClusters = [
  { id: 'grundlagen', title: 'Das neue Depot verstehen', description: 'Start, Voraussetzungen und Förderung verständlich erklärt.' },
  { id: 'riester', title: 'Mit einem Riester-Vertrag entscheiden', description: 'Behalten, übertragen oder pausieren: die Unterschiede und die Unterlagen dafür.' },
  { id: 'familien', title: 'Als Familie planen', description: 'Kinderzulage, Elternzeit und Veränderungen beim Kindergeld.' },
  { id: 'selbststaendige', title: 'Als Selbstständiger vorsorgen', description: 'Förderberechtigung, schwankende Einnahmen und die Reserve für deine Praxis.' },
  { id: 'entscheidung', title: 'Kosten, Anlage und Auszahlung prüfen', description: 'Kosten und Risiken abwägen, Alternativen vergleichen und die Auszahlung verstehen.' },
];

const SOURCE_URLS = {
  regierung: ['Bundesregierung: Reform der privaten Altersvorsorge', 'https://www.bundesregierung.de/breg-de/aktuelles/reform-private-altersvorsorge-2400072'],
  gesetz: ['Bundestag: finaler Gesetzesbeschluss, BR-Drs. 206/26', 'https://dserver.bundestag.de/brd/2026/0206-26.pdf'],
  bmf: ['Bundesfinanzministerium: Fragen zur Altersvorsorgereform', 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/reform-der-privaten-altersvorsorge.html'],
  zfa: ['Deutsche Rentenversicherung: Reform und Zulagen', 'https://riester.deutsche-rentenversicherung.de/DE/FAQ/FAQ_artikel'],
  'riester-kuendigung': ['Deutsche Rentenversicherung: Riester kündigen und Alternativen', 'https://riester.deutsche-rentenversicherung.de/DE/Riester-optimieren/Kuendigen-oder-nicht-kuendigen'],
  'familien-foerderung': ['Deutsche Rentenversicherung: Förderung, Elternzeit und Kindererziehungszeiten', 'https://riester.deutsche-rentenversicherung.de/DE/Lohnt-sich-Riester/Staatliche-Foerderung-fuer-Sie/staatliche-foerderung-fuer-sie'],
  estg10: ['Einkommensteuergesetz: Basisrente und Sonderausgaben, § 10', 'https://www.gesetze-im-internet.de/estg/__10.html'],
  estg85: ['Einkommensteuergesetz: Kinderzulage, § 85', 'https://www.gesetze-im-internet.de/estg/__85.html'],
  estg89: ['Einkommensteuergesetz: Zulagenantrag, § 89', 'https://www.gesetze-im-internet.de/estg/__89.html'],
  rv84: ['Deutsche Rentenversicherung: Grundzulage ab 2027, § 84', 'https://rvrecht.deutsche-rentenversicherung.de/SharedDocs/rvRecht/05_Normen_und_Vertraege/02_C-K/EStG/0084/0084_2027_01_01.html'],
  rv85: ['Deutsche Rentenversicherung: Kinderzulage, § 85 in der Fassung für 2027', 'https://rvrecht.deutsche-rentenversicherung.de/SharedDocs/rvRecht/05_Normen_und_Vertraege/02_C-K/EStG/0085/0085_2027_01_01.html'],
  rv10a: ['Deutsche Rentenversicherung: Sonderausgaben und Förderberechtigung, § 10a für 2027', 'https://rvrecht.deutsche-rentenversicherung.de/SharedDocs/rvRecht/05_Normen_und_Vertraege/02_C-K/EStG/0010a/0010a_2027_01_01.html'],
  'reform-drv': ['Deutsche Rentenversicherung: Altersvorsorge-Reformgesetz und Riesterwechsel', 'https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Moeglichkeiten-der-Altersvorsorge/Altervorsorgereformgesetz'],
  kindergeld: ['Familienportal: Kindergeld und Altersgrenzen', 'https://familienportal.de/familienportal/familienleistungen/kindergeld/faq/bis-zu-welchem-alter-meines-kindes-bekomme-ich-kindergeld--124966'],
  bafin: ['BaFin: Neue Produkte in der privaten Altersvorsorge ab 2027', 'https://www.bafin.de/DE/verbraucherinnen-verbraucher/themen-finanzprodukte/altersvorsorge/private_altersvorsorge/altersvorsorge_depot/altersvorsorge_depot_node.html'],
  'bafin-hybrid': ['BaFin: Fachartikel zu dynamischen Hybridprodukten', 'https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Fachartikel/2025/fa_250702_dynamischen_Hybridprodukte.html'],
  deckrv2: ['Deckungsrückstellungsverordnung: Höchstzinssatz, § 2', 'https://www.gesetze-im-internet.de/deckrv_2016/__2.html'],
  betravg1a: ['Betriebsrentengesetz: Entgeltumwandlung und Zuschuss, § 1a', 'https://www.gesetze-im-internet.de/betravg/__1a.html'],
  betravg1b: ['Betriebsrentengesetz: Ansprüche beim Ausscheiden, § 1b', 'https://www.gesetze-im-internet.de/betravg/__1b.html'],
  betravg4: ['Betriebsrentengesetz: Übertragung beim Jobwechsel, § 4', 'https://www.gesetze-im-internet.de/betravg/__4.html'],
  betravg26a: ['Betriebsrentengesetz: Zuschuss bei älteren Vereinbarungen, § 26a', 'https://www.gesetze-im-internet.de/betravg/__26a.html'],
  estg3: ['Einkommensteuergesetz: steuerfreie Beiträge, § 3 Nr. 63', 'https://www.gesetze-im-internet.de/estg/__3.html'],
  svev1: ['Sozialversicherungsentgeltverordnung: beitragsfreie Beiträge, § 1', 'https://www.gesetze-im-internet.de/svev/__1.html'],
  sgb226: ['Sozialgesetzbuch V: Beiträge auf Betriebsrenten und Freibetrag, § 226', 'https://www.gesetze-im-internet.de/sgb_5/__226.html'],
  sgb229: ['Sozialgesetzbuch V: Betriebsrenten als Versorgungsbezüge, § 229', 'https://www.gesetze-im-internet.de/sgb_5/__229.html'],
  sv2027: ['Bundesrat: Rechengrößen der Sozialversicherung 2027, BR-Drs. 576/26', 'https://dserver.bundestag.de/brd/2026/0576-26.pdf'],
  'sv2027-drv': ['Deutsche Rentenversicherung: Rechengrößen für 2027 beschlossen', 'https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/261120-sv-rechengroessen-vo-2027.html'],
  'drv-bav': ['Deutsche Rentenversicherung: Broschüre Betriebliche Altersversorgung', 'https://www.deutsche-rentenversicherung.de/SharedDocs/Downloads/DE/Broschueren/national/betriebliche_altersversorgung.pdf?__blob=publicationFile&v=6'],
};

const NEXT_STEPS = {
  webinar: { label: 'Zuschuss-Fahrplan und Startinfos ansehen', heading: 'Die nächsten Fragen gemeinsam klären', anchor: 'webinar', text: 'Auf der nächsten Seite findest du den Zuschuss-Fahrplan zum Herunterladen. Du kannst dich für neue Details und den Start vormerken oder eine persönliche Frage stellen. Webinar-Einladungen folgen, sobald Termine feststehen.' },
  check: { label: 'Zulage berechnen und Januarstart vorbereiten', heading: 'Deine Rechnung und den nächsten Schritt vorbereiten', anchor: 'rechner', text: 'Berechne zuerst deine mögliche Grund- und Kinderzulage ohne Anmeldung. Danach kannst du deine Rechnung mit dem Kurzformular für Januar vormerken. Im etwa 10-minütigen Vorabcheck klären wir Förderberechtigung, Kinderzuordnung und einen möglichen Riesterwechsel.' },
  calculator: { label: 'Meinen Zuschuss berechnen', heading: 'Die Beispielrechnung für dich ausprobieren', anchor: 'rechner', text: 'Unser Rechner zeigt Grund- und Kinderzulage für unterschiedliche Eigenbeiträge ohne Anmeldung. Wenn du deinen Start vorbereiten möchtest, kannst du anschließend deine Rechnung mit dem Kurzformular für Januar vormerken. Deine persönlichen Fördervoraussetzungen prüfen wir im Vorabcheck.' },
};

export function makeAltersvorsorgeArticle(raw) {
  const {
    sourceIds, relatedSlugs, nextStep = 'webinar', audience = 'standard',
    // Ohne eigene Angabe gilt der gemeinsame Stand der ersten 24 Ratgeber.
    publishedAt = '2026-10-09', publishedAtLabel = '9. Oktober 2026',
    updatedAt = publishedAt, updatedAtLabel = publishedAtLabel,
    sourcesCheckedAt = ALTERSVORSORGE_REVIEW_DATE, sourcesCheckedAtLabel = '8. Oktober 2026',
    sourceReviewNote, ...content
  } = raw;
  const step = NEXT_STEPS[nextStep];
  if (!step) throw new Error(`Unbekannter nächster Schritt: ${nextStep}`);
  const sources = {
    checkedAt: sourcesCheckedAt,
    checkedAtLabel: sourcesCheckedAtLabel,
    ...(sourceReviewNote ? { intro: sourceReviewNote } : {}),
    items: sourceIds.map((id) => {
      const source = SOURCE_URLS[id];
      if (!source) throw new Error(`Unbekannte Quelle: ${id}`);
      return { id, label: source[0], href: source[1] };
    }),
  };
  const variant = audience === 'standard' ? '' : `?fuer=${audience}`;
  const wordCount = JSON.stringify([content.lead, content.sections, content.faqs]).split(/\s+/).length;
  return {
    ...content,
    kind: 'ratgeber',
    topic: 'altersvorsorge',
    contentStatus: 'published',
    audience,
    nextStep,
    listTitle: content.headline,
    publishedAt,
    publishedAtLabel,
    updatedAt,
    updatedAtLabel,
    readingTimeMinutes: Math.max(3, Math.ceil(wordCount / 210)),
    factNuggetHeading: 'Was Healio mit dir klärt',
    factNugget: 'Healio begleitet die Versicherungsvarianten der geförderten Altersvorsorge und hilft dir, Förderung, vorhandene Verträge, Kosten und Risiken zusammen zu betrachten. Die Ratgeber erklären auch andere Produktwege allgemein. Bei einem von Healio vermittelten Versicherungsabschluss wird Healio vom Versicherungsunternehmen über die Vertragskosten vergütet. Konkrete Angebote werden erst besprochen, wenn sie tatsächlich verfügbar und geprüft sind.',
    internalCta: {
      id: 'altersvorsorge-naechster-schritt',
      heading: step.heading,
      label: step.label,
      to: `/altersvorsorgedepot${variant}#${step.anchor}`,
      utmCampaign: 'altersvorsorge-ratgeber',
      blocks: [{ type: 'paragraph', text: step.text }],
    },
    onward: {
      heading: 'Passende Ratgeber zum Weiterlesen',
      segments: [
        { text: 'Alle Themen findest du in der ', },
        { text: 'Ratgeberübersicht zum Altersvorsorgedepot', to: ALTERSVORSORGE_HUB_PATH },
        { text: '. Vertiefe anschließend die Fragen, die für deine Entscheidung offen sind.' },
      ],
    },
    sources,
    relatedSlugs,
    footnote: `Redaktion: Healio GmbH. Quellenstand: ${sourcesCheckedAtLabel}. Allgemeine Information zur privaten Altersvorsorge, keine individuelle Anlage- oder Steuerempfehlung. Beispielrechnungen sind keine Renditezusagen. Anbieterbedingungen und persönliche Voraussetzungen müssen vor einem Abschluss geprüft werden.`,
  };
}
