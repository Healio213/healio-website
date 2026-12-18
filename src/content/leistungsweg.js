/**
 * Leistungsweg: Jeder Ratgeber und jeder Blogartikel führt zur passenden
 * Leistungsseite, mindestens zur Bausteinübersicht /leistungen (Auftrag Frank,
 * 27.10.2026: „Es gilt natürlich für alle Ratgeber“).
 *
 * Diese Datei ist die einzige Stelle für
 *   - die Zuordnung Slug oder Themengruppe -> Leistungsseite (Rückfall
 *     /leistungen, auch für künftige Ratgeber und Blogartikel),
 *   - die Texte des Zwischendurch-Hinweises und des Abschluss-Blocks, je
 *     Ziel einmal formuliert (mit wenigen Varianten je Themenfeld),
 *   - die Planung, wo im Artikel die Hinweise stehen.
 *
 * Gezeigt wird das in src/components/leistungsweg/LeistungsHinweis.jsx
 * (Ratgeber-Vorlage und Blogartikel) und als statisches HTML in
 * scripts/generate-seo-pages.mjs. Geprüft von
 * scripts/check-leistungsweg-contract.mjs (npm run test:leistungsweg).
 *
 * Bewusst ohne Alias-Importe (@/...), damit Node-Skripte die Datei direkt
 * laden können. Sie importiert keine Artikelliste (registry.js,
 * gliederung.js), nur die kleine Hilfe für Wortzahlen und die Rechner-Karte.
 *
 * Texte: Du-Form, echte Umlaute, keine Gedankenstriche, Nutzen zuerst, der
 * Kassenbonus nur als Zusatz danach (er trägt den Beitrag, nie Bargeld).
 * Alle Zahlen stehen wortgleich auf der Zielseite:
 *   - ambulant 50 bis 100 Prozent je Stufe, Sehhilfen in jeder Stufe 100
 *     Prozent bis der Topf ausgeschöpft ist, jeder Topf ab Beginn in voller
 *     Höhe (AmbulantAufEinenBlick.jsx, AmbulantConversionFlow.jsx, SDK-AVB
 *     1.753a),
 *   - Gesundheitsfragen ja, keine Ablehnung (Rote Linie, /ambulant),
 *   - Zahn, stationär, Tier: Formulierungen der Karten auf /leistungen
 *     (src/i18n/locales/de/leistungen.json, paths.items),
 *   - Schwangerschaft: Vorsorgetopf zahlt Untersuchungen ab Versicherungsbeginn,
 *     ohne Wartezeit (src/components/BenefitFunnelPage.jsx, Frank 04.11.2026),
 *   - ambulant/schwangerschaft: Vorsorge-Untersuchungen wie Feinultraschall
 *     je nach Tarif 50 bis 100 Prozent, ab Versicherungsbeginn und ohne
 *     Wartezeit (Ratgeber schwanger-zusatzversicherung: Tabelle
 *     „Vorsorge-Topf je Tarifstufe“, „Kurz gesagt“, Schlussabsatz).
 *
 * Eine Abschluss-Karte (Frank, 27.10.2026): Am Ende steht genau eine Karte auf
 * eine Healio-Seite, dazu der Textlink „Alle Bausteine ansehen“. Zeigt die
 * Rechner-Karte der Gruppe auf eine andere Seite als der Abschluss-Block,
 * schaltet der Artikel sie mit rechner: false ab (Schwangerschaft) oder das
 * Ziel folgt der Rechner-Karte (familienversicherung-krankenkasse). Externe
 * Karten wie der KassenBoost-Vergleich zählen nicht als Healio-Seite.
 * Knopftexte nennen den Baustein („Baustein … ansehen“, „Zum Baustein …“),
 * nie „Zur Seite …“.
 *
 * SDK-Weg in der Schwangerschaft (Frank, 27.10.2026: „Das musst du auf den
 * SDK-Tarif ziehen“): schwanger-zusatzversicherung führt zu /ambulant. Am
 * Ende steht nur ihr Schlussknopf „SDK-Tarife ansehen“ (/ambulant#tarifwahl)
 * mit dem Textlink auf alle Bausteine, kein Block auf /schwangerschaft. Der
 * Hinweis im Text (Variante schwangerschaft) führt über den Anker direkt zur
 * SDK-Tarifwahl, weil der UKV-Vorsorge-Baustein auf /ambulant für eine
 * bestehende Schwangerschaft nicht gedacht ist.
 */

import { collectBlockText } from './ratgeber/articleText.js';
import { resolveRatgeberRechner } from './ratgeber/rechnerWege.js';

export const LEISTUNGEN_PFAD = '/leistungen';

// Ab dieser Wortzahl im Fließtext bekommt eine Seite einen zweiten
// Zwischendurch-Hinweis, sofern dort noch kein gleichwertiger Hinweis steht.
export const ZWEITER_HINWEIS_AB_WOERTERN = 1800;

// Steht im Ratgeber schon ein gleichwertiger Hinweis (Weg-Karte, Karten,
// Tarifvergleich) auf dieselbe Seite in diesem Bereich des Fließtexts, ist er
// der Zwischendurch-Hinweis. Ein neuer Hinweis käme nur doppelt dazu.
export const MITTE_BEREICH = Object.freeze([0.12, 0.7]);
// Mindestabstand eines neuen Hinweises zu einem gleichwertigen Hinweis auf
// dieselbe Seite: ein Fünftel des Fließtexts, mindestens 300 Wörter.
export const MIN_ABSTAND_ANTEIL = 0.2;
export const MIN_ABSTAND_WOERTER = 300;

/* -------------------------------------------------------------------------
 * Ziele und Texte
 * ---------------------------------------------------------------------- */

