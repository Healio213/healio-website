import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { FOKUS, buttonClass, cx } from '@/components/antrag/ui';
import { useHilfe } from './kontext';
import { HILFE_ICON, NITA_BILD, TEXTE } from './texte';

// Sichtbare Teile der Hilfe im Antrag (02.12.2026, zweite Fassung), nachgeladen. Ein Gesicht: Wo es zu Nita geht,
// steht nur Nitas Foto; das 3D-Icon nur in der Team-Fassung (kein Nita-Weg eingeschaltet).

// Welche Nita-Wege gelten. Solange noch nichts eingetragen ist, ist bei ambulant das Antragsgespräch der Hauptweg
// (es geht nichts verloren). Danach überall „Nita fragen“ auf der Seite; das Antragsgespräch bleibt im Fenster.
export function nitaWege(hilfe) {
  const { teile, sparte, hatEingaben } = hilfe;
  if (!teile.nitaAntrag && !teile.nitaFragen) return null;
  const fragen = teile.nitaFragen ? { label: sparte === 'ambulant' ? TEXTE.knopf.nitaFragen : TEXTE.knopf.mitNita, onClick: hilfe.nitaFragen } : null;
  if (teile.nitaAntrag && (!hatEingaben || !fragen)) {
    return {
      haupt: { label: TEXTE.knopf.nitaAntrag, onClick: hilfe.nitaAntrag, neuerTab: true },
      zweit: fragen ? { label: TEXTE.knopf.nurFrage, onClick: hilfe.nitaFragen } : null,
      text: hatEingaben ? TEXTE.nita.antragText : TEXTE.start.nitaAntrag,
    };
  }
  return { haupt: fragen, zweit: null, text: TEXTE.start.nitaFragen };
}

const NeuerTabHinweis = () => <span className="sr-only"> (öffnet in neuem Tab)</span>;

function Gesicht({ nita, className }) {
  return nita
    ? <img src={NITA_BILD} alt="" width="48" height="48" decoding="async" className={cx('shrink-0 rounded-full object-cover ring-2 ring-home-mint/60', className)} />
    : <img src={HILFE_ICON} alt="" width="96" height="96" decoding="async" className={cx('shrink-0 object-contain', className)} />;
}

function Hauptknopf({ weg, hilfe, className, ...props }) {
  if (!weg) {
    return <button type="button" onClick={hilfe.oeffne} aria-haspopup="dialog" className={buttonClass('primary', className)} {...props}>{TEXTE.knopf.hilfe}</button>;
  }
  return (
    <button type="button" onClick={weg.onClick} className={buttonClass('primary', className)} {...props}>
      {weg.label}{weg.neuerTab && <NeuerTabHinweis />}
    </button>
  );
}

const LEISE = cx(FOKUS, 'inline-flex min-h-11 items-center rounded font-semibold text-emerald-800 underline underline-offset-4 [@media(hover:hover)]:hover:text-home-midnight');

