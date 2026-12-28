import React, { useEffect, useMemo, useRef, useState } from 'react';
import MobileSwipeRow from '@/components/ui/MobileSwipeRow';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { createFAQSchema } from '@/lib/createSchemaMarkup';
import ZinseszinsRechner from '@/components/sections/altersvorsorge/ZinseszinsRechner';
import ZulagenRechner from '@/components/sections/altersvorsorge/ZulagenRechner';
import AltersvorsorgeWebinarForm from '@/components/sections/altersvorsorge/AltersvorsorgeWebinarForm';
import AltersvorsorgeHero from '@/components/sections/altersvorsorge/AltersvorsorgeHero';
import AltersvorsorgeBegleitung from '@/components/sections/altersvorsorge/AltersvorsorgeBegleitung';
import AltersvorsorgeZuschussCheck from '@/components/sections/altersvorsorge/AltersvorsorgeZuschussCheck';
import AltersvorsorgeVormerkung from '@/components/sections/altersvorsorge/AltersvorsorgeVormerkung';
import { readArtikelCheckState } from '@/lib/altersvorsorgeArtikelCheck';
import { getAltersvorsorgeArticleSource, trackAltersvorsorgeFunnel } from '@/lib/altersvorsorgeAnalytics';
import { formatEuroDE } from '@/lib/altersvorsorgeZulagen';
import {
  CANONICAL_URL,
  FUER_WERTE,
  getVariante,
  weiche,
  beispiele,
  neuerungen,
  fuerWenEs,
  einstiege,
  faq,
  fussHinweis,
} from '@/content/altersvorsorgedepotContent';
import { EINGAENGE } from '@/content/altersvorsorgeZielgruppen/gemeinsam';
import AltersvorsorgeIllustration from '@/components/sections/altersvorsorge/AltersvorsorgeIllustration';
import FriendlyIcon from '@/components/ui/FriendlyIcon';
import { EINGANG_MOTIVE } from '@/lib/altersvorsorgeBildmotive';

const scrollToId = (id) => {
  if (typeof document === 'undefined') return;
  const element = document.getElementById(id);
  if (element) element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};

/**
 * Landingpage /altersvorsorgedepot. Aufbau nach Eisert (Q23): Eyebrow, H1
 * mit Ergebnis, Unterzeile, Angebotskarte, Weiche (Riester vorhanden, neu
 * anfangen, Zinseszins), Rechner ohne Anmeldung, Zinseszinsrechner,
 * Zuschuss-Check (Ziel der Seite: der Termin), was sich ändert,
 * Webinar-Anmeldung als weicher Weg, Begleitung durch Healio, FAQ.
 * Reihenfolge und Texte siehe
 * Healio/Altersvorsorgedepot-Funnel/LANDINGPAGE-TEXT.md.
 *
 * Healio ist der Absender. Der Hero nutzt das vorhandene Markenrelief der
 * Unternehmensseite, darunter bleibt die vollständige Zulagenkarte erhalten.
 *
 * ?fuer= tauscht nur Eyebrow, H1, Unterzeile, Fußnote, die Kachelreihenfolge
 * der Angebotskarte und die Rechner-Voreinstellung. Ein unbekannter oder
 * fehlender Wert zeigt die Standardvariante.
 */
// Trennt „25 EUR im Monat von ihr.“ in den großen Betrag und die kleine Erläuterung,
// damit die Zahl in der Beispielkarte sofort ins Auge fällt.
function splitBetrag(text) {
  const match = /^([\d.,]+\s*EUR)\s*(.*)$/.exec(text || '');
  if (!match) return { betrag: text, rest: '' };
  return { betrag: match[1], rest: match[2].replace(/\.$/, '') };
}

