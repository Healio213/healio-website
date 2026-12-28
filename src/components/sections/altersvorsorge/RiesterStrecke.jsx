import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import FriendlyIcon from '@/components/ui/FriendlyIcon';
import { formatEuroDE } from '@/lib/altersvorsorgeZulagen';
import { trackAltersvorsorgeFunnel } from '@/lib/altersvorsorgeAnalytics';
import { berechneSzenarien, rundeModell } from '@/lib/altersvorsorgeVerlauf';
import {
  GUTHABEN_MAX, STATUS, VERTRAGSARTEN, WUENSCHE, beschreibeRiesterStand, ordneRiesterEin,
} from '@/lib/altersvorsorgeRiesterStand';
import AltersvorsorgeTermin from './AltersvorsorgeTermin';
import AltersvorsorgeVormerkung from './AltersvorsorgeVormerkung';
import ModellHinweis from './ModellHinweis';

const START = { status: null, vertragsart: null, monatsbeitrag: 60, guthaben: '', alter: 41, kinder: 0, wunsch: null };
const SCHRITTE = 5;
const KNOPF_HELL = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700';
const KNOPF_GRUEN = 'inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#25c990] px-6 py-4 text-center font-display text-base font-extrabold text-[#07111f] transition hover:bg-[#5ee0b1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700';

const Auswahl = ({ optionen, wert, onWaehle }) => (
  <div className="grid gap-3">
    {optionen.map((option) => (
      <button
        key={option.key}
        type="button"
        aria-pressed={wert === option.key}
        onClick={() => onWaehle(option.key)}
        className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4 text-left text-base font-semibold leading-6 text-slate-950 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${wert === option.key ? 'border-[#087654] bg-[#e9f8f1]' : 'border-slate-200 bg-white hover:border-emerald-300'}`}
      >
        <span>{option.label}</span>
        <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${wert === option.key ? 'border-[#087654] bg-[#087654] text-white' : 'border-slate-300'}`}>
          {wert === option.key && <Check className="h-4 w-4" strokeWidth={3} />}
        </span>
      </button>
    ))}
  </div>
);

const Zaehler = ({ label, hinweis, wert, min, max, onChange, einheit }) => {
  const labelId = useId();
  const rund = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-30';
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 flex-1 basis-40">
        <p id={labelId} className="font-bold text-slate-950">{label}</p>
        {hinweis && <p className="mt-1 text-base leading-6 text-slate-600">{hinweis}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={rund} disabled={wert <= min} aria-label={`${einheit} verringern`} onClick={() => onChange(wert - 1)}><Minus className="h-4 w-4" /></button>
        <span role="status" aria-labelledby={labelId} className="w-10 text-center font-display text-2xl font-extrabold text-slate-950">{wert}</span>
        <button type="button" className={rund} disabled={wert >= max} aria-label={`${einheit} erhöhen`} onClick={() => onChange(wert + 1)}><Plus className="h-4 w-4" /></button>
      </div>
    </div>
  );
};

const Regler = ({ id, label, wert, anzeige, min, max, step, onChange, hinweis }) => (
  <div>
    <label htmlFor={id} className="flex flex-wrap items-baseline justify-between gap-2 font-bold text-slate-950">
      <span>{label}</span>
      <span className="whitespace-nowrap font-display text-2xl font-extrabold text-[#076046]">{anzeige}</span>
    </label>
    <input id={id} type="range" min={min} max={max} step={step} value={wert} aria-valuetext={anzeige} onChange={(event) => onChange(Number(event.target.value))} className="mt-2 min-h-11 w-full cursor-pointer accent-[#087654] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700" />
    {hinweis && <p className="text-base leading-6 text-slate-600">{hinweis}</p>}
  </div>
);

