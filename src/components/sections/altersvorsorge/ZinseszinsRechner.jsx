import React, { useId, useMemo, useRef, useState } from 'react';
import { formatEuroDE } from '@/lib/altersvorsorgeZulagen';
import { trackAltersvorsorgeFunnel } from '@/lib/altersvorsorgeAnalytics';
import { RENTENALTER, SZENARIEN, berechneSzenarien, berechneVerlauf, rundeModell } from '@/lib/altersvorsorgeVerlauf';
import AltersvorsorgeTermin from './AltersvorsorgeTermin';
import ModellHinweis from './ModellHinweis';

const MIN_ALTER = 18;
const MAX_ALTER = 60;

// Reihenfolge von unten nach oben. Farben auf Unterscheidbarkeit geprüft
// (auch bei Farbfehlsichtigkeit), dazu Legende mit Werten und Tabelle.
const TEILE = [
  { key: 'eigenbeitraege', label: 'Von dir', farbe: '#1c6bb0' },
  { key: 'zulagen', label: 'Zulage vom Staat', farbe: '#12a071' },
  { key: 'ertrag', label: 'Wertzuwachs', farbe: '#cf7d00' },
];

const modell = (wert) => formatEuroDE(rundeModell(wert));

const schoenesMaximum = (wert) => {
  const stufe = 10 ** Math.floor(Math.log10(Math.max(wert, 1)));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((faktor) => faktor * stufe).find((grenze) => grenze >= wert) || wert;
};

const Regler = ({ id, label, wert, anzeige, min, max, step, onChange }) => (
  <div className="min-w-0">
    <label htmlFor={id} className="flex flex-wrap items-baseline justify-between gap-2 font-bold text-slate-950">
      <span>{label}</span>
      <span className="whitespace-nowrap font-display text-2xl font-extrabold text-[#076046]">{anzeige}</span>
    </label>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={wert}
      onChange={(event) => onChange(Number(event.target.value))}
      aria-valuetext={anzeige}
      className="mt-2 min-h-11 w-full cursor-pointer accent-[#087654] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    />
  </div>
);