const AltersvorsorgedepotPage = () => {
  const { state, hash } = useLocation();
  const [searchParams] = useSearchParams();
  const fuerRoh = searchParams.get('fuer');
  const fuerParam = FUER_WERTE.includes(fuerRoh) ? fuerRoh : null;
  const variante = useMemo(() => getVariante(fuerParam), [fuerParam]);

  const artikelCheck = useMemo(() => {
    const snapshot = readArtikelCheckState(state);
    return getAltersvorsorgeArticleSource(snapshot?.slug) ? snapshot : null;
  }, [state]);
  const [rechnerWert, setRechnerWert] = useState(() => ({ ...variante.voreinstellung, ...(artikelCheck?.value || {}) }));
  const sourceArticleSlug = getAltersvorsorgeArticleSource(artikelCheck?.slug);
  const artikelDirektVormerken = Boolean(sourceArticleSlug && state?.altersvorsorgeVormerkung === true);
  const direktVormerken = artikelDirektVormerken || hash === '#altersvorsorge-vormerkung';
  const [vormerkungAnfrage, setVormerkungAnfrage] = useState(direktVormerken ? 1 : 0);
  const calculatorStarted = useRef(false);
  const formOpened = useRef(false);
  const updateRechner = (value) => {
    if (!calculatorStarted.current) calculatorStarted.current = trackAltersvorsorgeFunnel('calculator_start', 'landing_calculator');
    setRechnerWert(value);
  };
  const vormerken = (placement) => {
    if (!formOpened.current) formOpened.current = trackAltersvorsorgeFunnel('form_open', placement);
    setVormerkungAnfrage((number) => number + 1);
  };
  useEffect(() => {
    if (!direktVormerken) return;
    setVormerkungAnfrage((number) => number || 1);
    if (!formOpened.current) formOpened.current = trackAltersvorsorgeFunnel('form_open', artikelDirektVormerken ? 'article_calculator' : 'inline_form');
  }, [direktVormerken, artikelDirektVormerken]);
  useEffect(() => {
    if (vormerkungAnfrage > 0) scrollToId('altersvorsorge-vormerkung');
  }, [vormerkungAnfrage]);
  // "Lieber anrufen lassen" im Zuschuss-Check bereitet den Rückruf im Formular vor.
  const formRef = useRef(null);

  return (
    <>
      <SEOHead
        title="Altersvorsorgedepot 2027: Zulage berechnen | Healio"
        description="Bis zu 540 EUR Grundzulage im Jahr, bis zu 300 EUR je zugeordnetem zulagenberechtigten Kind. Rechne in einer Minute aus, wie viel Staatszuschuss beim neuen Altersvorsorgedepot für Selbstständige und Familien drin ist."
        canonicalUrl={CANONICAL_URL}
        ogImageAlt="Healio Altersvorsorgedepot: Zulagen-Rechner"
        schemaMarkup={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${CANONICAL_URL}#webpage`,
              url: CANONICAL_URL,
              name: 'Altersvorsorgedepot 2027: Zulage berechnen',
              description: 'Bis zu 540 EUR Grundzulage im Jahr, bis zu 300 EUR je zugeordnetem zulagenberechtigten Kind. Der Zulagen-Rechner für das neue Altersvorsorgedepot ab 2027.',
              inLanguage: 'de-DE',
              isPartOf: { '@id': 'https://healio.de/#website' },
              about: { '@id': 'https://healio.de/#organization' },
            },
            createFAQSchema(faq),
          ],
        }}
      />

      <main className="min-h-screen bg-[#f4faf7] text-slate-700">
        <AltersvorsorgeHero
          variante={variante}
          onRechner={() => scrollToId('rechner')}
          onCheck={() => scrollToId('zuschuss-check')}
        />

        {/* Weiche: Riester vorhanden, neu anfangen oder erst den Zinseszins sehen */}
        <section className="healio-container px-4 pb-2 pt-8 sm:px-6 lg:px-8" aria-labelledby="altersvorsorge-weiche-heading" data-altersvorsorge-weiche>
          <div className="mx-auto max-w-5xl">
            <h2 id="altersvorsorge-weiche-heading" className="text-center font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{weiche.ueberschrift}</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-3 md:gap-5">
              {weiche.karten.map((karte) => {
                const inhalt = (
                  <>
                    <FriendlyIcon kind={karte.motiv.kind} tone={karte.motiv.tone} size="md" className="shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-display text-lg font-extrabold leading-snug text-slate-950">{karte.titel}</span>
                      <span className="mt-1 hidden text-base leading-6 text-slate-600 md:block">{karte.text}</span>
                      <span className="mt-2 inline-flex items-center gap-1.5 text-base font-semibold text-[#076046] md:mt-auto md:pt-3">
                        {karte.knopf}<ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </>
                );
                const klasse = 'group flex w-full items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-4 text-left shadow-sm transition hover:border-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 md:h-full md:flex-col md:items-start md:p-6';
                return karte.to
                  ? <Link key={karte.key} to={karte.to} className={klasse}>{inhalt}</Link>
                  : <button key={karte.key} type="button" onClick={() => scrollToId(karte.ziel)} className={klasse}>{inhalt}</button>;
              })}
            </div>
          </div>
        </section>

        {/* Abschnitt 2: Drei Beispielkarten */}
        <section className="healio-container px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {beispiele.ueberschrift}
            </h2>
            <MobileSwipeRow
              label={beispiele.ueberschrift}
              className="mt-8"
              desktopClassName="md:grid md:grid-cols-3 md:gap-5"
              itemClassName="flex"
            >
              {beispiele.karten.map((karte) => (
                <article key={karte.titel} className="h-full w-full rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                  <p className="font-display text-base font-bold text-slate-950">{karte.titel}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-base uppercase tracking-wide text-slate-500">Eigenbeitrag</p>
                      <p className="font-display text-2xl font-extrabold leading-tight text-slate-800 sm:text-3xl">{splitBetrag(karte.eigenbeitrag).betrag}</p>
                      <p className="text-base leading-5 text-slate-500">{splitBetrag(karte.eigenbeitrag).rest}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <div className="text-right">
                      <p className="text-base uppercase tracking-wide text-slate-500">Zulage</p>
                      <p className="font-display text-2xl font-extrabold leading-tight text-[#076046] sm:text-3xl">{splitBetrag(karte.zulage).betrag}</p>
                      <p className="text-base leading-5 text-slate-500">{splitBetrag(karte.zulage).rest}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-7 text-slate-600">{karte.detail}</p>
                </article>
              ))}
            </MobileSwipeRow>
            <p className="mt-6 text-base leading-relaxed text-slate-500">{beispiele.kleingedruckt}</p>
          </div>
        </section>

        {/* Abschnitt 3: Rechner ohne Anmeldung */}
        <section className="healio-container bg-white px-4 py-14 sm:px-6 lg:px-8">
          <ZulagenRechner
            value={rechnerWert}
            onChange={updateRechner}
            onCheck={() => vormerken('landing_calculator')}
            onWebinar={() => scrollToId('webinar')}
            vormerkung={vormerkungAnfrage > 0 ? <AltersvorsorgeVormerkung value={rechnerWert} requestNumber={vormerkungAnfrage} sourceArticleSlug={sourceArticleSlug} /> : null}
          />
        </section>

        {/* Abschnitt 3b: Zinseszins mit drei Annahmen, ohne Anmeldung (Franks Auftrag 28.12.2026) */}
        <section className="healio-container px-4 py-14 sm:px-6 lg:px-8">
          <ZinseszinsRechner startAlter={fuerParam === 'einsteiger' ? 22 : 41} startBeitrag={fuerParam === 'einsteiger' ? 30 : 100} />
        </section>

        {/* Abschnitt 3a: Zuschuss-Check, Ziel der Seite (Anker #zuschuss-check) */}
        {artikelCheck && (
          <div data-artikel-check-uebernahme className="mx-auto mt-6 max-w-5xl px-4 sm:px-6">
            <p className="rounded-2xl border border-emerald-200 bg-white p-5 text-base leading-7 text-slate-700">
              Deine Beispielrechnung ist übernommen: {formatEuroDE(rechnerWert.monatsbeitrag)} Monatsbeitrag und {rechnerWert.kinder === 1 ? '1 berücksichtigtes Kind' : `${rechnerWert.kinder} berücksichtigte Kinder`}. Die persönliche Berechtigung und Kinderzuordnung klären wir im Zuschuss-Check.
            </p>
          </div>
        )}
        <AltersvorsorgeZuschussCheck rechnerWert={rechnerWert} onVormerken={() => vormerken('landing_steps')} />

        {/* Abschnitt 5: Das ist neu */}
        <section className="healio-container bg-white px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {neuerungen.ueberschrift}
            </h2>
            <MobileSwipeRow
              label={neuerungen.ueberschrift}
              className="mt-8"
              desktopClassName="md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-3"
              itemClassName="flex"
            >
              {neuerungen.punkte.map((punkt) => (
                <div key={punkt.titel} className="h-full w-full rounded-2xl border border-slate-100 bg-[#f4faf7] p-5">
                  <p className="font-display text-base font-extrabold leading-snug text-slate-950">{punkt.titel}</p>
                  <p className="mt-2 text-base leading-7 text-slate-600">{punkt.text}</p>
                </div>
              ))}
            </MobileSwipeRow>
          </div>
        </section>

        {/* Abschnitt 6: Für wen es passt und für wen nicht */}
        <section className="healio-container px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-white p-6">
              <h2 className="font-display text-lg font-extrabold text-slate-950">{fuerWenEs.passtTitel}</h2>
              <ul className="mt-4 space-y-3">
                {fuerWenEs.passtItems.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7 text-slate-700">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#076046]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="font-display text-lg font-extrabold text-slate-950">{fuerWenEs.passtNichtTitel}</h2>
              <ul className="mt-4 space-y-3">
                {fuerWenEs.passtNichtItems.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7 text-slate-600">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Abschnitt 6a: Einstiege je Zielgruppe und Anlass */}
        <section className="healio-container px-4 pb-14 pt-2 sm:px-6 lg:px-8" aria-labelledby="altersvorsorge-einstiege-heading">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-3xl text-center">
              <h2 id="altersvorsorge-einstiege-heading" className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{einstiege.ueberschrift}</h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{einstiege.intro}</p>
            </div>
            <MobileSwipeRow
              label={einstiege.ueberschrift}
              className="mt-8"
              desktopClassName="md:grid md:grid-cols-2 md:gap-4 lg:grid-cols-3"
              itemClassName="flex"
            >
              {EINGAENGE.map((eingang) => (
                <Link
                  key={eingang.slug}
                  to={eingang.path}
                  className="group flex h-full w-full items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:border-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
                >
                  {(() => { const m = EINGANG_MOTIVE[eingang.slug]; return m ? <FriendlyIcon kind={m.kind} tone={m.ton} size="md" className="shrink-0" /> : <AltersvorsorgeIllustration kind={eingang.motiv} className="h-14 w-14 shrink-0" />; })()}
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-extrabold leading-snug text-slate-950">{eingang.label}</span>
                    <span className="mt-1 block text-base leading-6 text-slate-600">{eingang.kurz}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[#076046] transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              ))}
            </MobileSwipeRow>
          </div>
        </section>

        {/* Abschnitt 8: Webinar-Anmeldung + Fahrplan, der weiche Weg ("Noch nicht so weit?") */}
        <section className="healio-container px-4 py-14 sm:px-6 lg:px-8">
          <AltersvorsorgeWebinarForm ref={formRef} rechnerWert={rechnerWert} segment={fuerParam} />
        </section>

        {/* Abschnitt 9: Wer dich begleitet. Healio als Absender, zwei Rollenkarten.
            Porträts nur, wenn werDahinter.team gefüllt ist (siehe Content). */}
        <section className="healio-container bg-white px-4 py-14 sm:px-6 lg:px-8">
          <AltersvorsorgeBegleitung />
        </section>

        {/* Abschnitt 10: Häufige Fragen */}
        <section className="healio-container px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="altersvorsorge-faq-heading">
          <div className="mx-auto max-w-3xl">
            <h2 id="altersvorsorge-faq-heading" className="text-center font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Häufige Fragen
            </h2>
            <Accordion type="single" collapsible className="mt-8">
              {faq.map((item, index) => (
                <AccordionItem key={item.question} value={`altersvorsorge-faq-${index}`}>
                  <AccordionTrigger className="text-left font-display text-base font-bold text-slate-950">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-base leading-7">{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Abschnitt 11: Fuß-Hinweis */}
        <section className="healio-container px-4 pb-16 pt-2 sm:px-6 lg:px-8">
          <p className="mx-auto max-w-3xl text-center text-base leading-relaxed text-slate-500">{fussHinweis}</p>
        </section>
        <section className="mx-auto max-w-5xl px-6 pb-16 text-center">
          <h2 className="font-display text-2xl font-extrabold text-slate-950">Du möchtest ein Thema genauer verstehen?</h2>
          <p className="mt-4 text-lg leading-8 text-slate-600">Unsere Ratgeber erklären Förderung, Riester-Wechsel, Kinderzulage, Kosten und Auszahlung mit konkreten Beispielen.</p>
          <Link to="/ratgeber/altersvorsorgedepot" className="mt-6 inline-flex min-h-12 items-center rounded-full border border-emerald-700 px-6 py-3 font-semibold text-emerald-800">Altersvorsorge-Ratgeber lesen</Link>
        </section>
      </main>
    </>
  );
};

export default AltersvorsorgedepotPage;