function Schliessen({ onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cx(FOKUS, 'absolute right-1.5 top-1.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice')}>
      <X className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

// Kopf: Hilfe-Knopf (Nitas Foto, wenn ein Nita-Weg an ist). Am Rechner entfällt er, solange der Kasten da ist.
function Kopf({ hilfe }) {
  return (
    <button
      type="button"
      onClick={hilfe.oeffne}
      aria-haspopup="dialog"
      aria-label={TEXTE.kopf.aria}
      data-hilfe-kopf=""
      className={cx('inline-flex min-h-11 items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 font-display text-base font-extrabold text-home-midnight shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)] outline-none transition focus-visible:ring-[3px] focus-visible:ring-home-mint focus-visible:ring-offset-2 focus-visible:ring-offset-home-midnight [@media(hover:hover)]:hover:bg-home-ice', hilfe.kastenDa && 'lg:hidden')}
    >
      <Gesicht nita={hilfe.nitaAn} className="h-9 w-9" />
      <span className="sm:hidden">{TEXTE.kopf.kurz}</span>
      <span className="hidden sm:inline">{TEXTE.kopf.lang}</span>
    </button>
  );
}

// Rechte Fläche am Rechner: der eine Einstieg. Überschrift und Rahmen wechseln mit der Lage, die Einladung steht hier.
function Kasten({ hilfe }) {
  const { meldeKasten } = hilfe;
  useEffect(() => { meldeKasten(true); return () => meldeKasten(false); }, [meldeKasten]);
  const wege = nitaWege(hilfe);
  const einladung = hilfe.einladung && !hilfe.abgeschickt;
  let titel = TEXTE.kasten.titel[hilfe.lage] || TEXTE.kasten.titel.sonst;
  if (einladung) titel = wege ? TEXTE.einladung.titelNita : TEXTE.einladung.titelTeam;
  return (
    <section aria-label={TEXTE.kasten.aria} className={cx('relative rounded-[1.4rem] bg-white p-4 text-home-midnight shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)]', (einladung || hilfe.lage === 'fehler' || hilfe.lage === 'ausweg') && 'ring-4 ring-home-mint')} data-nita-kasten="" data-nita-kasten-lage={hilfe.lage || 'sonst'} data-nita-kasten-einladung={einladung ? '' : undefined}>
      <div className={cx('flex items-start gap-3.5', einladung && 'pr-9')}>
        <Gesicht nita={Boolean(wege)} className="h-14 w-14" />
        <div className="min-w-0" aria-live="polite">
          <p className="font-display text-lg font-extrabold leading-snug">{titel}</p>
          <p className="mt-0.5 text-base leading-6 text-home-slate">{wege ? wege.text : TEXTE.kasten.team}</p>
        </div>
      </div>
      <Hauptknopf weg={wege?.haupt} hilfe={hilfe} className="mt-3 w-full" data-nita-kasten-knopf="" />
      {wege && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5">
          {wege.zweit && <button type="button" onClick={wege.zweit.onClick} className={LEISE}>{wege.zweit.label}</button>}
          <button type="button" onClick={hilfe.oeffne} aria-haspopup="dialog" className={LEISE} data-nita-kasten-andere="">{TEXTE.kasten.andereWege}</button>
        </div>
      )}
      {einladung && <Schliessen onClick={hilfe.schliesseEinladung} label={TEXTE.einladung.schliessen} />}
    </section>
  );
}

// Erster Schritt, nur unter 1024 px (am Rechner übernimmt der Kasten mit derselben Überschrift). Weggeklickt bleibt weg.
function Karte({ hilfe, className }) {
  if (hilfe.kartZu) return null;
  const wege = nitaWege(hilfe);
  return (
    <section aria-label={TEXTE.start.titel} className={cx('relative rounded-[1.4rem] bg-white p-4 shadow-[0_1px_2px_rgba(7,17,31,0.06),0_16px_32px_-24px_rgba(7,17,31,0.3)] ring-1 ring-home-mint/60 lg:hidden', className)} data-nita-karte="">
      <div className="flex items-start gap-3 pr-9">
        <Gesicht nita={Boolean(wege)} className="h-12 w-12" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-snug text-home-midnight">{TEXTE.start.titel}</p>
          <p className="mt-0.5 text-base leading-6 text-home-slate">{wege ? wege.text : TEXTE.kasten.team}</p>
        </div>
      </div>
      <Hauptknopf weg={wege?.haupt} hilfe={hilfe} className="mt-3 w-full" data-nita-karte-knopf="" />
      {wege?.zweit && <div className="mt-1 text-center"><button type="button" onClick={wege.zweit.onClick} className={LEISE}>{wege.zweit.label}</button></div>}
      <Schliessen onClick={hilfe.schliesseKarte} label={TEXTE.start.schliessen} />
    </section>
  );
}