// mitte: frage (fett), text (ein Satz), label (Knopf)
// ende:  titel, text (ein Satz Nutzen), label (Hauptknopf)
// alleBausteine: Textlink „Alle Bausteine ansehen“ auf /leistungen zeigen.
// anker: Hinweis und Abschluss springen auf diesen Abschnitt der Zielseite.
//   Steht er am Ziel, gilt er für alle Varianten; eine Variante setzt ihn
//   mit eigenem anker (oder anker: null) neu. Die Zuordnung prüft weiter nur
//   den Pfad (to).
// kopf: Knopf oben rechts in der Kopfleiste am Rechner, solange ein Ratgeber
//   oder Blogartikel mit diesem Ziel offen ist (Header.jsx, Stufe 1 der
//   Ratgeber-Analyse 17.12.2026: Online-Abschluss vor Termin).
export const LEISTUNGSZIELE = Object.freeze({
  ambulant: {
    to: '/ambulant',
    // Direkt in die Tarifwahl (17.12.2026): Oben auf /ambulant lagen bis zum
    // Knopf „Abschließen“ am Handy noch gut fünf Bildschirme.
    anker: 'tarifwahl',
    icon: 'ambulant',
    alleBausteine: true,
    kopf: { label: 'Ambulante Tarife ansehen' },
    mitte: {
      frage: 'Heilpraktiker oder Osteopathie selbst bezahlen?',
      text: 'Der Baustein ambulant erstattet je nach Tarif 50 bis 100 Prozent.',
      label: 'Baustein ansehen',
    },
    ende: {
      titel: 'Welcher Baustein passt zu dir?',
      text: 'Ein Tarif für Heilpraktiker, Osteopathie, Brille und Vorsorge, und jeder Topf steht dir ab Beginn in voller Höhe zur Verfügung. Gesundheitsfragen ja, keine Ablehnung.',
      label: 'Zum Baustein ambulant',
    },
    varianten: {
      brille: {
        icon: 'glasses',
        mitte: {
          frage: 'Brille oder Kontaktlinsen selbst bezahlen?',
          text: 'Im Baustein ambulant gibt es für Sehhilfen in jeder Stufe 100 Prozent, bis der Topf ausgeschöpft ist.',
        },
      },
      vorsorge: {
        icon: 'prevention',
        mitte: {
          frage: 'Vorsorge, die deine Kasse nicht zahlt?',
          text: 'Der Baustein ambulant erstattet sie je nach Tarif zu 50 bis 100 Prozent.',
        },
      },
      // Zuzahlungs-Ratgeber: der eigene Topf für gesetzliche Zuzahlungen und
      // verordnete Hilfsmittel (AmbulantConversionFlow.jsx, pots.copay).
      zuzahlung: {
        mitte: {
          frage: 'Zuzahlungen für Medikamente oder Physiotherapie?',
          text: 'Der Baustein ambulant hat einen eigenen Topf für gesetzliche Zuzahlungen und verordnete Hilfsmittel.',
        },
        ende: {
          text: 'Ein Tarif für Heilpraktiker, Osteopathie, Brille, Vorsorge und Zuzahlungen, und jeder Topf steht dir ab Beginn in voller Höhe zur Verfügung. Gesundheitsfragen ja, keine Ablehnung.',
        },
      },
      kasse: {
        mitte: {
          frage: 'Heilpraktiker oder Brille aus eigener Tasche?',
          text: 'Der Baustein ambulant erstattet je nach Tarif 50 bis 100 Prozent. Den Beitrag kann dein Kassenbonus mittragen.',
        },
      },
      // Praxen lesen erst, was der Baustein ihren Patienten bringt: Anfang
      // der Seite statt Tarifwahl.
      praxis: {
        anker: null,
        mitte: {
          frage: 'Deine Patienten zahlen die Behandlung selbst?',
          text: 'Der Baustein ambulant erstattet ihnen Heilpraktiker und Osteopathie je nach Tarif zu 50 bis 100 Prozent.',
        },
        ende: {
          titel: 'Welcher Baustein hilft deinen Patienten?',
          text: 'Ein Tarif für Heilpraktiker, Osteopathie, Brille und Vorsorge, und jeder Topf steht ab Beginn in voller Höhe zur Verfügung. Gesundheitsfragen ja, keine Ablehnung.',
        },
      },
      // Schon schwanger (schwanger-zusatzversicherung): direkt zur
      // SDK-Tarifwahl, Knopf wie der Schlussknopf des Ratgebers.
      schwangerschaft: {
        icon: 'pregnancy',
        anker: 'tarifwahl',
        mitte: {
          frage: 'Vorsorge wie den Feinultraschall selbst zahlen?',
          text: 'Der Baustein ambulant erstattet sie je nach Tarif zu 50 bis 100 Prozent, ab Versicherungsbeginn und ohne Wartezeit.',
          label: 'SDK-Tarife ansehen',
        },
      },
    },
  },
  zahn: {
    to: '/zahn',
    icon: 'dental',
    alleBausteine: true,
    kopf: { label: 'Zahn-Check starten', anker: 'zahn-check' },
    mitte: {
      frage: 'Hoher Eigenanteil beim Zahnarzt?',
      text: 'Der Baustein Zahn kann Eigenanteile für Zahnersatz, Behandlung und Prophylaxe planbarer machen.',
      label: 'Baustein ansehen',
    },
    ende: {
      titel: 'Welcher Baustein passt zu dir?',
      text: 'Der Zahn-Check zeigt dir in rund einer Minute deinen Tarifweg, damit du beim Zahnarzt nach Qualität entscheidest und nicht nur nach dem Preis.',
      label: 'Zum Baustein Zahn',
    },
  },
  stationaer: {
    to: '/stationaer',
    icon: 'hospital',
    alleBausteine: true,
    kopf: { label: 'Klinikschutz auswählen', anker: 'tarife' },
    mitte: {
      frage: 'Lieber Chefarzt und Zweibettzimmer?',
      text: 'Im Baustein stationär ist beides je nach Tarif versichert, dazu eine erweiterte Krankenhauswahl.',
      label: 'Baustein ansehen',
    },
    ende: {
      titel: 'Welcher Baustein passt zu dir?',
      text: 'Wichtige Entscheidungen triffst du besser vor der Aufnahme. Je nach Tarif sind Chefarzt, Ein- oder Zweibettzimmer und eine erweiterte Krankenhauswahl versichert.',
      label: 'Zum Baustein stationär',
    },
    varianten: {
      // Familienversicherung: Kinder-Klinikschutz statt Chefarzt für dich.
      // Wortlaut wie auf /schwangerschaft (BenefitFunnelPage.jsx) und
      // /stationaer#familie (SP1 Ein- oder Zweibettzimmer, SP2 Zweibettzimmer).
      // Abschluss ist die Rechner-Karte „Klinikschutz für die Familie“.
      familie: {
        icon: 'family',
        mitte: {
          frage: 'Dein Kind muss ins Krankenhaus?',
          text: 'Im Baustein stationär bekommt es je nach Tarif Chefarzt und ein Ein- oder Zweibettzimmer.',
        },
      },
    },
  },
  schwangerschaft: {
    to: '/schwangerschaft',
    icon: 'pregnancy',
    alleBausteine: true,
    kopf: { label: 'Zusatzschutz ansehen', anker: 'zusatzschutz' },
    mitte: {
      frage: 'Schon schwanger?',
      text: 'Der Vorsorgetopf zahlt Selbstzahlerleistungen wie den Feinultraschall ab Versicherungsbeginn, ohne Wartezeit.',
      label: 'Was jetzt noch geht',
    },
    ende: {
      titel: 'Welcher Baustein passt zu dir?',
      text: 'Auf der Seite Schwangerschaft siehst du, was jetzt noch geht, von Vorsorge-Extras ohne Wartezeit bis zum Klinikschutz für dein Kind ab Geburt.',
      label: 'Baustein Schwangerschaft ansehen',
    },
    varianten: {
      hebamme: {
        mitte: {
          frage: 'Werdende Eltern fragen dich nach Zuschüssen?',
          text: 'Der Vorsorgetopf zahlt Selbstzahlerleistungen wie den Feinultraschall ab Versicherungsbeginn, ohne Wartezeit.',
        },
        ende: {
          titel: 'Was werdenden Eltern jetzt noch hilft',
          text: 'Die Seite Schwangerschaft zeigt Vorsorge-Extras ohne Wartezeit und den Klinikschutz fürs Kind, verständlich zum Weitergeben.',
        },
      },
    },
  },
  tier: {
    to: '/tierkrankenversicherung',
    icon: 'pet',
    alleBausteine: true,
    kopf: { label: 'Tierversicherung ansehen' },
    mitte: {
      frage: 'Dein Tier muss zum Tierarzt?',
      text: 'Eine Tierkranken- oder OP-Versicherung zahlt je nach Tarif bei Krankheit oder Unfall.',
      label: 'Baustein ansehen',
    },
    ende: {
      titel: 'Welcher Baustein passt zu deinem Tier?',
      text: 'So werden hohe Behandlungskosten nicht zur Belastung, ob mit umfassendem Krankenschutz oder gezieltem OP-Schutz.',
      label: 'Zum Baustein Tier',
    },
  },
  leistungen: {
    to: LEISTUNGEN_PFAD,
    icon: 'protection',
    alleBausteine: false,
    kopf: { label: 'Bausteine ansehen' },
    mitte: {
      frage: 'Welche Kosten willst du selbst tragen?',
      text: 'Die Bausteine ambulant, Zahn, stationär und Tier schließen je eine andere Lücke.',
      label: 'Bausteine ansehen',
    },
    ende: {
      titel: 'Welcher Baustein passt zu dir?',
      text: 'Nicht jede Lücke ist deine Lücke. In der Übersicht siehst du, wofür jeder Baustein zahlt, und nimmst nur, was du brauchst.',
      label: 'Alle Bausteine ansehen',
    },
  },
  // Nur für Firmenkunden-Artikel im Blog. /leistungen ist für Privatkunden,
  // deshalb ohne den Textlink auf die Übersicht. Texte ohne Anrede, weil
  // /unternehmen Sie sagt und alle anderen Hinweise Du.
  unternehmen: {
    to: '/unternehmen',
    icon: 'protection',
    alleBausteine: false,
    kopf: { label: 'Für Firmen ansehen' },
    mitte: {
      frage: 'Gesundheit als Vorteil fürs Team?',
      text: 'Die Seite für Unternehmen zeigt, wie betriebliche Krankenversicherung und Kassenbonus zusammenspielen.',
      label: 'Für Firmen ansehen',
    },
    ende: {
      titel: 'Gesundheitsbausteine fürs Team',
      text: 'Welche Gesundheitsbausteine Firmen ihren Beschäftigten anbieten können, steht übersichtlich auf der Seite für Unternehmen.',
      label: 'Bausteine fürs Team ansehen',
    },
  },
  // Altersvorsorge hat einen eigenen Weg: Artikelcheck nach Abschnitt 2 und
  // Schlussknopf auf /altersvorsorgedepot (check-altersvorsorge-ratgeber.mjs).
  // /leistungen kennt nur Kranken- und Tierbausteine, deshalb kein weiterer
  // Hinweis und kein Textlink auf die Übersicht.
  altersvorsorge: {
    to: '/altersvorsorgedepot',
    icon: 'pension-growth',
    alleBausteine: false,
    eigenerWeg: true,
    kopf: { label: 'Altersvorsorge ansehen' },
  },
});