const Diagramm = ({ punkte, maximum }) => {
  const flaeche = useRef(null);
  const [auswahl, setAuswahl] = useState(null);
  const letzter = punkte.length - 1;
  const index = auswahl === null ? letzter : Math.min(auswahl, letzter);
  const punkt = punkte[index];
  const x = (i) => (i / letzter) * 100;
  const y = (wert) => 100 - (wert / maximum) * 100;

  const grenzen = [punkte.map(() => 0)];
  TEILE.forEach(({ key }) => {
    const unten = grenzen[grenzen.length - 1];
    grenzen.push(punkte.map((eintrag, i) => unten[i] + Math.max(0, eintrag[key])));
  });

  const waehle = (event) => {
    const rahmen = flaeche.current.getBoundingClientRect();
    const anteil = Math.min(1, Math.max(0, (event.clientX - rahmen.left) / rahmen.width));
    setAuswahl(Math.round(anteil * letzter));
  };
  const taste = (event) => {
    const schritt = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (schritt) setAuswahl(Math.min(letzter, Math.max(0, index + schritt)));
    else if (event.key === 'Home') setAuswahl(0);
    else if (event.key === 'End') setAuswahl(letzter);
    else return;
    event.preventDefault();
  };

  const mitte = punkte[Math.round(letzter / 2)].alter;

  return (
    <div>
      <p className="text-base leading-6 text-slate-600">
        Mit <span className="font-bold text-slate-950">{punkt.alter} Jahren</span> im Modell:
        <span className="mt-1 block font-display text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl">{modell(punkt.gesamt)}</span>
      </p>
      <ul className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-3">
        {[...TEILE].reverse().map(({ key, label, farbe }) => (
          <li key={key} className="flex items-baseline justify-between gap-3 text-base leading-6 text-slate-700 sm:block">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-[3px]" style={{ backgroundColor: farbe }} />
              {label}
            </span>
            <span className="whitespace-nowrap font-bold text-slate-950 sm:mt-0.5 sm:block sm:pl-5">{modell(punkt[key])}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex gap-2">
        <div aria-hidden="true" className="relative w-14 shrink-0 text-right text-sm leading-none text-slate-500">
          {[1, 0.5, 0].map((anteil) => (
            <span key={anteil} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${(1 - anteil) * 100}%` }}>
              {new Intl.NumberFormat('de-DE').format(maximum * anteil)}
            </span>
          ))}
        </div>
        <div
          ref={flaeche}
          role="slider"
          tabIndex={0}
          aria-label="Alter im Diagramm"
          aria-valuemin={punkte[0].alter}
          aria-valuemax={RENTENALTER}
          aria-valuenow={punkt.alter}
          aria-valuetext={`Mit ${punkt.alter} Jahren ${modell(punkt.gesamt)}`}
          onPointerDown={waehle}
          onPointerMove={(event) => { if (event.pointerType === 'mouse' || event.buttons) waehle(event); }}
          onPointerLeave={(event) => { if (event.pointerType === 'mouse') setAuswahl(null); }}
          onKeyDown={taste}
          className="relative h-56 min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 sm:h-72"
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
            {[0, 50, 100].map((hoehe) => <line key={hoehe} x1="0" x2="100" y1={hoehe} y2={hoehe} stroke="#e2e8f0" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
            {TEILE.map(({ key, farbe }, teil) => (
              <path
                key={key}
                d={`M${punkte.map((_, i) => `${x(i)},${y(grenzen[teil + 1][i])}`).join('L')}L${[...punkte.keys()].reverse().map((i) => `${x(i)},${y(grenzen[teil][i])}`).join('L')}Z`}
                fill={farbe}
              />
            ))}
            {[1, 2].map((teil) => (
              <polyline key={teil} points={punkte.map((_, i) => `${x(i)},${y(grenzen[teil][i])}`).join(' ')} fill="none" stroke="#ffffff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            ))}
            <line x1={x(index)} x2={x(index)} y1="0" y2="100" stroke="#07111f" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <span aria-hidden="true" className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#07111f] ring-2 ring-white" style={{ left: `${x(index)}%`, top: `${y(punkt.gesamt)}%` }} />
        </div>
      </div>
      <div aria-hidden="true" className="ml-16 mt-2 flex justify-between text-sm text-slate-500">
        <span>{punkte[0].alter} Jahre</span>
        <span>{mitte}</span>
        <span>{RENTENALTER}</span>
      </div>

      <details className="mt-4 text-base text-slate-700">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#076046]">Werte als Tabelle ansehen</summary>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full min-w-[30rem] text-left text-base">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th scope="col" className="py-2 pr-3 font-semibold">Alter</th>
                {TEILE.map(({ key, label }) => <th key={key} scope="col" className="py-2 pr-3 text-right font-semibold">{label}</th>)}
                <th scope="col" className="py-2 text-right font-semibold">Zusammen</th>
              </tr>
            </thead>
            <tbody>
              {punkte.filter((_, i) => i > 0 && (i === letzter || i % 5 === 0)).map((eintrag) => (
                <tr key={eintrag.alter} className="border-b border-slate-100 tabular-nums">
                  <th scope="row" className="py-2 pr-3 font-semibold">{eintrag.alter}</th>
                  {TEILE.map(({ key }) => <td key={key} className="whitespace-nowrap py-2 pr-3 text-right">{modell(eintrag[key])}</td>)}
                  <td className="whitespace-nowrap py-2 text-right font-bold">{modell(eintrag.gesamt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};

/**
 * Offener Zinseszinsrechner: Monatsbeitrag und Alter einstellen, drei Annahmen
 * nebeneinander, Verlauf bis 67. Ohne Anmeldung. Danach führt der Knopf zum Termin.
 */
const ZinseszinsRechner = ({
  id = 'zinseszins',
  startBeitrag = 100,
  startAlter = 41,
  placement = 'landing_zinseszins',
  ueberschrift = 'Was kann bis zur Rente daraus werden?',
  unterzeile = 'Stell deinen Beitrag und dein Alter ein. Du siehst, was von dir kommt, was der Staat dazulegt und was der Zinseszins ausmacht.',
  mitTermin = true,
}) => {
  const feldId = useId();
  const [monatsbeitrag, setMonatsbeitrag] = useState(startBeitrag);
  const [alter, setAlter] = useState(startAlter);
  const [szenarioKey, setSzenarioKey] = useState('mittel');
  const gestartet = useRef(false);

  const szenarien = useMemo(() => berechneSzenarien({ monatsbeitrag, alter }), [monatsbeitrag, alter]);
  const aktiv = szenarien.find((szenario) => szenario.key === szenarioKey);
  const maximum = schoenesMaximum(szenarien[SZENARIEN.length - 1].ende.gesamt);
  const spaeter = berechneVerlauf({ monatsbeitrag, alter: alter + 5, rendite: aktiv.rendite }).at(-1).gesamt;

  const aendern = (setter) => (wert) => {
    if (!gestartet.current) gestartet.current = trackAltersvorsorgeFunnel('calculator_start', placement);
    setter(wert);
  };

  return (
    <section id={id} data-zinseszins-rechner className="scroll-mt-24" aria-labelledby={`${id}-heading`}>
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id={`${id}-heading`} className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{ueberschrift}</h2>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{unterzeile}</p>
        </div>

        <div className="mt-8 rounded-[1.75rem] border border-emerald-100 bg-white p-5 shadow-[0_18px_50px_rgba(7,17,31,0.07)] sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
            <Regler id={`${feldId}-beitrag`} label="Dein Beitrag im Monat" wert={monatsbeitrag} anzeige={formatEuroDE(monatsbeitrag)} min={10} max={150} step={5} onChange={aendern(setMonatsbeitrag)} />
            <Regler id={`${feldId}-alter`} label="Dein Alter heute" wert={alter} anzeige={`${alter} Jahre`} min={MIN_ALTER} max={MAX_ALTER} step={1} onChange={aendern(setAlter)} />
          </div>

          <fieldset className="mt-7">
            <legend className="font-bold text-slate-950">So viel wäre es mit 67, je nach Wertzuwachs</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-4">
              {szenarien.map((szenario) => (
                <label key={szenario.key} className="group relative block cursor-pointer">
                  <input
                    type="radio"
                    name={`${feldId}-szenario`}
                    value={szenario.key}
                    checked={szenario.key === szenarioKey}
                    onChange={() => setSzenarioKey(szenario.key)}
                    className="peer sr-only"
                  />
                  <span className="flex h-full min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 transition sm:min-h-[5.5rem] sm:flex-col sm:justify-center sm:gap-1 sm:text-center peer-checked:border-[#087654] peer-checked:bg-[#e9f8f1] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-700 sm:px-4">
                    <span className="text-base leading-5 text-slate-600">{szenario.label}</span>
                    <span className="whitespace-nowrap font-display text-xl font-extrabold leading-tight text-slate-950 sm:text-2xl">{modell(szenario.ende.gesamt)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-7 border-t border-slate-100 pt-6">
            <Diagramm key={`${alter}`} punkte={aktiv.punkte} maximum={maximum} />
          </div>

          <div className="mt-6 rounded-2xl bg-[#e9f8f1] p-5 text-base leading-7 text-[#07111f]" aria-live="polite">
            <p className="font-display text-lg font-extrabold">Was fünf Jahre ausmachen</p>
            <p className="mt-1">
              Fängst du fünf Jahre später an, sind es in derselben Rechnung {modell(spaeter)}. Du hättest {formatEuroDE(monatsbeitrag * 60)} weniger eingezahlt, am Ende fehlen aber {modell(aktiv.ende.gesamt - spaeter)}.
            </p>
          </div>

          {mitTermin && (
            <div className="mt-7 text-center">
              <p className="mx-auto mb-4 max-w-2xl text-base leading-7 text-slate-700">Welche Zulage dir zusteht und welcher Vertrag dazu passt, klären wir gemeinsam. Per Video oder Telefon, unverbindlich.</p>
              <AltersvorsorgeTermin placement={placement} />
            </div>
          )}
        </div>
        <ModellHinweis className="mt-5" />
      </div>
    </section>
  );
};

export default ZinseszinsRechner;
