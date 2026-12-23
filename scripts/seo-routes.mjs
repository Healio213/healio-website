/**
 * SEO-Konfiguration für alle Routen
 * Wird vom Build-Script verwendet, um individuelle HTML-Dateien mit
 * korrekten Meta-Tags pro Seite zu generieren.
 */

import { readFileSync } from 'node:fs';
import { ratgeberArticles } from './lib/ratgeber-articles.mjs';
import { authorSchemaFor } from '../src/content/ratgeber/authors.js';
import { createArticleSchema, createFAQSchema } from '../src/lib/createSchemaMarkup.js';
import { faq as altersvorsorgeFaq } from '../src/content/altersvorsorgedepotContent.js';
import { altersvorsorgeHub } from '../src/content/altersvorsorgeHubContent.js';
import { zielgruppenSeiten } from '../src/content/altersvorsorgeZielgruppen/index.js';
import { zielgruppenSeoRoute } from '../src/content/altersvorsorgeZielgruppen/seo.js';
import { schwangerschaftAnlassSeiten } from '../src/content/schwangerschaftAnlaesse/index.js';
import { schwangerschaftAnlassSeoRoute } from '../src/content/schwangerschaftAnlaesse/seo.js';
import { ambulantAnlassSeiten } from '../src/content/ambulantAnlaesse/index.js';
import { ambulantAnlassSeoRoute } from '../src/content/ambulantAnlaesse/seo.js';
import { zahnAnlassSeiten } from '../src/content/zahnAnlaesse/index.js';
import { zahnAnlassSeoRoute } from '../src/content/zahnAnlaesse/seo.js';
import { applyBlogEditorialFixes } from '../src/lib/blogEditorialFixes.js';
import { AMBULANT_FAQS } from '../src/components/sections/ambulant/ambulantFaqs.js';
import { ZAHN_DIREKT_FAQ } from '../src/components/sections/dental/dentalContent.js';
import { antragTelefonAktiv, antragsmaskeAktiv, antragswahlAktiv } from '../src/config/contactChannels.js';

// 22.11.2026 (Zahn an): Die sichtbare FAQ auf /zahn beschreibt bei eingeschalteter gemeinsamer Maske den Weg direkt in den
// Antrag (ZahnPage.jsx, ZAHN_DIREKT_FAQ); das FAQ-Schema folgt demselben Schalter.
const ZAHN_DIREKT = antragsmaskeAktiv('zahn') && antragswahlAktiv('zahn') && !antragTelefonAktiv('zahn');

/**
 * FAQ-Schema aus genau den Fragen, die die Seite sichtbar zeigt.
 *
 * Google erwartet, dass FAQ-Auszeichnung und sichtbarer Text übereinstimmen,
 * ohne dass daraus eine Übernahme in KI-Antworten folgt. Abgeschriebene Fassungen sind
 * auseinandergelaufen (Gegenprüfung der Marktanalyse 05.10.2026: /stationaer
 * „Gesundheitsprüfung: Ja“ ohne SPU, /ambulant „Gibt es einen Haken? Nein.“
 * und „15 bis 50 Euro“). Deshalb lesen /ambulant, /stationaer und /partner ihre
 * Fragen aus derselben Quelle wie die Seite.
 */
const readLocale = (lang, namespace) => JSON.parse(
  readFileSync(new URL(`../src/i18n/locales/${lang}/${namespace}.json`, import.meta.url), 'utf8'),
);
const visibleFaqSchema = (items, questionKey, answerKey) => createFAQSchema(
  items.map((item) => ({ question: item[questionKey], answer: item[answerKey] })),
);
const ambulantFaqSchema = () => {
  const { '@context': _context, ...faqPage } = visibleFaqSchema(AMBULANT_FAQS.de, 'q', 'a');
  return faqPage;
};
const stationaerFaqSchema = () => visibleFaqSchema(readLocale('de', 'stationaer').refresh.faq.items, 'q', 'a');
const partnerFaqSchema = () => visibleFaqSchema(readLocale('de', 'partner').faq.items, 'question', 'answer');

/**
 * Article- und FAQPage-Auszeichnung eines organischen Ratgeberartikels.
 *
 * Die Angaben kommen aus der Inhaltsdatei unter src/content/ratgeber/ und
 * werden hier nicht noch einmal abgeschrieben. Der Artikel liefert damit
 * schon im statisch ausgelieferten HTML seine Auszeichnung, unabhängig
 * davon, ob eine Suchmaschine JavaScript ausführt. Nur Build-Skripte lesen
 * diese Datei, der Browser-Bundle nicht.
 */
const ratgeberSchema = (article) => {
  const url = `https://healio.de/ratgeber/${article.slug}`;
  const graph = [
    createArticleSchema({
      headline: article.headline,
      description: article.metaDescription,
      url,
      datePublished: article.publishedAt || null,
      dateModified: article.updatedAt || article.publishedAt || null,
      // Autor als Person, wenn der Artikel einen trägt (Zahn-Vorlage 06.10.2026).
      author: authorSchemaFor(article.author),
    }),
  ];

  // IKK-Werte stehen seit 18.12.2026 direkt in den Artikeln (Fassung 2027).
  const faqs = article.faqs || [];
  if (faqs.length) graph.push(createFAQSchema(faqs));

  return graph;
};

/**
 * Eine Route je veröffentlichtem Ratgeberartikel, abgeleitet aus der
 * Inhaltsdatei (Reihenfolge und Auswahl: src/content/ratgeber/gliederung.js).
 * Titel und Beschreibung sind metaTitle und metaDescription der Datei, ein
 * neuer Artikel braucht hier deshalb keinen eigenen Eintrag.
 *
 * - kind 'ratgeber': organisch und indexiert, mit Article- und FAQ-Auszeichnung.
 * - kind 'advertorial': Werbung für bezahlte Besucher, bewusst nicht im Index
 *   und ohne Article-Auszeichnung. Die Übersicht /ratgeber und die
 *   organischen Ratgeberartikel bleiben indexiert.
 */
const ratgeberRoutes = () => ratgeberArticles.map((article) => {
  const path = `/ratgeber/${article.slug}`;
  const route = {
    path,
    title: article.metaTitle,
    description: article.metaDescription,
    canonical: `https://healio.de${path}`,
    lang: 'de',
  };
  if (article.kind === 'advertorial') return { ...route, robots: 'noindex, nofollow' };
  return { ...route, schemaMarkup: ratgeberSchema(article) };
});