// Kurzname je Ziel für data-leistungsziel und den Vertragstest.
export const LEISTUNGSZIEL_IDS = Object.freeze(Object.keys(LEISTUNGSZIELE));

/* -------------------------------------------------------------------------
 * Zuordnung Ratgeber
 * ---------------------------------------------------------------------- */

// Standard je Themengruppe (gliederung.js). Ein neuer Ratgeber in einer
// Gruppe bekommt dieses Ziel automatisch.
export const RATGEBER_ZIEL_JE_GRUPPE = Object.freeze({
  zaehne: { ziel: 'zahn' },
  ambulant: { ziel: 'ambulant' },
  brille: { ziel: 'ambulant', variante: 'brille' },
  vorsorge: { ziel: 'ambulant', variante: 'vorsorge' },
  krankenhaus: { ziel: 'stationaer' },
  familie: { ziel: 'stationaer' },
  'kasse-bonus': { ziel: 'ambulant', variante: 'kasse' },
  altersvorsorge: { ziel: 'altersvorsorge' },
});

const KASSENWECHSEL_UND_BEITRAG = [
  // Die Ersparnis hängt an keinem Baustein, die Übersicht zeigt die Auswahl.
  'zusatzbeitrag-krankenkasse-2026',
  'krankenkasse-wechseln',
  'zusatzbeitrag-rentner',
  'guenstigste-krankenkasse',
  'mindestbeitrag-krankenkasse',
  'krankenkasse-studenten',
  'krankenkasse-wechseln-nachteile',
  'wechselpraemie-krankenkasse',
  'beitragserhoehung-krankenkasse',
  'krankenversicherung-beitrag-2026',
  'krankenkasse-wechseln-rentner',
  // Vergleicht alle Bausteine.
  'krankenzusatzversicherung-vergleichen',
  // Advertorial (noindex): Franks Ansage 27.10.2026 gilt für alle Ratgeber.
  // Neutral auf die Übersicht, damit der KassenBoost-Weg vorne bleibt.
  'krankenkassen-bonus-zusatzversicherung',
];