// Ruhige Zeile am Handy (fehler ab dem zweiten Versuch, zahlung). Am Rechner spricht der Kasten.
function Zeile({ hilfe, art, className }) {
  if (!TEXTE.zeile[art]) return null;
  const wege = nitaWege(hilfe);
  const fragen = hilfe.teile.nitaFragen;
  const label = wege ? (fragen ? (hilfe.sparte === 'ambulant' ? TEXTE.knopf.nitaFragen : TEXTE.knopf.mitNita) : TEXTE.knopf.mitNita) : TEXTE.knopf.hilfe;
  const aktion = wege && fragen ? hilfe.nitaFragen : hilfe.oeffne;
  return (
    <div className={cx('flex items-center gap-3 rounded-[1.2rem] bg-white px-3 py-2 ring-1 ring-home-midnight/10 lg:hidden', className)} data-hilfe-zeile={art}>
      <Gesicht nita={Boolean(wege)} className="h-10 w-10" />
      <p className="min-w-0 flex-1 text-base leading-6 text-home-midnight">{TEXTE.zeile[art]}</p>
      <button type="button" onClick={aktion} className={cx(LEISE, 'shrink-0')} data-hilfe-zeile-knopf="">{label}</button>
    </div>
  );
}

// Statt Termin- oder Telefonknopf in Sackgassen und Auswegen: genau ein Knopf, der das Hilfe-Fenster öffnet.
function Statt({ hilfe, label, variante = 'primary', className }) {
  return (
    <button type="button" onClick={hilfe.oeffne} aria-haspopup="dialog" className={variante === 'link' ? cx(LEISE, className) : buttonClass(variante, className)} data-hilfe-statt="">
      {label || TEXTE.knopf.hilfe}
    </button>
  );
}

function Sendefehler({ hilfe }) {
  return (
    <>
      <p data-sendefehler-hilfe="">{TEXTE.sendefehler.text}</p>
      <div className="mt-3"><Statt hilfe={hilfe} variante="secondary" /></div>
    </>
  );
}

// Einladung am Handy: Karte direkt über der Leiste unten (verdeckt „Weiter“ nie), wegklickbar.
export function Einladung({ hilfe }) {
  const [abstand, setAbstand] = useState(16);
  useEffect(() => {
    const messen = () => {
      const leiste = Array.from(document.querySelectorAll('main .sticky.bottom-0')).find((el) => window.getComputedStyle(el).position === 'sticky');
      setAbstand((leiste ? Math.max(0, window.innerHeight - leiste.getBoundingClientRect().top) : 0) + 12);
    };
    messen();
    window.addEventListener('resize', messen);
    window.addEventListener('scroll', messen, { passive: true });
    const taste = (event) => { if (event.key === 'Escape') hilfe.schliesseEinladung(); };
    document.addEventListener('keydown', taste);
    return () => { window.removeEventListener('resize', messen); window.removeEventListener('scroll', messen); document.removeEventListener('keydown', taste); };
  }, [hilfe]);
  const wege = nitaWege(hilfe);
  const titel = wege ? TEXTE.einladung.titelNita : TEXTE.einladung.titelTeam;
  return (
    <section role="region" aria-label={titel} style={{ bottom: `${abstand}px` }} className="fixed inset-x-4 z-50 mx-auto max-w-md rounded-[1.4rem] bg-white p-4 shadow-[0_18px_48px_-12px_rgba(7,17,31,0.35)] ring-1 ring-home-midnight/10 motion-safe:animate-[healio-hilfe-rein_220ms_ease-out] lg:hidden" data-hilfe-einladung="">
      <style>{'@keyframes healio-hilfe-rein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }'}</style>
      <div className="flex items-start gap-3 pr-9" aria-live="polite">
        <Gesicht nita={Boolean(wege)} className="h-12 w-12" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-snug text-home-midnight">{titel}</p>
          <p className="mt-0.5 text-base leading-6 text-home-slate">{wege ? wege.text : TEXTE.kasten.team}</p>
        </div>
      </div>
      <Hauptknopf weg={wege?.haupt} hilfe={hilfe} className="mt-3 w-full" data-hilfe-einladung-knopf="" />
      <Schliessen onClick={hilfe.schliesseEinladung} label={TEXTE.einladung.schliessen} />
    </section>
  );
}

const TEILE = {
  kopf: Kopf, kasten: Kasten, karte: Karte, zeile: Zeile, statt: Statt, sendefehler: Sendefehler,
};

export default function HilfeTeile({ teil, ...props }) {
  const hilfe = useHilfe();
  const Teil = TEILE[teil];
  if (!hilfe || !Teil) return null;
  return <Teil hilfe={hilfe} {...props} />;
}