const Ergebnis = ({ angaben, guthaben, onNeu, herkunft, ueberschriftRef }) => {
  const [anfrage, setAnfrage] = useState(0);
  const stand = useMemo(() => ordneRiesterEin({ ...angaben, guthaben }), [angaben, guthaben]);
  const szenarien = useMemo(
    () => berechneSzenarien({ monatsbeitrag: angaben.monatsbeitrag, alter: angaben.alter, startguthaben: guthaben }),
    [angaben.monatsbeitrag, angaben.alter, guthaben],
  );
  const zusatz = useMemo(() => beschreibeRiesterStand({ ...angaben, guthaben }), [angaben, guthaben]);
  const vormerken = () => {
    trackAltersvorsorgeFunnel('form_open', 'riester_strecke');
    setAnfrage((nummer) => nummer + 1);
  };
  useEffect(() => {
    if (anfrage > 0) document.getElementById('altersvorsorge-vormerkung')?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [anfrage]);

  return (
    <div data-riester-ergebnis>
      <p className="text-base font-semibold text-[#087654]">Dein Stand heute</p>
      <h3 ref={ueberschriftRef} tabIndex={-1} className="mt-1 font-display text-2xl font-extrabold leading-tight text-slate-950 focus:outline-none sm:text-3xl">{stand.vergleich.titel}</h3>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <dt className="text-base leading-6 text-slate-600">Riester, höchstens im Jahr</dt>
          <dd className="mt-1 font-display text-3xl font-extrabold text-slate-800">{formatEuroDE(stand.altHoechstens)}</dd>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-[#e9f8f1] p-5">
          <dt className="text-base leading-6 text-slate-700">Neue Zulage bei {formatEuroDE(angaben.monatsbeitrag)} im Monat</dt>
          <dd className="mt-1 font-display text-3xl font-extrabold text-[#076046]">{formatEuroDE(stand.neu.zulageJahr)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-base leading-7 text-slate-700">{stand.vergleich.text}</p>

      <h4 className="mt-8 font-display text-xl font-extrabold text-slate-950">Was bis 67 daraus werden kann</h4>
      <p className="mt-2 text-base leading-7 text-slate-600">
        {guthaben > 0 ? `Wenn du ${formatEuroDE(guthaben)} überträgst und ${formatEuroDE(angaben.monatsbeitrag)} im Monat weitersparst.` : `Wenn du ${formatEuroDE(angaben.monatsbeitrag)} im Monat sparst. Dein heutiges Guthaben käme noch dazu.`}
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3 sm:gap-4">
        {szenarien.map((szenario) => (
          <li key={szenario.key} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-col sm:justify-center sm:gap-1 sm:py-4 sm:text-center">
            <span className="block text-base leading-5 text-slate-600">{szenario.label}</span>
            <span className="block whitespace-nowrap font-display text-xl font-extrabold text-slate-950 sm:text-2xl">{formatEuroDE(rundeModell(szenario.ende.gesamt))}</span>
          </li>
        ))}
      </ul>

      <h4 className="mt-8 font-display text-xl font-extrabold text-slate-950">Worauf es bei dir ankommt</h4>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {stand.punkte.map((punkt) => (
          <li key={punkt.titel} className="rounded-2xl border border-slate-200 bg-white p-5 sm:[&:last-child:nth-child(odd)]:col-span-2">
            <p className="font-display text-lg font-extrabold leading-snug text-slate-950">{punkt.titel}</p>
            <p className="mt-1 text-base leading-7 text-slate-600">{punkt.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-[1.75rem] bg-gradient-to-br from-[#061a26] via-[#064b3d] to-[#03362f] p-6 text-white sm:p-8">
        <div className="flex items-start gap-4">
          <FriendlyIcon kind="advisor" tone="mint" size="md" className="hidden shrink-0 sm:inline-flex" />
          <div>
            <h4 className="font-display text-xl font-extrabold leading-snug sm:text-2xl">Behalten, ruhen lassen oder wechseln?</h4>
            <p className="mt-2 text-base leading-7 text-white/90">Das sehen wir, wenn dein Vertrag daneben liegt. Leg dir für den Termin deine letzte Jahresmitteilung und die Zulagenbescheinigung bereit. Per Video oder Telefon, unverbindlich.</p>
            <p className="mt-3 text-base font-semibold leading-7 text-[#8ee7ca]">Nicht kündigen, erst prüfen. Der Wechsel ins neue Fördersystem ist endgültig und gilt für alle deine Riesterverträge.</p>
          </div>
        </div>
        <AltersvorsorgeTermin placement="riester_strecke" dunkel className="mt-6">
          <button type="button" onClick={vormerken} className="inline-flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-white/60 px-6 py-3 text-center font-display text-base font-extrabold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8ee7ca] sm:w-auto">
            Angaben vorab schicken
          </button>
        </AltersvorsorgeTermin>
      </div>

      {anfrage > 0 && (
        <AltersvorsorgeVormerkung
          value={{ monatsbeitrag: angaben.monatsbeitrag, kinder: angaben.kinder, unter25: angaben.alter < 25, selbststaendig: false, riester: true }}
          requestNumber={anfrage}
          herkunft={herkunft}
          zusatz={zusatz}
          texte={{
            ueberschrift: 'Schick uns deine Angaben vorab',
            intro: 'Dann sind wir im Gespräch vorbereitet. Das geht mit an Healio:',
            knopf: 'Angaben an Healio schicken',
          }}
        />
      )}

      <ModellHinweis mitGuthaben={guthaben > 0} className="mt-6" />
      <p className="mt-3 text-base leading-7 text-slate-600">Die Zulagen gelten für unmittelbar Förderberechtigte und ein volles Beitragsjahr. Riester zahlt 175 EUR Grundzulage und je Kind 185 oder 300 EUR, je nach Geburtsjahr. Gerechnet sind 300 EUR je Kind. Das ist eine erste Einordnung und keine Prüfung deines Vertrags.</p>
      <button type="button" onClick={onNeu} className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[#076046] underline decoration-emerald-300 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />Angaben ändern
      </button>
    </div>
  );
};

/**
 * Strecke für Menschen mit Riestervertrag: fünf kurze Fragen, danach Stand,
 * Modellrechnung und Termin. Ohne Anmeldung. Die Antworten bleiben im Browser,
 * bis jemand sie ausdrücklich an Healio schickt.
 */
const RiesterStrecke = ({ id = 'rechner', herkunft = null, start = null }) => {
  const feldId = useId();
  const [angaben, setAngaben] = useState(() => ({ ...START, ...(start ? { monatsbeitrag: start.monatsbeitrag, kinder: start.kinder } : {}) }));
  const [schritt, setSchritt] = useState(1);
  const frageRef = useRef(null);
  const gestartet = useRef(false);
  const bewegt = useRef(false);

  useEffect(() => {
    if (!bewegt.current || !frageRef.current) return;
    frageRef.current.focus({ preventScroll: true });
    const oben = frageRef.current.getBoundingClientRect().top;
    if (oben < 90 || oben > window.innerHeight * 0.6) {
      document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }, [schritt, id]);

  const setze = (patch) => {
    if (!gestartet.current) gestartet.current = trackAltersvorsorgeFunnel('calculator_start', 'riester_strecke');
    setAngaben((vorher) => ({ ...vorher, ...patch }));
  };
  const gehe = (nummer) => { bewegt.current = true; setSchritt(nummer); };
  const waehle = (feld) => (key) => { setze({ [feld]: key }); gehe(schritt + 1); };

  const guthaben = Math.min(GUTHABEN_MAX, Math.max(0, Math.round(Number(String(angaben.guthaben).replace(/\./g, '').replace(',', '.')) || 0)));
  const fertig = schritt > SCHRITTE;

  const frage = {
    1: 'Hast du noch einen Riestervertrag?',
    2: 'Was für ein Vertrag ist es?',
    3: angaben.status === 'ruht' ? 'Was möchtest du künftig im Monat zurücklegen?' : 'Was zahlst du heute, und was ist schon drin?',
    4: 'Wie alt bist du, und hast du Kinder?',
    5: 'Was ist dir fürs Alter wichtiger?',
  }[schritt];

  return (
    <section id={id} data-riester-strecke className="scroll-mt-24" aria-labelledby={`${id}-heading`}>
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 id={`${id}-heading`} className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Wo stehst du mit deinem Riestervertrag?</h2>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Fünf kurze Fragen. Danach siehst du alte und neue Zulage nebeneinander und weißt, was für einen Wechsel spricht und was dagegen.</p>
        </div>

        <div className="mt-8 rounded-[1.75rem] border border-emerald-100 bg-white p-5 shadow-[0_18px_50px_rgba(7,17,31,0.07)] sm:p-8">
          {fertig ? (
            <Ergebnis angaben={angaben} guthaben={guthaben} onNeu={() => gehe(1)} herkunft={herkunft} ueberschriftRef={frageRef} />
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div aria-hidden="true" className="flex flex-1 gap-1.5">
                  {Array.from({ length: SCHRITTE }, (_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index < schritt ? 'bg-[#25c990]' : 'bg-slate-200'}`} />)}
                </div>
                <p className="shrink-0 text-base font-semibold text-slate-600">Frage {schritt} von {SCHRITTE}</p>
              </div>
              <h3 ref={frageRef} tabIndex={-1} className="mt-6 font-display text-xl font-extrabold leading-snug text-slate-950 focus:outline-none sm:text-2xl">{frage}</h3>

              <div className="mt-5">
                {schritt === 1 && <Auswahl optionen={STATUS} wert={angaben.status} onWaehle={waehle('status')} />}
                {schritt === 2 && <Auswahl optionen={VERTRAGSARTEN} wert={angaben.vertragsart} onWaehle={waehle('vertragsart')} />}
                {schritt === 3 && (
                  <div className="space-y-7">
                    <Regler id={`${feldId}-beitrag`} label="Beitrag im Monat" wert={angaben.monatsbeitrag} anzeige={formatEuroDE(angaben.monatsbeitrag)} min={5} max={150} step={5} onChange={(monatsbeitrag) => setze({ monatsbeitrag })} hinweis="Zahlst du mehr als 150 EUR, lass den Regler rechts. Die Grundzulage steigt danach nicht weiter." />
                    <div>
                      <label htmlFor={`${feldId}-guthaben`} className="font-bold text-slate-950">Guthaben im Vertrag, ungefähr</label>
                      <div className="relative mt-2">
                        <input id={`${feldId}-guthaben`} type="text" inputMode="numeric" autoComplete="off" maxLength={9} value={angaben.guthaben} onChange={(event) => setze({ guthaben: event.target.value.replace(/[^\d.]/g, '') })} aria-describedby={`${feldId}-guthaben-hinweis`} className="min-h-14 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 text-lg font-semibold text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-base font-semibold text-slate-500">EUR</span>
                      </div>
                      <p id={`${feldId}-guthaben-hinweis`} className="mt-2 text-base leading-6 text-slate-600">Steht in deiner letzten Jahresmitteilung. Du kannst das Feld auch frei lassen.</p>
                    </div>
                  </div>
                )}
                {schritt === 4 && (
                  <div className="space-y-7">
                    <Regler id={`${feldId}-alter`} label="Dein Alter" wert={angaben.alter} anzeige={`${angaben.alter} Jahre`} min={18} max={66} step={1} onChange={(alter) => setze({ alter })} />
                    <Zaehler label="Kinder, für die du Kindergeld bekommst" hinweis="Die Kinderzulage geht nur an einen Elternteil." wert={angaben.kinder} min={0} max={6} einheit="Kinderzahl" onChange={(kinder) => setze({ kinder })} />
                  </div>
                )}
                {schritt === 5 && <Auswahl optionen={WUENSCHE} wert={angaben.wunsch} onWaehle={waehle('wunsch')} />}
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                {schritt > 1 ? (
                  <button type="button" onClick={() => gehe(schritt - 1)} className={KNOPF_HELL}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Zurück</button>
                ) : (
                  <p className="text-base leading-6 text-slate-600">Ohne Anmeldung. Deine Antworten bleiben auf deinem Gerät.</p>
                )}
                {(schritt === 3 || schritt === 4) && (
                  <button type="button" onClick={() => { setze({}); gehe(schritt + 1); }} className={KNOPF_GRUEN}>Weiter<ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default RiesterStrecke;