const SCHWANGERSCHAFT = [
  // Schwangerschaftsseite mit Bonus-Check, Vorsorge-Extras und Klinikschutz
  // fürs Kind. baby-geplant-zusatzversicherung bleibt bei /stationaer:
  // noch nicht schwanger, und Kinderwunsch ist kein Tarifargument.
  // schwanger-zusatzversicherung führt seit 27.10.2026 zur SDK auf
  // /ambulant (siehe RATGEBER_ZIEL_JE_SLUG).
  // Die neun Artikel der Gruppe familie schalten die Rechner-Karte
  // „Klinikschutz für die Familie“ ab (rechner: false): ein Abschluss, eine
  // Karte. Den Klinikschutz fürs Kind zeigt /schwangerschaft selbst
  // (#kind, #nachversicherung), der Abschluss-Satz nennt ihn.
  'schwangerschaft-worauf-achten',
  'schwangerschaft-was-steht-mir-zu',
  'hebamme-kosten-krankenkasse',
  'babybonus-krankenkasse',
  'hebamme-rufbereitschaft',
  'geburtsvorbereitungskurs',
  'aok-babybonus',
  'geburtsvorbereitungskurs-partner',
  'schwangerschaft-krankenkasse-melden',
  'tk-schwangerschaft',
];

const ZUZAHLUNG = [
  // Gesetzliche Zuzahlungen: Hinweis auf den eigenen Zuzahlungs-Topf statt
  // Heilpraktiker oder Brille. reha-zuzahlung bleibt bei /stationaer.
  'zuzahlung-medikamente',
  'zuzahlungsbefreiung',
  'zuzahlungsbefreiung-chronisch-krank',
  'zuzahlungsbefreiung-rentner',
  'zuzahlungsbefreiung-schwerbehinderung',
  'aok-zuzahlungsbefreiung',
  'barmer-zuzahlungsbefreiung',
  'dak-zuzahlungsbefreiung',
  'ikk-zuzahlungsbefreiung',
  'tk-zuzahlungsbefreiung',
  'physiotherapie-zuzahlung',
  // Physiotherapie kommt auf Verordnung, der Leser denkt an die Zuzahlung,
  // nicht an Heilpraktiker oder Osteopathie (Ratgeber-Analyse 17.12.2026).
  'physiotherapie-kosten',
];

// Abweichungen je Slug vom Standard der Gruppe.
export const RATGEBER_ZIEL_JE_SLUG = Object.freeze({
  ...Object.fromEntries(KASSENWECHSEL_UND_BEITRAG.map((slug) => [slug, { ziel: 'leistungen' }])),
  ...Object.fromEntries(SCHWANGERSCHAFT.map((slug) => [slug, { ziel: 'schwangerschaft' }])),
  ...Object.fromEntries(ZUZAHLUNG.map((slug) => [slug, { ziel: 'ambulant', variante: 'zuzahlung' }])),
  // Familie (Frank, 27.10.2026): eine Abschluss-Karte auf den Klinikschutz
  // für Kinder (/stationaer#familie, Rechner-Karte der Gruppe) mit Textlink
  // auf alle Bausteine, statt Übersichts-Block plus Rechner-Karte.
  'familienversicherung-krankenkasse': { ziel: 'stationaer', variante: 'familie' },
  // SDK-Weg (Frank, 27.10.2026): Ende über den Schlussknopf „SDK-Tarife
  // ansehen“ auf /ambulant#tarifwahl plus „Alle Bausteine ansehen“.
  'schwanger-zusatzversicherung': { ziel: 'ambulant', variante: 'schwangerschaft' },
});

const RUECKFALL = Object.freeze({ ziel: 'leistungen' });