export const seoRoutes = [
  // === DEUTSCH ===
  {
    path: '/altersvorsorgedepot',
    title: 'Altersvorsorgedepot 2027: Zulage berechnen | Healio',
    description: 'Bis zu 540 EUR Grundzulage im Jahr und bis zu 300 EUR je zugeordnetem Kind. Förderung ab 2027 verstehen und deinen möglichen Zuschuss berechnen.',
    canonical: 'https://healio.de/altersvorsorgedepot',
    lang: 'de',
    schemaMarkup: [{ '@context': 'https://schema.org', '@type': 'WebPage', '@id': 'https://healio.de/altersvorsorgedepot#webpage', name: 'Altersvorsorgedepot 2027: Zulage berechnen', description: 'Bis zu 540 EUR Grundzulage im Jahr, bis zu 300 EUR je zugeordnetem zulagenberechtigten Kind. Der Zulagen-Rechner für das neue Altersvorsorgedepot ab 2027.', url: 'https://healio.de/altersvorsorgedepot', inLanguage: 'de-DE', isPartOf: { '@id': 'https://healio.de/#website' }, about: { '@id': 'https://healio.de/#organization' } }, createFAQSchema(altersvorsorgeFaq)],
  },
  // Anfrageseiten je Zielgruppe und Anlass (Seitenplan 09.11.2026)
  ...zielgruppenSeiten.map(zielgruppenSeoRoute),
  // Schwangerschafts-Anlassseiten (Seitenplan 11.11.2026)
  ...schwangerschaftAnlassSeiten.map(schwangerschaftAnlassSeoRoute),
  // Ambulant-Anlassseiten (Seitenplan 13.11.2026)
  ...ambulantAnlassSeiten.map(ambulantAnlassSeoRoute),
  // Zahn-Anlassseiten (Seitenplan 10.11.2026)
  ...zahnAnlassSeiten.map(zahnAnlassSeoRoute),
  {
    path: '/altersvorsorgedepot/danke',
    title: 'Startinfos zum Altersvorsorgedepot | Healio',
    description: 'Informationen zu deiner Vormerkung für neue Details und den Start des Altersvorsorgedepots.',
    canonical: 'https://healio.de/altersvorsorgedepot/danke',
    robots: 'noindex, nofollow',
    lang: 'de',
  },
  {
    path: '/ratgeber/altersvorsorgedepot',
    title: altersvorsorgeHub.title,
    description: altersvorsorgeHub.description,
    canonical: 'https://healio.de/ratgeber/altersvorsorgedepot',
    lang: 'de',
    schemaMarkup: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Ratgeber zum Altersvorsorgedepot', url: 'https://healio.de/ratgeber/altersvorsorgedepot', hasPart: ratgeberArticles.filter(article => article.topic === 'altersvorsorge').map(article => ({ '@type': 'Article', headline: article.headline, url: `https://healio.de/ratgeber/${article.slug}` })) },
  },
  {
    path: '/',
    title: 'Versicherungen für Privatkunden & Unternehmen | Healio',
    description: 'Private Absicherung und betriebliche Vorsorge verständlich verbinden. Healio begleitet unabhängig, digital und persönlich – von Zusatzschutz bis bAV.',
    canonical: 'https://healio.de',
    keywords: 'Versicherungen Privatkunden, betriebliche Vorsorge, Krankenzusatzversicherung, bAV, bKV, Kassenbonus, Healio',
    lang: 'de',
    hreflang: { de: 'https://healio.de', en: 'https://healio.de/en' },
  },
  {
    path: '/unternehmen',
    title: 'Betriebliches Vorsorgemanagement | bAV, bKV & BGM | Healio',
    description: 'Healio bündelt bAV, bKV, BGM-Koordination und Mitarbeiterkommunikation zu einem betrieblichen Vorsorgesystem – transparent, wirtschaftlich und dauerhaft begleitet.',
    canonical: 'https://healio.de/unternehmen',
    keywords: 'betriebliches Vorsorgemanagement, bAV, bKV, betriebliche Krankenversicherung, BGM Koordination, Benefits Arbeitgeber',
    ogImage: 'https://healio.de/images/healio-hero-markenrelief-v1.webp',
    ogImageWidth: 1586,
    ogImageHeight: 992,
    lang: 'de',
    hreflang: { de: 'https://healio.de/unternehmen', en: 'https://healio.de/en/companies' },
  },
  {
    path: '/kassenboost',
    title: 'Kassenbonus nutzen: Von KassenBoost zu Healio',
    description: 'Du hast bei KassenBoost verglichen? Healio zeigt dir, wie du deinen Kassenbonus als Geld auszahlen lässt oder verdreifacht in Zusatzschutz übersetzt. Kostenlos, unabhängig, ohne Datenübergabe.',
    canonical: 'https://healio.de/kassenboost',
    keywords: 'Krankenkassenvergleich, gesetzliche Krankenkasse vergleichen, KassenBoost, Healio, privater Krankenkassenvergleich',
    ogImage: 'https://healio.de/images/kassenboost-bridge-og.png',
    ogImageAlt: 'KassenBoost und Healio: vergleichen, Bonus nutzen, absichern',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    lang: 'de',
    hreflang: { de: 'https://healio.de/kassenboost', en: 'https://healio.de/en/kassenboost' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/kassenboost#webpage',
      url: 'https://healio.de/kassenboost',
      name: 'KassenBoost & Healio: Krankenkasse privat vergleichen',
      description: 'Vergleiche gesetzliche Krankenkassen privat bei KassenBoost. Danach entscheidest du selbst, ob Zusatzschutz oder ein Arbeitgeberangebot von Healio für dich relevant ist.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/kassenbonus',
    title: 'Krankenkassenbonus und Beitrag vergleichen | Healio',
    description: 'Krankenkassen nach Beitrag, realistischem Bonus und besonderen Leistungen vergleichen. Erst den persönlichen Vorteil prüfen, dann bewusst entscheiden.',
    canonical: 'https://healio.de/kassenbonus',
    keywords: 'Krankenkassenbonus Vergleich, Krankenkasse wechseln, Zusatzbeitrag vergleichen, Bonusprogramm Krankenkasse, Krankenkassen Leistungen',
    lang: 'de',
    hreflang: { de: 'https://healio.de/kassenbonus', en: 'https://healio.de/en/health-insurance-bonus' },
  },
  {
    path: '/schwangerschaft',
    title: 'Zusatzversicherung schwanger: was jetzt noch geht | Healio',
    description: 'Der ambulante Vorsorgetopf zahlt Untersuchungen ab Versicherungsbeginn, ohne Wartezeit. Stationär ist diese Geburt zu spät. Dazu der Kassenbonus, der den Beitrag mitträgt.',
    canonical: 'https://healio.de/schwangerschaft',
    keywords: 'Zusatzversicherung Schwangerschaft, Zusatzversicherung schwanger abschließen, Schwangerschaft Kassenbonus, Mutterschaftsvorsorge Bonus, Kindernachversicherung',
    lang: 'de',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/schwangerschaft#webpage',
      url: 'https://healio.de/schwangerschaft',
      name: 'Zusatzversicherung in der Schwangerschaft: was jetzt noch geht',
      description: 'Ambulanter Vorsorgetopf ab Versicherungsbeginn, stationäre Grenzen bei dieser Entbindung, Nachversicherung des Kindes und der Kassenbonus als Beitragshilfe. Kein pauschales Erstattungsversprechen.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/ambulant',
    title: 'Ambulante Zusatzversicherung: bis 3.000 EUR Budget | Healio',
    description: 'Bis zu 3.000 EUR Gesundheitsbudget in 2 Jahren für Heilpraktiker, Brille, Vorsorge und Zuzahlungen. Je nach Kasse trägt dein Kassenbonus den Beitrag ganz oder zum Teil.',
    canonical: 'https://healio.de/ambulant',
    keywords: 'ambulante Zusatzversicherung, Gesundheitsbudget, Heilpraktiker Kosten, Osteopathie Erstattung, Naturheilkunde Krankenkasse, Kassenbonus Zusatzversicherung',
    lang: 'de',
    hreflang: { de: 'https://healio.de/ambulant', en: 'https://healio.de/en/outpatient' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: 'Healio Gesundheitsbudget für Heilpraktiker, Osteopathie und Naturheilkunde',
          serviceType: 'Ambulante Zusatzversicherung und Gesundheitsbudget',
          url: 'https://healio.de/ambulant',
          description: 'Bis zu 3.000 € Gesundheitsbudget in zwei Jahren aus einer ambulanten Zusatzversicherung für Heilpraktiker, Osteopathie, Naturheilkunde, Sehhilfen und Vorsorge. Ein Kassenbonus kommt nicht obendrauf, er kann je nach Krankenkasse und Aktivitäten beim Beitrag helfen.',
          provider: {
            '@type': 'Organization',
            '@id': 'https://healio.de/#organization',
            name: 'Healio GmbH',
            url: 'https://healio.de',
            telephone: '+494089755705',
            email: 'info@healio.de'
          },
          areaServed: {
            '@type': 'Country',
            name: 'Germany'
          },
          offers: {
            '@type': 'Offer',
            availability: 'https://schema.org/InStock',
            priceCurrency: 'EUR',
            description: 'Unverbindliche Beratung und Berechnung des möglichen Gesundheitsbudgets'
          }
        },
        ambulantFaqSchema(),
      ]
    },
  },
  {
    path: '/partner',
    title: 'Für Praxen – Gesundheitsbudget verständlich erklären | Healio',
    description: 'Unverbindliche Zusammenarbeit für Heilpraktiker, Osteopathen und Hebammen: Die Praxis informiert, Healio prüft und berät Patienten unabhängig.',
    canonical: 'https://healio.de/partner',
    keywords: 'Healio Partner, Heilpraktiker Partnerprogramm, Patienten Finanzierung Heilpraktiker, Kostenübernahme Naturheilkunde',
    lang: 'de',
    hreflang: { de: 'https://healio.de/partner', en: 'https://healio.de/en/partner' },
    schemaMarkup: partnerFaqSchema(),
  },
  {
    path: '/hebammen',
    title: 'Für Hebammen – Gesundheitsbudget für Familien | Healio',
    description: 'Healio-Partnerprogramm für Hebammen: Familien entlasten, Kurse besser finanzierbar machen und rechtssicher informieren.',
    canonical: 'https://healio.de/hebammen',
    lang: 'de',
    hreflang: { de: 'https://healio.de/hebammen', en: 'https://healio.de/en/midwives' },
  },
  {
    path: '/zahnaerzte',
    title: 'Patientenservice für Zahnarztpraxen | Healio',
    description: 'Neutrale Patienteninformation zu Eigenanteilen, Kassenboni und Zahnschutz. Dein Praxisteam berät nicht zu Tarifen und gibt keine Patientendaten weiter.',
    canonical: 'https://healio.de/zahnaerzte',
    lang: 'de',
  },
  {
    path: '/heilberufe-vorsorge',
    title: 'Heilberufe-Vorsorge für Heilpraktiker und Osteopathen | Healio',
    description: 'Gebündelte Absicherung für Praxis und Leben: Berufshaftpflicht, Praxisausfall, Cyber, Berufsunfähigkeit und Rürup. Exklusive Rahmenkonditionen nur über Healio.',
    canonical: 'https://healio.de/heilberufe-vorsorge',
    lang: 'de',
    hreflang: { de: 'https://healio.de/heilberufe-vorsorge', en: 'https://healio.de/en/healthcare-professionals-protection' },
  },
  {
    path: '/zahn',
    title: 'Zahnzusatzversicherung: Bis zu 100 % Erstattung | Healio',
    description: 'Zahnzusatzversicherung auch bei angeratener Behandlung: bis zu 1.500 EUR Zuschuss mit ZAHN Sofort oder starke Vorsorge mit ZahnPRIVAT. Finde deinen Tarif.',
    canonical: 'https://healio.de/zahn',
    keywords: 'Zahnzusatzversicherung, Zahnersatz Erstattung, Implantate Versicherung, Zahnversicherung Vergleich',
    lang: 'de',
    hreflang: { de: 'https://healio.de/zahn', en: 'https://healio.de/en/dental' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'Es wurde schon eine Behandlung angeraten. Ist es zu spät?', acceptedAnswer: { '@type': 'Answer', text: 'Nicht unbedingt. Im UKV-Antrag zählen Empfehlungen aus den letzten 2 Jahren sowie aktuell beabsichtigte und laufende Behandlungen. Eine ältere Empfehlung macht eine heute geplante Behandlung nicht automatisch versichert. Ausnahme Zahnspange: Da zählt auch eine ältere Empfehlung. Für bereits angeratene oder laufende Behandlungen können mit ZAHN Sofort bis zu 1.500 EUR Zuschuss möglich sein. Der Versicherungsbeginn laut Versicherungsschein muss vor der Rechnung liegen, die Behandlung darf noch nicht abgeschlossen oder abgerechnet sein. Der Baustein ist nur bei einem Neuabschluss wählbar. Annahme und Leistung werden im Antrag geprüft.' } },
        { '@type': 'Question', name: 'Mein Zahnarzt hat vor mehr als 2 Jahren etwas empfohlen. Bin ich trotzdem versichert?', acceptedAnswer: { '@type': 'Answer', text: 'Die UKV fragt nach Empfehlungen aus den letzten 2 Jahren. Zusätzlich fragt sie, ob eine Behandlung aktuell beabsichtigt ist oder durchgeführt wird, unabhängig vom Datum der früheren Empfehlung. Eine ältere Empfehlung macht eine aktuell beabsichtigte oder laufende Behandlung nicht automatisch versichert. Ausnahme Zahnspange: Da zählt auch eine ältere Empfehlung. Nach fehlenden Zähnen und Parodontitis fragt der Antrag ebenfalls. Verbindlich entscheidet die UKV anhand der vollständigen Angaben im Antrag.' } },
        { '@type': 'Question', name: 'Kann ich mich mit fehlenden Zähnen noch versichern?', acceptedAnswer: { '@type': 'Answer', text: 'Bei 1 bis 3 fehlenden, noch nicht ersetzten Zähnen sieht UKV ZahnPRIVAT eine Aufnahme mit monatlichem Risikozuschlag je Zahn vor: 6,10 EUR in Stufe 75, 9,00 EUR in 90 und 10,90 EUR in 100. Nach Annahme können die Lückenzähne im Tarifumfang mitversichert sein; es gilt die normale Zahnstaffel. Milch- und Weisheitszähne sowie ein vollständiger Lückenschluss zählen nicht. Ab 4 fehlenden Zähnen ist keine Aufnahme möglich. Wurde die Versorgung in den letzten 2 Jahren angeraten, ist sie aktuell beabsichtigt oder läuft sie, ist genau diese Behandlung nicht versichert. Eine ältere Empfehlung allein garantiert keine Deckung. Verbindlich prüft die UKV die vollständigen Angaben im Antrag.' } },
        { '@type': 'Question', name: 'Wie funktioniert der Sofortschutz bei einer laufenden Behandlung?', acceptedAnswer: { '@type': 'Answer', text: 'ZAHN Sofort ist ein Zusatzbaustein zu einem neuen Zahntarif. Bis zu 750 EUR je Kalenderjahr und insgesamt bis zu 1.500 EUR können möglich sein. Er kostet zusätzlich 29,90 EUR monatlich für 24 Monate, zuzüglich des Beitrags für den regulären Zahntarif. Der Versicherungsbeginn laut Versicherungsschein muss vor der Rechnung liegen; eine bereits abgeschlossene oder abgerechnete Behandlung ist nicht umfasst. Der Baustein endet nach 24 Monaten, der Zahntarif läuft weiter. Annahme und Leistungsumfang werden im Antrag geprüft.' } },
        { '@type': 'Question', name: 'Was kostet eine Zahnzusatzversicherung?', acceptedAnswer: { '@type': 'Answer', text: 'Der Beitrag hängt unter anderem von Alter, Tarif und Leistungsstufe ab. Deshalb nennen wir keinen pauschalen Lockpreis. Im jeweiligen Tarifrechner siehst du deinen konkreten Beitrag, bevor du den Antrag abschickst.' } },
        { '@type': 'Question', name: 'Welche Gesundheitsfragen muss ich beantworten?', acceptedAnswer: { '@type': 'Answer', text: 'Das unterscheidet sich je nach Versicherer und Tarif. Häufig geht es um fehlende Zähne, laufende oder angeratene Behandlungen und bestimmte Vorerkrankungen. Antworte vollständig und wahrheitsgemäß; die exakten Fragen stehen in der jeweiligen Antragsstrecke.' } },
        { '@type': 'Question', name: 'Gibt es Wartezeiten?', acceptedAnswer: { '@type': 'Answer', text: 'Das hängt vom Tarif ab. Auch ohne klassische Wartezeit können Leistungsstaffeln, Höchstgrenzen und Ausschlüsse gelten. Entscheidend sind immer die Tarifbedingungen und der Versicherungsbeginn; bereits bestehende Behandlungen sind dadurch nicht automatisch versichert.' } },
        { '@type': 'Question', name: 'Zahlt mein Kassenbonus den ganzen Beitrag?', acceptedAnswer: { '@type': 'Answer', text: 'Ganz oder teilweise, je nach Krankenkasse und deinen Aktivitäten. Wir rechnen es individuell für dich aus. Wir vergleichen Beitrag, realistisch erreichbaren Bonus und Leistungen. So siehst du transparent, welche Krankenkasse am besten zu deinem Tarif passt.' } },
        ZAHN_DIREKT ? { '@type': 'Question', name: ZAHN_DIREKT_FAQ.q, acceptedAnswer: { '@type': 'Answer', text: ZAHN_DIREKT_FAQ.a } } : { '@type': 'Question', name: 'Wie läuft der Abschluss nach dem Zahn-Check ab?', acceptedAnswer: { '@type': 'Answer', text: 'Der Check zeigt dir zunächst den sinnvollen Prüfweg. Vor dem externen Rechner gibst du einmal pro Sitzung deinen Vornamen und deine E-Mail-Adresse ein, damit wir dir den Kassenbonus-Leitfaden einmalig per E-Mail senden können. Danach öffnet sich der Rechner in einem neuen Tab. Bei der UKV ist die Stufe vorausgewählt, wenn der Check genau eine nennt; sonst wählst du die genannte ZahnPRIVAT-Stufe dort selbst aus. Du siehst Beitrag und Bedingungen und beantwortest die Antragsfragen. Erst der Versicherer entscheidet im Antrag verbindlich über Annahme und Leistung.' } },
        { '@type': 'Question', name: 'Kann ich den Vertrag später wieder kündigen?', acceptedAnswer: { '@type': 'Answer', text: 'Ja, innerhalb der vertraglichen Regeln. Mindestlaufzeit und Kündigungsfrist können je nach Tarif unterschiedlich sein. Du findest sie vor dem Abschluss in den Versicherungs- und Verbraucherinformationen des Anbieters.' } },
        { '@type': 'Question', name: 'Warum kann ich der Empfehlung von Healio vertrauen?', acceptedAnswer: { '@type': 'Answer', text: 'Healio ist als Versicherungsmakler registriert. Wir trennen Orientierung, Tarifberechnung und verbindliche Annahme, zeigen Bedingungen in Sichtnähe und bleiben bei Fragen persönlich erreichbar. Der Zahn-Check speichert oder überträgt deine Antworten nicht. Verbindlich entscheidet erst der Versicherer im Antrag.' } }
      ]
    },
  },
  {
    path: '/stationaer',
    title: 'Krankenhauszusatzversicherung: Privatpatient sein | Healio',
    description: 'Krankenhauszusatzversicherung: Einbettzimmer, Chefarztbehandlung, freie Klinikwahl. SDK Klinik-Tarife z. B. ab 7,00 EUR/Monat (SPU, 30 Jahre). Jetzt berechnen.',
    canonical: 'https://healio.de/stationaer',
    keywords: 'Krankenhauszusatzversicherung, stationäre Zusatzversicherung, Krankenhaus Zusatzversicherung, Chefarztbehandlung, Einbettzimmer Versicherung',
    lang: 'de',
    hreflang: { de: 'https://healio.de/stationaer', en: 'https://healio.de/en/inpatient' },
    schemaMarkup: stationaerFaqSchema(),
  },
  {
    path: '/leistungen',
    title: 'Versicherungen: Ambulant, Zahn, Klinik & Tier | Healio',
    description: 'Wähle den passenden Schutzbereich: ambulant, Zahn, stationär oder Tier. Healio erklärt Leistungen und Grenzen verständlich und unabhängig.',
    canonical: 'https://healio.de/leistungen',
    lang: 'de',
    hreflang: { de: 'https://healio.de/leistungen', en: 'https://healio.de/en/services' },
  },
  {
    path: '/about',
    title: 'Über Healio – Versicherung verständlich begleitet',
    description: 'Die Healio GmbH verbindet unabhängige Versicherungsberatung mit einem Partnernetzwerk für Praxen und Unternehmen – verständlich, persönlich und digital begleitet.',
    canonical: 'https://healio.de/about',
    lang: 'de',
    hreflang: { de: 'https://healio.de/about', en: 'https://healio.de/en/about' },
  },
  {
    path: '/kontakt',
    title: 'Kontakt für Privatpersonen und Praxen | Healio',
    description: 'Fragen zu Kassenboni und Zusatzversicherungen? Healio berät Privatpersonen und informiert Praxen über die Zusammenarbeit.',
    canonical: 'https://healio.de/kontakt',
    lang: 'de',
    hreflang: { de: 'https://healio.de/kontakt', en: 'https://healio.de/en/contact' },
    ogImage: 'https://healio.de/images/healio-linkvorschau-v3.jpg',
    ogImageAlt: 'Healio – aktuelles Logo auf Navy mit Mint-Markenmotiv',
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    path: '/blog',
    title: 'Healio Ratgeber – Gesundheitsbudget, Naturheilkunde & Zusatzversicherung',
    description: 'Expertenwissen zu Gesundheitsbudget, Heilpraktiker-Kosten, IKK Bonus, Naturheilkunde-Erstattung und Zusatzversicherungen.',
    canonical: 'https://healio.de/blog',
    lang: 'de',
    hreflang: { de: 'https://healio.de/blog', en: 'https://healio.de/en/blog' },
  },
  {
    path: '/ratgeber',
    title: 'Ratgeber zu Krankenkasse, Bonus und Zusatzschutz | Healio',
    description: 'Verständliche Ratgeber von Healio zu Kassenbonus, ambulanter Zusatzversicherung und Zahnschutz. Erst prüfen, was die eigene Kasse zahlt, dann entscheiden.',
    canonical: 'https://healio.de/ratgeber',
    lang: 'de',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/ratgeber#webpage',
      url: 'https://healio.de/ratgeber',
      name: 'Ratgeber zu Krankenkasse, Bonus und Zusatzschutz | Healio',
      description: 'Verständliche Ratgeber von Healio zu Kassenbonus, ambulanter Zusatzversicherung und Zahnschutz.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/blog/naturheilkunde-krankenkasse-2026',
    title: 'Naturheilkunde Krankenkasse 2026: Was wird erstattet? | Healio',
    description: 'Naturheilkunde und Krankenkasse 2026: Leistungen, Kassenzuschüsse und Zusatzversicherung unterscheiden. TK-Osteopathie und Tarifgrenzen verständlich einordnen.',
    canonical: 'https://healio.de/blog/naturheilkunde-krankenkasse-2026',
    lang: 'de',
  },
  {
    path: '/blog/gesundheitsbudget-3000-euro',
    title: '3.000 € Gesundheitsbudget: Kassenbonus + Zusatzversicherung | Healio',
    description: 'Wie du bis zu 3.000 € Gesundheitsbudget in 2 Jahren nutzt: Kassenbonus, Zusatzversicherung und Erstattung für Naturheilkunde.',
    canonical: 'https://healio.de/blog/gesundheitsbudget-3000-euro',
    lang: 'de',
  },
  {
    path: '/potenzialanalyse',
    title: 'Potenzialanalyse für KassenBoost, bAV und bKV | Healio',
    description: 'Kostenlose Potenzialanalyse für KassenBoost als Mitarbeiterzugang, betriebliche Altersvorsorge (bAV), bKV oder ein integriertes Gesamtsystem.',
    canonical: 'https://healio.de/potenzialanalyse',
    lang: 'de',
    hreflang: { de: 'https://healio.de/potenzialanalyse', en: 'https://healio.de/en/potential-analysis' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/potenzialanalyse#webpage',
      url: 'https://healio.de/potenzialanalyse',
      name: 'Potenzialanalyse für KassenBoost, bAV und bKV | Healio',
      description: 'Kostenlose Potenzialanalyse für KassenBoost als Mitarbeiterzugang, betriebliche Altersvorsorge (bAV), bKV oder ein integriertes Gesamtsystem.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/terminvereinbarung',
    title: 'Termin vereinbaren: unverbindliches Erstgespräch | Healio',
    description: 'Buch dir einen Termin für ein unverbindliches Erstgespräch bei Healio. Persönliche Beratung zu Gesundheitsbudget, Kassenbonus und Zusatzversicherungen.',
    canonical: 'https://healio.de/terminvereinbarung',
    lang: 'de',
    hreflang: { de: 'https://healio.de/terminvereinbarung', en: 'https://healio.de/en/appointment' },
  },
  {
    path: '/confirmation',
    title: 'Bestätigung | Healio',
    description: 'Vielen Dank für Ihre Anfrage bei Healio.',
    canonical: 'https://healio.de/confirmation',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/tierkrankenversicherung',
    title: 'Tierkrankenversicherung – Schutz für Hund & Katze | Healio',
    description: 'Tierkrankenversicherung für Hund und Katze: OP-Schutz, Krankenvollversicherung, schnelle Erstattung. Jetzt Tarife vergleichen.',
    canonical: 'https://healio.de/tierkrankenversicherung',
    lang: 'de',
    hreflang: { de: 'https://healio.de/tierkrankenversicherung', en: 'https://healio.de/en/pet-insurance' },
  },
  {
    path: '/presse',
    title: 'Presse und Fakten zur Healio GmbH | Healio',
    description: 'Faktenblatt der Healio GmbH für Redaktionen: Kurzprofil, Zahlen und Fakten zum Gesundheitsbudget, Gründerprofil, Pressekontakt und Logodateien zum Download.',
    canonical: 'https://healio.de/presse',
    keywords: 'Healio Presse, Healio Pressekontakt, Healio Faktenblatt, Healio GmbH Hamburg, Gesundheitsbudget Fakten',
    lang: 'de',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/presse#webpage',
      url: 'https://healio.de/presse',
      name: 'Presse und Fakten zur Healio GmbH | Healio',
      description: 'Faktenblatt der Healio GmbH für Redaktionen: Kurzprofil, Zahlen und Fakten zum Gesundheitsbudget, Gründerprofil, Pressekontakt und Logodateien zum Download.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/impressum',
    title: 'Impressum | Healio GmbH',
    description: 'Impressum der Healio GmbH, Hamburg. Anbieterangaben gemäß § 5 DDG.',
    canonical: 'https://healio.de/impressum',
    lang: 'de',
    hreflang: { de: 'https://healio.de/impressum', en: 'https://healio.de/en/legal-notice' },
  },
  {
    path: '/agb',
    title: 'AGB – Allgemeine Geschäftsbedingungen | Healio',
    description: 'Allgemeine Geschäftsbedingungen der Healio GmbH.',
    canonical: 'https://healio.de/agb',
    lang: 'de',
    hreflang: { de: 'https://healio.de/agb', en: 'https://healio.de/en/terms' },
  },
  {
    path: '/datenschutz',
    title: 'Datenschutzerklärung | Healio GmbH',
    description: 'Datenschutzerklärung der Healio GmbH. Informationen zum Umgang mit personenbezogenen Daten.',
    canonical: 'https://healio.de/datenschutz',
    lang: 'de',
    hreflang: { de: 'https://healio.de/datenschutz', en: 'https://healio.de/en/privacy' },
  },
  {
    path: '/erstinformation',
    title: 'Erstinformation für Versicherungsnehmer | Healio',
    description: 'Erstinformation der Healio GmbH gemäß §§ 15 und 16 VersVermV mit Vermittlerstatus, Vergütung, Registerangaben, Schlichtungsstellen und Beratungsgrundlage nach § 60 VVG.',
    canonical: 'https://healio.de/erstinformation',
    lang: 'de',
    hreflang: { de: 'https://healio.de/erstinformation', en: 'https://healio.de/en/initial-information' },
  },

  // === BLOG-ARTIKEL (Heilpraktiker-Zielgruppe) ===
  {
    path: '/blog/heilpraktiker-patienten-finanzierung-gesundheitsbudget',
    title: 'Heilpraktiker-Kostenübernahme: 3.000 EUR Budget | Healio',
    description: 'Bis zu 3.000 EUR Gesundheitsbudget in 2 Jahren für Naturheilverfahren. Ein passender Kassenbonus kann den Beitrag individuell bis zu 100 % reduzieren.',
    canonical: 'https://healio.de/blog/heilpraktiker-patienten-finanzierung-gesundheitsbudget',
    lang: 'de',
  },
  {
    path: '/blog/digitale-erstattung-heilpraktiker-rechnungen-zusatzversicherung',
    title: 'Heilpraktiker Abrechnung vereinfachen: Digitale Erstattung App | Healio',
    description: 'Rechnungen digital einreichen und Erstattungen verfolgen. Bis zu 3.000 EUR Gesundheitsbudget in 2 Jahren sind tarifabhängig möglich.',
    canonical: 'https://healio.de/blog/digitale-erstattung-heilpraktiker-rechnungen-zusatzversicherung',
    lang: 'de',
  },
  {
    path: '/blog/krankenhauszusatzversicherung-sportverein-best-ager',
    title: 'Krankenhauszusatzversicherung ab 50: Sportverein zahlt sich doppelt aus | Healio',
    description: 'Fit im Sportverein? Dann bekommst du den Klinik-Tarif leichter und der IKK Bonus kann den Beitrag bis zu 100 % refinanzieren.',
    canonical: 'https://healio.de/blog/krankenhauszusatzversicherung-sportverein-best-ager',
    lang: 'de',
  },
  {
    path: '/blog/healio-konzept-fuer-heilpraktiker',
    title: 'Das Healio-Konzept für Heilpraktiker | Healio',
    description: 'Therapieabbrüche wegen Geld? Das Healio-Konzept gibt deinen Patienten bis zu 3.000 € Gesundheitsbudget in 2 Jahren für Naturheilkunde.',
    canonical: 'https://healio.de/blog/healio-konzept-fuer-heilpraktiker',
    lang: 'de',
  },
  {
    path: '/blog/healio-konzept-fuer-osteopathen',
    title: 'Das Healio-Konzept für Osteopathen | Healio',
    description: 'Kassen streichen Osteopathie-Zuschüsse. Das Healio-Konzept gibt deinen Patienten bis zu 3.000 € Budget in 2 Jahren, IKK-Bonus inklusive.',
    canonical: 'https://healio.de/blog/healio-konzept-fuer-osteopathen',
    lang: 'de',
  },
  {
    path: '/blog/healio-konzept-fuer-tcm-praxen',
    title: 'Das Healio-Konzept für TCM-Praxen | Healio',
    description: 'GKV zahlt Akupunktur nur in Ausnahmen. Das Healio-Konzept gibt deinen Patienten bis zu 3.000 € Budget in 2 Jahren, auch für TCM beim Heilpraktiker.',
    canonical: 'https://healio.de/blog/healio-konzept-fuer-tcm-praxen',
    lang: 'de',
  },
  {
    path: '/blog/healio-konzept-fuer-hebammen',
    title: 'Das Healio-Konzept für Hebammen | Healio',
    description: 'Werdende Eltern vertrauen deiner Empfehlung. Das Healio-Konzept bringt Familien bis zu 3.000 € Gesundheitsbudget in 2 Jahren mit Vorsorge-Topf.',
    canonical: 'https://healio.de/blog/healio-konzept-fuer-hebammen',
    lang: 'de',
  },
  {
    path: '/blog/kassenbonus-was-ist-drin',
    title: 'Kassenbonus: Was ist das, und wie viel ist wirklich drin? | Healio',
    description: 'Kassenbonus einfach erklärt: Definition, IKK-Beispiel laut Satzung ab 2027 bis zu 500 EUR und wie dein Bonus zum Zuschuss für deinen Zusatzschutz wird.',
    canonical: 'https://healio.de/blog/kassenbonus-was-ist-drin',
    lang: 'de',
  },
  {
    path: '/blog/krankenkasse-wechseln-laufende-behandlung',
    title: 'Krankenkasse wechseln: Was passiert mit laufenden Behandlungen? | Healio',
    description: 'Krankenkasse wechseln und trotzdem Leistungen, Genehmigungen und Hilfsmittel behalten: Was du vorher klären solltest.',
    canonical: 'https://healio.de/blog/krankenkasse-wechseln-laufende-behandlung',
    lang: 'de',
  },
  {
    path: '/blog/zahnersatz-beitrag-vom-bonus',
    title: 'Zahnersatz: Beitrag der Zahnzusatzversicherung vom Bonus tragen | Healio',
    description: 'Zahnersatz kostet mehr, als die Kasse zahlt. Zahnzusatz ab rund 10 EUR im Monat, und dein Kassenbonus kann den Beitrag ausgleichen.',
    canonical: 'https://healio.de/blog/zahnersatz-beitrag-vom-bonus',
    lang: 'de',
  },
  {
    path: '/blog/ikk-classic-bonus-schritt-fuer-schritt',
    title: 'IKK classic Bonus Schritt für Schritt | Healio',
    description: 'So holst du den IKK-classic-Bonus konkret ab: passende Aktivitäten, nötige Nachweise, Einreichfrist und wie du die Verwendung wählst.',
    canonical: 'https://healio.de/blog/ikk-classic-bonus-schritt-fuer-schritt',
    lang: 'de',
  },
  {
    path: '/blog/bkv-und-kassenbonus-fuer-arbeitgeber',
    title: 'Für Arbeitgeber: bKV und Kassenbonus als Paket | Healio',
    description: 'bKV als Sachbezug und der private Kassenbonus der Mitarbeiter ergänzen sich. So erklären Sie das Paket verständlich, ohne Mehraufwand für HR.',
    canonical: 'https://healio.de/blog/bkv-und-kassenbonus-fuer-arbeitgeber',
    lang: 'de',
  },
  {
    path: '/blog/kassenbonus-schwangerschaft-vorsorge',
    title: 'Kassenbonus in der Schwangerschaft: Mutterschaftsvorsorge | Healio',
    description: 'Warum Schwangere mehr Kassenbonus bekommen, welche IKK-Positionen zählen und wie der Zuschuss deinen Zusatzschutz mitfinanziert.',
    canonical: 'https://healio.de/blog/kassenbonus-schwangerschaft-vorsorge',
    lang: 'de',
  },
  {
    path: '/blog/hebammen-gesundheitsbudget-erklaeren',
    title: 'Für Hebammen: Gesundheitsbudget werdenden Eltern erklären | Healio',
    description: 'Was du als Hebamme zum Gesundheitsbudget sagen darfst, ohne zu beraten: bar bezahlte Leistungen, das Zeitfenster fürs Kind, dein Nutzen.',
    canonical: 'https://healio.de/blog/hebammen-gesundheitsbudget-erklaeren',
    lang: 'de',
  },

  // === ENGLISCH ===
  {
    path: '/en',
    title: 'Supplementary health insurance, made simple | Healio',
    description: 'Compare outpatient, dental and hospital supplementary insurance with clarity. Healio supports you digitally and personally, from selection to ongoing service.',
    canonical: 'https://healio.de/en',
    lang: 'en',
    hreflang: { de: 'https://healio.de', en: 'https://healio.de/en' },
  },
  {
    path: '/en/companies',
    title: 'Corporate Benefits Management | Pension, Health & Wellbeing | Healio',
    description: 'Healio combines corporate pension, health insurance, wellbeing coordination and employee communication into one managed benefits system.',
    canonical: 'https://healio.de/en/companies',
    ogImage: 'https://healio.de/images/healio-hero-markenrelief-v1.webp',
    ogImageWidth: 1586,
    ogImageHeight: 992,
    lang: 'en',
    hreflang: { de: 'https://healio.de/unternehmen', en: 'https://healio.de/en/companies' },
  },
  {
    path: '/en/kassenboost',
    title: 'Use your health fund bonus: from KassenBoost to Healio',
    description: 'Compared funds on KassenBoost? Healio shows you how to take your fund bonus as cash or triple it into supplementary cover. Free, independent, no data transfer.',
    canonical: 'https://healio.de/en/kassenboost',
    ogImage: 'https://healio.de/images/kassenboost-bridge-og.png',
    ogImageAlt: 'KassenBoost and Healio: compare, use your bonus, get covered',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    lang: 'en',
    hreflang: { de: 'https://healio.de/kassenboost', en: 'https://healio.de/en/kassenboost' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/en/kassenboost#webpage',
      url: 'https://healio.de/en/kassenboost',
      name: 'KassenBoost & Healio: Compare Health Funds Privately',
      description: 'Compare statutory health funds privately with KassenBoost. Then decide whether supplementary cover or a Healio employer offer is relevant to you.',
      inLanguage: 'en-US',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/en/health-insurance-bonus',
    title: 'Compare German Health Insurance Bonuses and Costs | Healio',
    description: 'Compare German statutory health insurers by contribution, realistic bonus and relevant extra benefits before making a decision.',
    canonical: 'https://healio.de/en/health-insurance-bonus',
    keywords: 'German health insurance comparison, statutory health insurance bonus, Krankenkasse contribution, health insurance benefits Germany',
    lang: 'en',
    hreflang: { de: 'https://healio.de/kassenbonus', en: 'https://healio.de/en/health-insurance-bonus' },
  },
  {
    path: '/en/outpatient',
    title: 'Outpatient Supplementary Insurance – Up to 3,000 € Health Budget | Healio',
    description: 'Up to 3,000 € health budget in two years for naturopathy, osteopathy, glasses, prevention and co-payments. Your health insurance bonus can help with the premium.',
    canonical: 'https://healio.de/en/outpatient',
    lang: 'en',
    hreflang: { de: 'https://healio.de/ambulant', en: 'https://healio.de/en/outpatient' },
  },
  {
    path: '/en/partner',
    title: 'For Practices – Explain Health Budgets Clearly | Healio',
    description: 'A non-binding partnership for naturopaths, osteopaths and midwives: The practice provides information while Healio independently reviews and advises patients.',
    canonical: 'https://healio.de/en/partner',
    lang: 'en',
    hreflang: { de: 'https://healio.de/partner', en: 'https://healio.de/en/partner' },
  },
  {
    path: '/en/healthcare-professionals-protection',
    title: 'Healthcare Professional Coverage for Naturopaths and Osteopaths | Healio',
    description: 'Bundled coverage for your practice and your life: professional liability, practice interruption, cyber, disability insurance and Rürup pension.',
    canonical: 'https://healio.de/en/healthcare-professionals-protection',
    lang: 'en',
    hreflang: { de: 'https://healio.de/heilberufe-vorsorge', en: 'https://healio.de/en/healthcare-professionals-protection' },
  },
  {
    path: '/en/dental',
    title: 'Dental Insurance – Up to 100% Coverage | Healio',
    description: 'Dental supplementary insurance with up to 100% coverage for dental prosthetics, prophylaxis and orthodontics.',
    canonical: 'https://healio.de/en/dental',
    lang: 'en',
    hreflang: { de: 'https://healio.de/zahn', en: 'https://healio.de/en/dental' },
  },
  {
    path: '/en/inpatient',
    title: 'Hospital Supplementary Insurance: Private Patient in Hospital | Healio',
    description: 'Hospital supplementary insurance: private room, chief physician treatment, free hospital choice. SDK hospital plans, e.g. from EUR 7.00/month (SPU, age 30).',
    canonical: 'https://healio.de/en/inpatient',
    lang: 'en',
    hreflang: { de: 'https://healio.de/stationaer', en: 'https://healio.de/en/inpatient' },
  },
  {
    path: '/en/services',
    title: 'Insurance: Outpatient, Dental, Hospital & Pet | Healio',
    description: 'Choose the right area of cover: outpatient, dental, hospital or pet. Healio explains benefits and limits clearly and independently.',
    canonical: 'https://healio.de/en/services',
    lang: 'en',
    hreflang: { de: 'https://healio.de/leistungen', en: 'https://healio.de/en/services' },
  },
  {
    path: '/en/about',
    title: 'About Healio – Insurance, Clearly Guided',
    description: 'Healio GmbH combines independent insurance advice with a partner network for practices and companies – clear, personal and digitally supported.',
    canonical: 'https://healio.de/en/about',
    lang: 'en',
    hreflang: { de: 'https://healio.de/about', en: 'https://healio.de/en/about' },
  },
  {
    path: '/en/contact',
    title: 'Contact for individuals and practices | Healio',
    description: 'Questions about health insurance bonuses and supplementary insurance? Healio supports individuals and informs practices about working together.',
    canonical: 'https://healio.de/en/contact',
    lang: 'en',
    hreflang: { de: 'https://healio.de/kontakt', en: 'https://healio.de/en/contact' },
    ogImage: 'https://healio.de/images/healio-linkvorschau-v3.jpg',
    ogImageAlt: 'Healio – aktuelles Logo auf Navy mit Mint-Markenmotiv',
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    path: '/en/initial-information',
    title: 'Initial information for insurance customers | Healio',
    description: 'Initial information from Healio GmbH pursuant to §§ 15 and 16 VersVermV, including intermediary status, remuneration, register details, dispute resolution bodies and the basis of advice under section 60 VVG.',
    canonical: 'https://healio.de/en/initial-information',
    lang: 'en',
    hreflang: { de: 'https://healio.de/erstinformation', en: 'https://healio.de/en/initial-information' },
  },
  {
    path: '/en/blog',
    title: 'Healio Guide – Health Budget, Naturopathy & Insurance',
    description: 'Expert knowledge on health budgets, practitioner costs, insurance bonuses and supplementary coverage.',
    canonical: 'https://healio.de/en/blog',
    lang: 'en',
    hreflang: { de: 'https://healio.de/blog', en: 'https://healio.de/en/blog' },
    robots: 'noindex, nofollow',
  },
  {
    path: '/en/midwives',
    title: 'For Midwives – Health Budget for Families | Healio',
    description: 'Healio partner programme for midwives: relieve families financially, make courses easier to afford and inform parents on a legally safe basis.',
    canonical: 'https://healio.de/en/midwives',
    lang: 'en',
    hreflang: { de: 'https://healio.de/hebammen', en: 'https://healio.de/en/midwives' },
  },
  {
    path: '/en/appointment',
    title: 'Book an Appointment – Free Consultation | Healio',
    description: 'Book a free consultation with Healio. Personal advice on health budgets and supplementary health insurance.',
    canonical: 'https://healio.de/en/appointment',
    lang: 'en',
    hreflang: { de: 'https://healio.de/terminvereinbarung', en: 'https://healio.de/en/appointment' },
  },
  {
    path: '/en/potential-analysis',
    title: 'Potential analysis for KassenBoost, pension and health | Healio',
    description: 'Free potential analysis for KassenBoost employee access, corporate pension, corporate health insurance or an integrated benefits system.',
    canonical: 'https://healio.de/en/potential-analysis',
    lang: 'en',
    hreflang: { de: 'https://healio.de/potenzialanalyse', en: 'https://healio.de/en/potential-analysis' },
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/en/potential-analysis#webpage',
      url: 'https://healio.de/en/potential-analysis',
      name: 'Potential analysis for KassenBoost, pension and health | Healio',
      description: 'Free potential analysis for KassenBoost employee access, corporate pension, corporate health insurance or an integrated benefits system.',
      inLanguage: 'en-US',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/en/pet-insurance',
    title: 'Pet Health Insurance – Cover for Dogs & Cats | Healio',
    description: 'Pet health insurance for dogs and cats: surgery cover, full health cover and fast reimbursement. Compare plans now.',
    canonical: 'https://healio.de/en/pet-insurance',
    lang: 'en',
    hreflang: { de: 'https://healio.de/tierkrankenversicherung', en: 'https://healio.de/en/pet-insurance' },
  },
  {
    path: '/en/legal-notice',
    title: 'Legal Notice | Healio GmbH',
    description: 'Legal notice of Healio GmbH, Hamburg. Provider information pursuant to section 5 DDG.',
    canonical: 'https://healio.de/en/legal-notice',
    lang: 'en',
    hreflang: { de: 'https://healio.de/impressum', en: 'https://healio.de/en/legal-notice' },
  },
  {
    path: '/en/terms',
    title: 'Terms and Conditions | Healio',
    description: 'General terms and conditions of Healio GmbH.',
    canonical: 'https://healio.de/en/terms',
    lang: 'en',
    hreflang: { de: 'https://healio.de/agb', en: 'https://healio.de/en/terms' },
  },
  {
    path: '/en/privacy',
    title: 'Privacy Policy | Healio GmbH',
    description: 'Privacy policy of Healio GmbH. Information on how personal data is processed.',
    canonical: 'https://healio.de/en/privacy',
    lang: 'en',
    hreflang: { de: 'https://healio.de/datenschutz', en: 'https://healio.de/en/privacy' },
  },

  {
    path: '/partner/leitfaden',
    title: 'Der Therapieabbruch-Stopper: Leitfaden für Naturheilpraxen | Healio',
    description: 'Leitfaden für Naturheilpraxen: wie Zusatzschutz mit bis zu 3.000 EUR Gesundheitsbudget in zwei Jahren funktioniert, wie der Kassenbonus beim Beitrag hilft und wie der Ablauf in fünf Schritten aussieht.',
    canonical: 'https://healio.de/partner/leitfaden',
    keywords: 'Leitfaden Naturheilpraxis, Gesundheitsbudget Praxis, Therapieabbruch verhindern, Selbstzahler Heilpraktiker, Kassenbonus Zusatzversicherung',
    lang: 'de',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/partner/leitfaden#webpage',
      url: 'https://healio.de/partner/leitfaden',
      name: 'Der Therapieabbruch-Stopper: Leitfaden für Naturheilpraxen',
      description: 'Leitfaden für Naturheilpraxen zum Gesundheitsbudget aus dem Zusatzschutz und zum Kassenbonus, der beim Beitrag hilft.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },

  // === FUNKTIONS- UND KAMPAGNENSEITEN (nicht für den Index bestimmt) ===
  // Diese Routen existieren im Router, sollen aber nicht in die Google-Suche.
  // Ohne eigenen Eintrag liefert der Vercel-Catch-all sonst die Startseite
  // samt Startseiten-Canonical aus -> Search Console meldet
  // "Alternative Seite mit richtigem kanonischen Tag".
  {
    path: '/partner/leitfaden/danke',
    title: 'Dein Leitfaden ist da | Healio',
    description: 'Bestätigungsseite nach der Anforderung des Praxis-Leitfadens. Download des PDF und Terminwahl für den Praxis-Check.',
    canonical: 'https://healio.de/partner/leitfaden/danke',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  // App Healio Tree (23.12.2026): noindex, weil Handys (auch der Google-Abruf) direkt in den Store geleitet werden.
  {
    path: '/tree',
    title: 'Healio Tree: Rente, Steuern und Absicherung durchspielen | Healio',
    description: 'Kostenlose App von Healio, ohne Anmeldung. Du spielst Rente, Steuern und Absicherung mit deinen eigenen Werten durch. Deine Zahlen bleiben auf deinem Handy.',
    canonical: 'https://healio.de/tree',
    lang: 'de',
    robots: 'noindex, follow',
    ogImage: 'https://healio.de/images/tree/healio-tree-linkvorschau.jpg',
    ogImageAlt: 'Healio Tree: leuchtender Baum und die Zeile „Fünf Minuten für dich.“',
    ogImageWidth: 1200,
    ogImageHeight: 630,
  },
  {
    path: '/lebenshilfe',
    title: 'Betriebliche Vorsorge für die Lebenshilfe | Healio',
    description: 'Informationsseite zur betrieblichen Vorsorge für die Lebenshilfe.',
    canonical: 'https://healio.de/lebenshilfe',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/fallen-anker',
    title: 'Beispielseite Betriebsrente für Fallen Anker | Healio',
    description: 'Beispielseite zur betrieblichen Altersvorsorge für Mitarbeiter in der Pflege.',
    canonical: 'https://healio.de/fallen-anker',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/tabea',
    title: 'Beispielseite Vorsorge für Tabea | Healio',
    description: 'Beispielseite für Mitarbeiter in der Pflege: zusätzliche Altersvorsorge und Absicherung der Arbeitskraft.',
    canonical: 'https://healio.de/tabea',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/unternehmen/vorsorge-rechner',
    title: 'bAV-Entscheidungsrechner 2026 | Healio',
    description: 'Arbeitgeberfinanzierte bAV mit 2026er Beitragsgrenzen, Sozialabgaben und Kapitalprojektion transparent modellieren.',
    canonical: 'https://healio.de/unternehmen/vorsorge-rechner',
    lang: 'de',
    hreflang: {
      de: 'https://healio.de/unternehmen/vorsorge-rechner',
      en: 'https://healio.de/en/companies/pension-calculator',
    },
    robots: 'noindex, nofollow',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/unternehmen/vorsorge-rechner#webpage',
      url: 'https://healio.de/unternehmen/vorsorge-rechner',
      name: 'bAV-Entscheidungsrechner 2026 | Healio',
      description: 'Arbeitgeberfinanzierte bAV mit 2026er Beitragsgrenzen, Sozialabgaben und Kapitalprojektion transparent modellieren.',
      inLanguage: 'de-DE',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  {
    path: '/en/companies/pension-calculator',
    title: 'Employer pension decision calculator 2026 | Healio',
    description: 'Model employer-funded pension contributions with 2026 contribution ceilings, social charges and a transparent capital projection.',
    canonical: 'https://healio.de/en/companies/pension-calculator',
    lang: 'en',
    hreflang: {
      de: 'https://healio.de/unternehmen/vorsorge-rechner',
      en: 'https://healio.de/en/companies/pension-calculator',
    },
    robots: 'noindex, nofollow',
    schemaMarkup: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://healio.de/en/companies/pension-calculator#webpage',
      url: 'https://healio.de/en/companies/pension-calculator',
      name: 'Employer pension decision calculator 2026 | Healio',
      description: 'Model employer-funded pension contributions with 2026 contribution ceilings, social charges and a transparent capital projection.',
      inLanguage: 'en-US',
      isPartOf: { '@id': 'https://healio.de/#website' },
      about: { '@id': 'https://healio.de/#organization' },
    },
  },
  // Ratgeberartikel: eine Route je Inhaltsdatei, siehe ratgeberRoutes oben.
  ...ratgeberRoutes(),
  {
    path: '/zahnaerzte/praxis-checkliste',
    title: 'Praxis-Checkliste für Zahnarztpraxen | Healio',
    description: 'B2B-Arbeitsunterlage mit fünf Konzeptgrenzen für sachliche Patienteninformation in Zahnarztpraxen.',
    canonical: 'https://healio.de/zahnaerzte/praxis-checkliste',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/unternehmen/team-vorteil',
    title: 'Das Geschenk an Ihre Belegschaft, das Sie nichts kostet | Healio',
    description: 'Kostenloses E-Book für Arbeitgeber: Was in der gesetzlichen Krankenkasse Ihrer Mitarbeitenden bereitliegt und wie Sie es ihnen zugänglich machen, ohne Budget einzusetzen.',
    canonical: 'https://healio.de/unternehmen/team-vorteil',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/heilberufe-vorsorge/praxis-material',
    title: 'Wenn Patienten an den Kosten scheitern | Material für Praxen | Healio',
    description: 'Kostenloses E-Book für Praxen in Heilberufen: Was Sie zur Finanzierungsfrage sagen dürfen, ohne zu beraten, und wie Sie Therapieabbrüche aus Kostengründen seltener machen.',
    canonical: 'https://healio.de/heilberufe-vorsorge/praxis-material',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/zahnaerzte/praxis-material',
    title: 'Nach dem Heil- und Kostenplan wird es still | Material für Zahnarztpraxen | Healio',
    description: 'Kostenloses E-Book für Zahnarztpraxen zur wirtschaftlichen Aufklärung beim Eigenanteil, mit klarer Rollentrennung zwischen Praxis und Versicherungsberatung.',
    canonical: 'https://healio.de/zahnaerzte/praxis-material',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/konto-loeschen',
    title: 'Konto löschen | Healio',
    description: 'Löschung des Healio-App-Kontos beantragen.',
    canonical: 'https://healio.de/konto-loeschen',
    lang: 'de',
    robots: 'noindex, follow',
  },
  {
    path: '/app-bestaetigt',
    title: 'E-Mail-Adresse bestätigt | Healio',
    description: 'Die E-Mail-Adresse für die Healio App wurde bestätigt.',
    canonical: 'https://healio.de/app-bestaetigt',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/reset-password',
    title: 'Passwort zurücksetzen | Healio',
    description: 'Passwort für die Healio App zurücksetzen.',
    canonical: 'https://healio.de/reset-password',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/en/confirmation',
    title: 'Confirmation | Healio',
    description: 'Thank you for your enquiry to Healio.',
    canonical: 'https://healio.de/en/confirmation',
    lang: 'en',
    robots: 'noindex, nofollow',
  },
  // Meta-Zielseiten (19.10.2026): Anzeigenziele, nicht für die Suche.
  {
    path: '/check/naturheilkunde',
    title: 'Kurzcheck Osteopathie und Heilpraktiker | Healio',
    description: 'Prüfe in 45 Sekunden, was eine ambulante Zusatzversicherung bei Osteopathie und Heilpraktiker erstattet und wie dein Kassenbonus den Beitrag mitzahlen kann.',
    canonical: 'https://healio.de/check/naturheilkunde',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/naturheilkunde/danke',
    title: 'Deine Auswertung kommt | Healio',
    description: 'Bestätigung deiner Anfrage aus dem Healio Kurzcheck.',
    canonical: 'https://healio.de/check/naturheilkunde/danke',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/bonus',
    title: 'Bonus-Check: Wie viel zahlt deine Kasse mit? | Healio',
    description: 'Rechne nach, wie viel Zuschuss dein Kassenbonus für deinen Zusatzschutz bei Heilpraktiker und Osteopathie bringt.',
    canonical: 'https://healio.de/check/bonus',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/bonus/danke',
    title: 'Bitte bestätige deine E-Mail-Adresse | Healio',
    description: 'Bestätigung deiner Anfrage aus dem Healio Bonus-Check.',
    canonical: 'https://healio.de/check/bonus/danke',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/bonus/bestaetigt',
    title: 'Adresse bestätigen | Healio',
    description: 'Bestätigung deiner Adresse für die Auswertung aus dem Healio Bonus-Check.',
    canonical: 'https://healio.de/check/bonus/bestaetigt',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/bonus/abmelden',
    title: 'Abgemeldet | Healio',
    description: 'Abmeldung von den Mails zum Healio Bonus-Check.',
    canonical: 'https://healio.de/check/bonus/abmelden',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/schwangerschaft',
    title: 'Kurzcheck Vorsorge in der Schwangerschaft | Healio',
    description: 'Prüfe in 45 Sekunden, welcher Zusatzschutz Feinultraschall, Toxoplasmose und Streptokokken erstattet und wie viel dein Kassenbonus zum Beitrag beisteuert.',
    canonical: 'https://healio.de/check/schwangerschaft',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/check/schwangerschaft/danke',
    title: 'Deine Auswertung kommt | Healio',
    description: 'Bestätigung deiner Anfrage aus dem Healio Kurzcheck.',
    canonical: 'https://healio.de/check/schwangerschaft/danke',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Prüfseite des Antrags am Telefon mit Nita (09.11.2026): nie indexieren,
    // nicht in Sitemap oder llms.txt.
    path: '/antrag/pruefen',
    title: 'Antrag prüfen und bestätigen | Healio',
    description: 'Prüfe deinen Antrag auf den ambulanten Zusatzschutz und bestätige ihn.',
    canonical: 'https://healio.de/antrag/pruefen',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Antragsgespräch mit Nita (10.11.2026): nie indexieren, nicht in Sitemap oder llms.txt.
    path: '/antrag/aufnehmen',
    title: 'Antrag mit Nita aufnehmen | Healio',
    description: 'Nimm deinen Antrag auf den ambulanten Zusatzschutz im Gespräch mit Nita auf.',
    canonical: 'https://healio.de/antrag/aufnehmen',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Eigene Antragsmaske (12.11.2026): nie indexieren, nicht in Sitemap oder llms.txt.
    path: '/antrag/ambulant',
    title: 'Antrag ambulanter Zusatzschutz | Healio',
    description: 'Dein Antrag auf den ambulanten Zusatzschutz der SDK.',
    canonical: 'https://healio.de/antrag/ambulant',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Eigene Antragsmaske (12.11.2026): nie indexieren, nicht in Sitemap oder llms.txt.
    path: '/antrag/zahn',
    title: 'Antrag Zahnzusatzschutz | Healio',
    description: 'Dein Antrag auf den Zahnzusatzschutz.',
    canonical: 'https://healio.de/antrag/zahn',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Eigene Antragsmaske (12.11.2026): nie indexieren, nicht in Sitemap oder llms.txt.
    path: '/antrag/stationaer',
    title: 'Antrag Klinikschutz | Healio',
    description: 'Dein Antrag auf den Klinikschutz der SDK.',
    canonical: 'https://healio.de/antrag/stationaer',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    // Eigene Antragsmaske, zweites Zahn-Produkt UKV (12.11.2026): nie indexieren.
    path: '/antrag/zahn-ukv',
    title: 'Antrag Zahnzusatzschutz UKV | Healio',
    description: 'Dein Antrag auf den Zahnzusatzschutz ZahnPRIVAT.',
    canonical: 'https://healio.de/antrag/zahn-ukv',
    lang: 'de',
    robots: 'noindex, nofollow',
  },
  {
    path: '/tiktok',
    title: 'Healio auf TikTok | Healio',
    description: 'Alle Healio-Links aus der TikTok-Bio auf einen Blick.',
    canonical: 'https://healio.de/tiktok',
    lang: 'de',
    robots: 'noindex, follow',
  },
  {
    path: '/en/tiktok',
    title: 'Healio on TikTok | Healio',
    description: 'All Healio links from the TikTok bio at a glance.',
    canonical: 'https://healio.de/en/tiktok',
    lang: 'en',
    robots: 'noindex, follow',
  },
  {
    path: '/instagram',
    title: 'Healio auf Instagram | Healio',
    description: 'Alle Healio-Links aus der Instagram-Bio auf einen Blick.',
    canonical: 'https://healio.de/instagram',
    lang: 'de',
    robots: 'noindex, follow',
  },
  {
    path: '/en/instagram',
    title: 'Healio on Instagram | Healio',
    description: 'All Healio links from the Instagram bio at a glance.',
    canonical: 'https://healio.de/en/instagram',
    lang: 'en',
    robots: 'noindex, follow',
  },
];

// Der geprüfte CMS-Cache ist auch für die Blog-Metadaten die Quelle. Ältere
// manuelle SEO-Titel dürfen WebPage-Schema und sichtbaren Artikel nicht trennen.
function readBlogSnapshot() {
  try {
    return readFileSync(new URL('../public/data/blog-articles-cache.json', import.meta.url), 'utf8');
  } catch (error) {
    throw new Error(
      'BAU ABGEBROCHEN: Der Blog-Schnappschuss public/data/blog-articles-cache.json fehlt '
      + `(${error.code || error.message}). Ohne ihn entstehen keine Blogrouten und kein Ersatz bei `
      + 'Ausfall der Content-API. Wiederherstellen aus Git oder `npm run sync:blog-cache` ausführen.',
    );
  }
}
const blogMetadata = new Map(
  JSON.parse(readBlogSnapshot())
    .map(applyBlogEditorialFixes)
    .map((article) => [article.slug, article]),
);
for (const route of seoRoutes) {
  const slug = route.path.match(/^\/blog\/([^/]+)$/)?.[1];
  const article = blogMetadata.get(slug);
  if (!article) continue;
  route.title = article.title;
  route.description = article.meta_description;
}