export const resolveRatgeberLeistungsziel = (slug, groupId = null) => {
  const eintrag = (slug && Object.prototype.hasOwnProperty.call(RATGEBER_ZIEL_JE_SLUG, slug) && RATGEBER_ZIEL_JE_SLUG[slug])
    || (groupId && Object.prototype.hasOwnProperty.call(RATGEBER_ZIEL_JE_GRUPPE, groupId) && RATGEBER_ZIEL_JE_GRUPPE[groupId])
    || RUECKFALL;
  return { ziel: eintrag.ziel, variante: eintrag.variante || null };
};

/* -------------------------------------------------------------------------
 * Zuordnung Blog
 * ---------------------------------------------------------------------- */

export const BLOG_ZIEL_JE_SLUG = Object.freeze({
  'gesundheitsbudget-3000-euro': { ziel: 'ambulant', variante: 'kasse' },
  'naturheilkunde-krankenkasse-2026': { ziel: 'ambulant' },
  'kassenbonus-was-ist-drin': { ziel: 'ambulant', variante: 'kasse' },
  'ikk-classic-bonus-schritt-fuer-schritt': { ziel: 'ambulant', variante: 'kasse' },
  // Kassenwechsel mitten in der Therapie: Die Frage hängt an keinem Baustein,
  // die Übersicht zeigt die Auswahl (wie die Kassenwechsel-Ratgeber).
  'krankenkasse-wechseln-laufende-behandlung': { ziel: 'leistungen' },
  'krankenhauszusatzversicherung-sportverein-best-ager': { ziel: 'stationaer' },
  'zahnersatz-beitrag-vom-bonus': { ziel: 'zahn' },
  'kassenbonus-schwangerschaft-vorsorge': { ziel: 'schwangerschaft' },
  // Fachartikel für Praxen: Der Baustein, der den Patienten hilft.
  'heilpraktiker-patienten-finanzierung-gesundheitsbudget': { ziel: 'ambulant', variante: 'praxis' },
  'digitale-erstattung-heilpraktiker-rechnungen-zusatzversicherung': { ziel: 'ambulant', variante: 'praxis' },
  'healio-konzept-fuer-heilpraktiker': { ziel: 'ambulant', variante: 'praxis' },
  'healio-konzept-fuer-tcm-praxen': { ziel: 'ambulant', variante: 'praxis' },
  'healio-konzept-fuer-osteopathen': { ziel: 'ambulant', variante: 'praxis' },
  'healio-konzept-fuer-hebammen': { ziel: 'schwangerschaft', variante: 'hebamme' },
  'hebammen-gesundheitsbudget-erklaeren': { ziel: 'schwangerschaft', variante: 'hebamme' },
  // Firmenkunden bleiben bei /unternehmen.
  'bkv-und-kassenbonus-fuer-arbeitgeber': { ziel: 'unternehmen' },
});

// Künftige Blogartikel ohne eigenen Eintrag: nach Zielgruppe, sonst Übersicht.
export const BLOG_ZIEL_JE_ZIELGRUPPE = Object.freeze({
  heilpraktiker: { ziel: 'ambulant', variante: 'praxis' },
  osteopathen: { ziel: 'ambulant', variante: 'praxis' },
  tcm: { ziel: 'ambulant', variante: 'praxis' },
  physiotherapeut: { ziel: 'ambulant', variante: 'praxis' },
  physiotherapie: { ziel: 'ambulant', variante: 'praxis' },
  hebammen: { ziel: 'schwangerschaft', variante: 'hebamme' },
  arbeitgeber: { ziel: 'unternehmen' },
});

export const resolveBlogLeistungsziel = (slug, targetGroup = '') => {
  const eintrag = (slug && Object.prototype.hasOwnProperty.call(BLOG_ZIEL_JE_SLUG, slug) && BLOG_ZIEL_JE_SLUG[slug])
    || (targetGroup && Object.prototype.hasOwnProperty.call(BLOG_ZIEL_JE_ZIELGRUPPE, targetGroup) && BLOG_ZIEL_JE_ZIELGRUPPE[targetGroup])
    || RUECKFALL;
  return { ziel: eintrag.ziel, variante: eintrag.variante || null };
};

/* -------------------------------------------------------------------------
 * Texte eines Ziels (mit Variante) auflösen
 * ---------------------------------------------------------------------- */

export const getLeistungsziel = (zielId, variante = null) => {
  const basis = LEISTUNGSZIELE[zielId] || LEISTUNGSZIELE.leistungen;
  const abweichung = (variante && basis.varianten?.[variante]) || {};
  const anker = Object.prototype.hasOwnProperty.call(abweichung, 'anker') ? abweichung.anker : basis.anker;
  return {
    id: LEISTUNGSZIELE[zielId] ? zielId : 'leistungen',
    variante: abweichung === basis.varianten?.[variante] ? variante : null,
    to: basis.to,
    // Klickziel von Hinweis und Abschluss, mit Anker der Variante.
    link: anker ? `${basis.to}#${anker}` : basis.to,
    icon: abweichung.icon || basis.icon,
    alleBausteine: basis.alleBausteine,
    eigenerWeg: Boolean(basis.eigenerWeg),
    kopf: basis.kopf
      ? { label: basis.kopf.label, link: basis.kopf.anker ? `${basis.to}#${basis.kopf.anker}` : (anker ? `${basis.to}#${anker}` : basis.to) }
      : null,
    mitte: basis.mitte ? { ...basis.mitte, ...(abweichung.mitte || {}) } : null,
    ende: basis.ende ? { ...basis.ende, ...(abweichung.ende || {}) } : null,
  };
};

/* -------------------------------------------------------------------------
 * Planung im Ratgeber
 * ---------------------------------------------------------------------- */

export const basisPfad = (to = '') => String(to).split('#')[0].split('?')[0];

// Weg-Karten der Artikel (Kurzantwort, Weg-Karte, Karten, früher Knopf), die
// auf den Anfang von /ambulant zeigen, springen direkt in die Tarifwahl wie
// der Hinweis im Text. Ein vorhandener Anker oder eine andere Seite bleibt.
// Die Anfrage (?…) bleibt vor dem Anker stehen.
export const AMBULANT_TARIFWAHL_ANKER = LEISTUNGSZIELE.ambulant.anker;
export const zielZurTarifwahl = (to) => {
  if (typeof to !== 'string' || to.includes('#')) return to;
  return basisPfad(to) === LEISTUNGSZIELE.ambulant.to ? `${to}#${AMBULANT_TARIFWAHL_ANKER}` : to;
};

// Früher Weg (17.12.2026): Ratgeber ohne Weg im ersten Bildschirm (ältere
// Vorlage ohne Kurzantwort-Weg und ohne frühen Knopf, etwa die Bonus-Ratgeber
// der Kassen) bekommen den Hinweis direkt unter dem Einstieg. Er ersetzt den
// Hinweis beim ersten Drittel; lange Texte behalten den bei zwei Dritteln.
export const brauchtFruehenHinweis = (article, ziel) => Boolean(
  article
  && article.kind !== 'advertorial'
  && !ziel?.eigenerWeg
  && ziel?.mitte
  && !article.quickAnswer?.path?.to
  && !article.earlyCta,
);

const woerter = (parts) => parts
  .filter((part) => typeof part === 'string')
  .join(' ')
  .split(/\s+/)
  .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

// Der Kurzcheck-Einstieg (Blocktyp kurzcheck) und der Geheimtipp (bonustipp)
// sind Hinweise an den Leser, kein Fließtext: Sie verschieben weder Drittel
// noch Abstände der Hinweise.
const fliesstextBloecke = (blocks) => (blocks || []).filter((block) => block?.type !== 'kurzcheck' && block?.type !== 'bonustipp');

const abschnittWoerter = (section) => woerter(collectBlockText(fliesstextBloecke(section.blocks), [section.heading]));

// Zeigt ein Block schon klickbar auf dieselbe Leistungsseite?
const zeigtAufZiel = (block, zielPfad) => {
  if (!block) return false;
  if (block.type === 'path') return basisPfad(block.to) === zielPfad;
  if (block.type === 'cards') return (block.items || []).some((card) => basisPfad(card.to) === zielPfad);
  // Der Tarifvergleich ambulant endet mit dem Weg zur Tarifwahl auf /ambulant.
  if (block.type === 'tarifvergleich') return zielPfad === '/ambulant';
  return false;
};

// Wortposition (Ende des Blocks im Fließtext) jedes gleichwertigen Hinweises
// auf dieselbe Seite. Zählt wie abschnittWoerter: Überschrift, dann Blöcke.
export const gleichwertigePositionen = (sections, zielPfad) => {
  const positionen = [];
  let lauf = 0;
  for (const section of sections) {
    lauf += woerter([section.heading]);
    for (const block of section.blocks || []) {
      lauf += woerter(collectBlockText(fliesstextBloecke([block]), []));
      if (zeigtAufZiel(block, zielPfad)) positionen.push(lauf);
    }
  }
  return positionen;
};

// Große, klickbare Bausteine, neben die kein weiterer Hinweis rückt.
const istKlickblock = (block) => Boolean(block) && (
  block.type === 'path'
  || block.type === 'calculator'
  || block.type === 'tarifvergleich'
  || block.type === 'kurzcheck'
  || block.type === 'bonustipp'
  || (block.type === 'cards' && (block.items || []).some((card) => card.to))
);

/**
 * Wo stehen Zwischendurch-Hinweis und Abschluss eines Ratgebers?
 *
 * mitteNach: Indizes der Abschnitte, nach denen ein Hinweis steht. Der erste
 *   sitzt an der Abschnittsgrenze, die einem Drittel des Fließtexts am
 *   nächsten liegt, ab ZWEITER_HINWEIS_AB_WOERTERN ein zweiter bei zwei
 *   Dritteln. Nie direkt vor oder nach einem großen Klickbaustein, nie im
 *   selben oder angrenzenden Abschnitt eines gleichwertigen Hinweises auf
 *   dieselbe Seite und nie näher als MIN_ABSTAND an ihm, nie nach dem letzten
 *   Abschnitt, beim Advertorial nie an der Stelle seines KassenBoost-Knopfs.
 *   Steht ein gleichwertiger Hinweis schon im MITTE_BEREICH, entfällt der
 *   erste neue Hinweis (nichts doppelt); ein zweiter folgt nur bei langen
 *   Artikeln mit Abstand dahinter.
 * mitteVorhanden: Der Artikel hat schon einen gleichwertigen Hinweis im
 *   Textverlauf (Weg-Karte, Karten, Tarifvergleich, Altersvorsorge-Check).
 * ende: 'block'       eigener Abschluss-Block,
 *       'rechner'     die Rechner-Karte zeigt schon auf dieselbe Seite,
 *       'internalCta' der Schlussknopf zeigt schon auf dieselbe Seite,
 *       'eigen'       eigener Weg (Altersvorsorge).
 * alleBausteine: Textlink „Alle Bausteine ansehen“ zeigen (an Block,
 *   Rechner-Karte oder Schlussknopf).
 */
export const planRatgeberLeistungsweg = (article, groupId = null) => {
  const { ziel: zielId, variante } = resolveRatgeberLeistungsziel(article?.slug, groupId);
  const ziel = getLeistungsziel(zielId, variante);
  const sections = article?.sections || [];

  if (ziel.eigenerWeg) {
    return { ziel, frueh: false, mitteNach: [], mitteVorhanden: true, ende: 'eigen', alleBausteine: false };
  }
  const frueh = brauchtFruehenHinweis(article, ziel);

  const zielPfad = ziel.to;
  const enthaeltZiel = sections.map((section) => (section.blocks || []).some((block) => zeigtAufZiel(block, zielPfad)));
  const mitteVorhanden = enthaeltZiel.some(Boolean);

  const counts = sections.map(abschnittWoerter);
  const gesamt = counts.reduce((sum, count) => sum + count, 0);
  const zielPositionen = gleichwertigePositionen(sections, zielPfad);
  const mindestAbstand = Math.max(MIN_ABSTAND_WOERTER, MIN_ABSTAND_ANTEIL * gesamt);
  const weitGenug = (position) => zielPositionen.every((vorhanden) => Math.abs(vorhanden - position) >= mindestAbstand);
  // Gleichwertige Hinweise mitten im Text zählen als Zwischendurch-Hinweis.
  const vorhandenMitte = gesamt > 0
    ? zielPositionen.map((position) => position / gesamt).filter((anteil) => anteil >= MITTE_BEREICH[0] && anteil <= MITTE_BEREICH[1])
    : [];

  let kumuliert = 0;
  const grenzen = [];
  for (let index = 0; index < sections.length - 1; index += 1) {
    kumuliert += counts[index];
    const davor = sections[index].blocks?.at(-1);
    const danach = sections[index + 1].blocks?.[0];
    const frei = !istKlickblock(davor)
      && !istKlickblock(danach)
      && !enthaeltZiel[index]
      && !enthaeltZiel[index + 1]
      && weitGenug(kumuliert)
      && !(article.kind === 'advertorial' && sections[index].id === article.ctaAfterSectionId);
    if (frei) grenzen.push({ index, anteil: gesamt > 0 ? kumuliert / gesamt : 0 });
  }

  const naechste = (zielAnteil, kandidaten) => kandidaten.reduce(
    (beste, grenze) => (!beste || Math.abs(grenze.anteil - zielAnteil) < Math.abs(beste.anteil - zielAnteil) ? grenze : beste),
    null,
  );

  // Plätze: ein Drittel, bei langen Artikeln auch zwei Drittel. Jeder
  // gleichwertige Hinweis in der Mitte belegt den Platz, dem er am nächsten ist.
  // Der frühe Hinweis belegt den Platz beim ersten Drittel.
  const plaetze = (gesamt >= ZWEITER_HINWEIS_AB_WOERTERN ? [1 / 3, 2 / 3] : [1 / 3]).slice(frueh ? 1 : 0);
  for (const anteil of vorhandenMitte) {
    if (plaetze.length === 0) break;
    plaetze.sort((a, b) => Math.abs(a - anteil) - Math.abs(b - anteil));
    plaetze.shift();
  }
  plaetze.sort((a, b) => a - b);

  const mitteNach = [];
  const gewaehlt = [];
  for (const platz of plaetze) {
    // Steht davor schon ein Hinweis, kommt ein weiterer nur dazu, wenn danach
    // kein gleichwertiger mehr folgt.
    const davorSchonEiner = (anteil) => mitteNach.length > 0 || vorhandenMitte.some((vorhanden) => vorhanden < anteil);
    const kandidat = naechste(platz, grenzen.filter((grenze) => grenze.anteil <= (platz < 0.5 ? 0.6 : 0.85)
      && mitteNach.every((index) => grenze.index >= index + 2)
      && gewaehlt.every((position) => Math.abs(grenze.anteil * gesamt - position) >= mindestAbstand)
      && !(davorSchonEiner(grenze.anteil) && zielPositionen.some((position) => position > grenze.anteil * gesamt))));
    if (kandidat) {
      mitteNach.push(kandidat.index);
      gewaehlt.push(kandidat.anteil * gesamt);
    }
  }

  const rechner = resolveRatgeberRechner(article, groupId);
  let ende = 'block';
  if (rechner?.to && basisPfad(rechner.to) === zielPfad) ende = 'rechner';
  else if (article?.internalCta && article.topic !== 'altersvorsorge' && basisPfad(article.internalCta.to) === zielPfad) ende = 'internalCta';

  return { ziel, frueh, mitteNach, mitteVorhanden: mitteVorhanden || frueh, ende, alleBausteine: ziel.alleBausteine };
};

/* -------------------------------------------------------------------------
 * Planung im Blog: Artikeltext an einer H2-Grenze teilen
 * ---------------------------------------------------------------------- */

const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const HUELLEN = new Set(['article', 'div', 'section', 'main']);

const textLaenge = (html) => html
  .replace(/<[^>]*>/g, ' ')
  .replace(/&[a-z#0-9]+;/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim().length;

const textWoerter = (html) => html
  .replace(/<[^>]*>/g, ' ')
  .split(/\s+/)
  .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

// H2-Grenzen auf oberster Ebene (oder direkt in einer einzigen Hülle wie
// <article>), mit den dort offenen Elementen.
const findeH2Grenzen = (html) => {
  const tags = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g;
  const offen = [];
  const grenzen = [];
  let treffer;
  while ((treffer = tags.exec(html))) {
    const tag = treffer[0];
    if (tag.startsWith('<!--')) continue;
    const name = treffer[1].toLowerCase();
    if (tag[1] === '/') {
      const index = offen.map((entry) => entry.name).lastIndexOf(name);
      if (index >= 0) offen.length = index;
      continue;
    }
    if (name === 'h2' && (offen.length === 0 || (offen.length === 1 && HUELLEN.has(offen[0].name)))) {
      grenzen.push({ position: treffer.index, offen: offen.map((entry) => ({ ...entry })) });
    }
    if (!VOID_ELEMENTS.has(name) && !tag.endsWith('/>')) offen.push({ name, roh: tag });
  }
  return grenzen;
};

const istFaqUeberschrift = (html, position) => /^<h2\b[^>]*>\s*(?:<[^>]+>\s*)*Häufige Fragen/i.test(html.slice(position, position + 200));

/**
 * Teilt den (schon bereinigten) Artikeltext für den Zwischendurch-Hinweis.
 * Liefert die Teile; zwischen je zwei Teilen steht ein Hinweis. Ohne
 * passende H2-Grenze bleibt der Text ein Teil (kein Hinweis im Text).
 */
export const teileBlogHtml = (html = '') => {
  if (typeof html !== 'string' || !html.trim()) return [html || ''];
  const alle = findeH2Grenzen(html);
  const faqIndex = alle.findIndex((grenze) => istFaqUeberschrift(html, grenze.position));
  const vorFaq = faqIndex === -1 ? alle : alle.slice(0, faqIndex);
  const gesamt = textLaenge(html);
  if (!gesamt) return [html];

  const kandidaten = vorFaq
    .map((grenze) => ({ ...grenze, anteil: textLaenge(html.slice(0, grenze.position)) / gesamt }))
    .filter((grenze) => grenze.anteil >= 0.12 && grenze.anteil <= 0.75);
  const naechste = (zielAnteil, liste) => liste.reduce(
    (beste, grenze) => (!beste || Math.abs(grenze.anteil - zielAnteil) < Math.abs(beste.anteil - zielAnteil) ? grenze : beste),
    null,
  );

  const gewaehlt = [];
  const erste = naechste(1 / 3, kandidaten.filter((grenze) => grenze.anteil <= 0.6));
  if (erste) {
    gewaehlt.push(erste);
    if (textWoerter(html) >= ZWEITER_HINWEIS_AB_WOERTERN) {
      const zweite = naechste(2 / 3, kandidaten.filter((grenze) => grenze.anteil >= erste.anteil + 0.2));
      if (zweite) gewaehlt.push(zweite);
    }
  }
  if (gewaehlt.length === 0) return [html];

  const teile = [];
  let start = 0;
  let wiederOeffnen = '';
  for (const grenze of gewaehlt) {
    const schliessen = [...grenze.offen].reverse().map((entry) => `</${entry.name}>`).join('');
    teile.push(`${wiederOeffnen}${html.slice(start, grenze.position)}${schliessen}`);
    // Die Hülle wird ohne id wieder geöffnet, damit keine id doppelt steht.
    wiederOeffnen = grenze.offen.map((entry) => entry.roh.replace(/\s+id=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '')).join('');
    start = grenze.position;
  }
  teile.push(`${wiederOeffnen}${html.slice(start)}`);
  return teile;
};

// Ende des ersten Absatzes auf oberster Ebene (oder direkt in einer einzigen
// Hülle wie <article>), wenn er im ersten Viertel des Texts liegt.
const findeErstenAbsatz = (html) => {
  const tags = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g;
  const offen = [];
  let treffer;
  while ((treffer = tags.exec(html))) {
    const tag = treffer[0];
    if (tag.startsWith('<!--')) continue;
    const name = treffer[1].toLowerCase();
    if (tag[1] === '/') {
      const index = offen.map((entry) => entry.name).lastIndexOf(name);
      if (index >= 0) offen.length = index;
      if (name === 'p' && (offen.length === 0 || (offen.length === 1 && HUELLEN.has(offen[0].name)))) {
        return { position: treffer.index + tag.length, offen: offen.map((entry) => ({ ...entry })) };
      }
      continue;
    }
    if (!VOID_ELEMENTS.has(name) && !tag.endsWith('/>')) offen.push({ name, roh: tag });
  }
  return null;
};

/**
 * Blogtext mit frühem Hinweis (17.12.2026): Die erste Teilung steht nach dem
 * ersten Absatz, damit der Weg zum Angebot nach rund einem Handy-Bildschirm
 * kommt. Der Hinweis beim ersten Drittel entfällt dafür (nichts doppelt);
 * lange Texte behalten den Hinweis bei zwei Dritteln. Liefert die Teile und
 * je Lücke den Platz ('frueh' oder 'mitte').
 */
export const planeBlogText = (html = '') => {
  const ohneFrueh = () => {
    const teile = teileBlogHtml(html);
    return { teile, plaetze: teile.slice(1).map(() => 'mitte') };
  };
  if (typeof html !== 'string' || !html.trim()) return ohneFrueh();
  const absatz = findeErstenAbsatz(html);
  const gesamt = textLaenge(html);
  if (!absatz || !gesamt || textLaenge(html.slice(0, absatz.position)) / gesamt > 0.25) return ohneFrueh();

  const schliessen = [...absatz.offen].reverse().map((entry) => `</${entry.name}>`).join('');
  const wiederOeffnen = absatz.offen.map((entry) => entry.roh.replace(/\s+id=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '')).join('');
  const erster = `${html.slice(0, absatz.position)}${schliessen}`;
  const rest = `${wiederOeffnen}${html.slice(absatz.position)}`;
  const teile = [erster];
  const plaetze = ['frueh'];
  if (textWoerter(html) >= ZWEITER_HINWEIS_AB_WOERTERN) {
    // Zweiter Hinweis wie bisher bei zwei Dritteln, im Rest geteilt.
    const restTeile = teileBlogHtml(rest);
    teile.push(restTeile[0]);
    if (restTeile.length > 1) {
      teile.push(restTeile.slice(1).join(''));
      plaetze.push('mitte');
    }
  } else {
    teile.push(rest);
  }
  return { teile, plaetze };
};

/**
 * Abschluss im Blog: eigener Block oder nur der Textlink im vorhandenen
 * Ziel-Kasten, wenn der schon auf dieselbe Leistungsseite zeigt.
 */
export const planBlogLeistungsweg = ({ slug = '', targetGroup = '', ctaHref = '' } = {}) => {
  const { ziel: zielId, variante } = resolveBlogLeistungsziel(slug, targetGroup);
  const ziel = getLeistungsziel(zielId, variante);
  const ende = basisPfad(ctaHref) === ziel.to ? 'zielkasten' : 'block';
  return { ziel, ende, alleBausteine: ziel.alleBausteine };
};
