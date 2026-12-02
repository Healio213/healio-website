import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { FOKUS, buttonClass, cx } from '@/components/antrag/ui';
import { useHilfe } from './kontext';
import { NeuerTabZeichen } from './HilfeRahmen';
import { HILFE_ICON, NITA_BILD, TEXTE } from './texte';

// Sichtbare Teile der Hilfe im Antrag (02.12.2026, dritte Fassung), nachgeladen. Ein Gesicht: Wo es zu Nita geht,
// steht nur Nitas Foto; das 3D-Icon nur ohne Nita-Weg. Mint bleibt „Weiter“ und Nita vorbehalten, „Hilfe holen“ ist
// überall umrandet.

// Welche Nita-Wege gelten. Bei ambulant ist im ersten Schritt das Antragsgespräch der Hauptweg, egal was eingetragen
// ist (dort geht fast nichts verloren, und die Karte wechselt nicht mitten im Tippen). Ab Schritt 2 überall
// „Nita fragen“ auf der Seite; das Antragsgespräch bleibt im Fenster. Stationär und Zahn wie bisher: nach der ersten
// Angabe „Nita fragen“.
export function nitaWege(hilfe) {
  const { teile, sparte, hatEingaben, erster } = hilfe;
  if (!teile.nitaAntrag && !teile.nitaFragen) return null;
  const fragen = teile.nitaFragen ? { label: sparte === 'ambulant' ? TEXTE.knopf.nitaFragen : TEXTE.knopf.mitNita, onClick: hilfe.nitaFragen } : null;
  const anfang = sparte === 'ambulant' ? Boolean(erster) : !hatEingaben;
  if (teile.nitaAntrag && (anfang || !fragen)) {
    return {
      haupt: { label: TEXTE.knopf.nitaAntrag, onClick: hilfe.nitaAntrag, neuerTab: true },
      zweit: fragen ? { label: TEXTE.knopf.nurFrage, onClick: hilfe.nitaFragen } : null,
      text: anfang ? TEXTE.start.nitaAntrag : TEXTE.nita.antragText,
    };
  }
  return { haupt: fragen, zweit: null, text: TEXTE.start.nitaFragen };
}
// „Lieber reden statt tippen?“ nur, solange der Hauptknopf das Antragsgespräch ist; sonst „Fragen zum Antrag?“.
export const startTitel = (hilfe) => (nitaWege(hilfe)?.haupt?.neuerTab ? TEXTE.start.titel : TEXTE.start.titelFragen);

function Gesicht({ nita, className }) {
  return nita
    ? <img src={NITA_BILD} alt="" width="48" height="48" decoding="async" className={cx('shrink-0 rounded-full object-cover ring-2 ring-home-mint/60', className)} />
    : <img src={HILFE_ICON} alt="" width="96" height="96" decoding="async" className={cx('shrink-0 object-contain', className)} />;
}

function Hauptknopf({ weg, hilfe, className, ...props }) {
  if (!weg) return <button type="button" onClick={() => hilfe.oeffne()} aria-haspopup="dialog" className={buttonClass('secondary', className)} {...props}>{TEXTE.knopf.hilfe}</button>;
  return (
    <button type="button" onClick={weg.onClick} className={buttonClass('primary', className)} {...props}>
      {weg.label}{weg.neuerTab && <NeuerTabZeichen />}
    </button>
  );
}

const LEISE = cx(FOKUS, 'inline-flex min-h-11 items-center rounded font-semibold text-emerald-800 underline underline-offset-4 [@media(hover:hover)]:hover:text-home-midnight');

function Schliessen({ onClick, label, className }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cx(FOKUS, 'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice', className)}>
      <X className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

// Kopf: Hilfe-Knopf. Nitas Foto nur, wenn ein Nita-Weg an ist und am Handy nicht schon Karte oder Leiste Nita zeigen.
// Am Rechner entfällt er, solange der Kasten da ist.
function Kopf({ hilfe }) {
  const ohneFoto = hilfe.karteSichtbar || hilfe.zeileSichtbar || hilfe.einladung || hilfe.lage === 'zahlung';
  return (
    <button
      type="button"
      onClick={() => hilfe.oeffne()}
      aria-haspopup="dialog"
      aria-label={TEXTE.kopf.aria}
      data-hilfe-kopf=""
      data-hilfe-kopf-foto={hilfe.nitaAn && !ohneFoto ? '' : undefined}
      className={cx('inline-flex min-h-11 items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 font-display text-base font-extrabold text-home-midnight shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)] outline-none transition focus-visible:ring-[3px] focus-visible:ring-home-mint focus-visible:ring-offset-2 focus-visible:ring-offset-home-midnight [@media(hover:hover)]:hover:bg-home-ice', ohneFoto && 'max-lg:pl-4', hilfe.kastenDa && 'lg:hidden')}
    >
      <Gesicht nita={hilfe.nitaAn} className={cx('h-9 w-9', ohneFoto && 'max-lg:hidden')} />
      <span className="sm:hidden">{TEXTE.kopf.kurz}</span>
      <span className="hidden sm:inline">{TEXTE.kopf.lang}</span>
    </button>
  );
}

// Rechte Fläche am Rechner: der eine Einstieg. Überschrift wechselt mit der Lage, bei Ruhe steht hier die Einladung,
// nach der nächsten Eingabe wieder die normale Überschrift. Rahmen innen (der Bereich schneidet sonst ab), bei Auswegen keiner.
function Kasten({ hilfe }) {
  const { meldeKasten } = hilfe;
  useEffect(() => { meldeKasten(true); return () => meldeKasten(false); }, [meldeKasten]);
  const wege = nitaWege(hilfe);
  const einladung = hilfe.einladung;
  let titel = hilfe.lage === 'start' ? startTitel(hilfe) : (TEXTE.kasten.titel[hilfe.lage] || TEXTE.kasten.titel.sonst);
  if (einladung) titel = wege ? TEXTE.einladung.titelNita : TEXTE.einladung.titelTeam;
  const ring = einladung || hilfe.lage === 'fehler';
  return (
    <section aria-label={TEXTE.kasten.aria} className={cx('relative rounded-[1.4rem] bg-white p-4 text-home-midnight shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)]', ring && 'ring-4 ring-inset ring-home-mint')} data-nita-kasten="" data-nita-kasten-lage={hilfe.lage || 'sonst'} data-nita-kasten-einladung={einladung ? '' : undefined}>
      <div className={cx('flex items-start gap-3.5', einladung && 'pr-9')}>
        <Gesicht nita={Boolean(wege)} className="h-14 w-14" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-snug" aria-live="polite">{titel}</p>
          {/* Der Ladehinweis steht an der Stelle des Satzes (der Kasten wird nicht höher). */}
          {hilfe.ladeFehler
            ? <p role="status" className="mt-0.5 text-base font-semibold leading-6 text-home-midnight" data-hilfe-ladefehler="">{TEXTE.ladefehler}</p>
            : <p className="mt-0.5 text-base leading-6 text-home-slate">{wege ? wege.text : TEXTE.kasten.team}</p>}
        </div>
      </div>
      <Hauptknopf weg={wege?.haupt} hilfe={hilfe} className="mt-3 w-full" data-nita-kasten-knopf="" />
      {wege && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5">
          {wege.zweit && <button type="button" onClick={wege.zweit.onClick} className={LEISE}>{wege.zweit.label}</button>}
          <button type="button" onClick={() => hilfe.oeffne()} aria-haspopup="dialog" className={LEISE} data-nita-kasten-andere="">{TEXTE.kasten.andereWege}</button>
        </div>
      )}
      {einladung && <Schliessen onClick={hilfe.schliesseEinladung} label={TEXTE.einladung.schliessen} className="absolute right-1.5 top-1.5" />}
    </section>
  );
}

// Erster Schritt, nur unter 1024 px (am Rechner übernimmt der Kasten mit derselben Überschrift). Gestrafft: Foto 40 px,
// Titel, ein Satz, Knopf, leiser Verweis. Weggeklickt bleibt weg.
function Karte({ hilfe, className }) {
  if (!hilfe.karteSichtbar) return null;
  const wege = nitaWege(hilfe);
  return (
    <section aria-label={startTitel(hilfe)} className={cx('relative rounded-[1.2rem] bg-white px-3.5 pb-2 pt-3 shadow-[0_1px_2px_rgba(7,17,31,0.06),0_16px_32px_-24px_rgba(7,17,31,0.3)] ring-1 ring-home-mint/60 lg:hidden', !wege?.zweit && 'pb-3.5', className)} data-nita-karte="">
      <div className="flex items-center gap-3 pr-9">
        <Gesicht nita={Boolean(wege)} className="h-10 w-10" />
        <p className="min-w-0 font-display text-base font-extrabold leading-snug text-home-midnight">{startTitel(hilfe)}</p>
      </div>
      <p className="mt-1.5 text-base leading-6 text-home-slate">{wege ? wege.text : TEXTE.kasten.team}</p>
      <Hauptknopf weg={wege?.haupt} hilfe={hilfe} className="mt-2.5 w-full !min-h-11 !py-2" data-nita-karte-knopf="" />
      {wege?.zweit && <div className="text-center"><button type="button" onClick={wege.zweit.onClick} className={LEISE}>{wege.zweit.label}</button></div>}
      <Schliessen onClick={hilfe.schliesseKarte} label={TEXTE.start.schliessen} className="absolute right-0.5 top-0.5" />
    </section>
  );
}

// Zeile oben im Schritt „Zahlung“ (Handy). Unter 400 px steht der Knopf unter dem Satz.
function Zeile({ hilfe, art, className }) {
  if (!TEXTE.zeile[art]) return null;
  const wege = nitaWege(hilfe);
  const fragen = hilfe.teile.nitaFragen;
  const label = wege && fragen ? (hilfe.sparte === 'ambulant' ? TEXTE.knopf.nitaFragen : TEXTE.knopf.mitNita) : TEXTE.knopf.hilfe;
  return (
    <div className={cx('flex flex-wrap items-center gap-x-3 rounded-[1.2rem] bg-white px-3 py-2 ring-1 ring-home-midnight/10 lg:hidden', className)} data-hilfe-zeile={art}>
      <Gesicht nita={Boolean(wege)} className="h-10 w-10" />
      <p className="min-w-0 flex-1 text-base leading-6 text-home-midnight">{TEXTE.zeile[art]}</p>
      <button type="button" onClick={wege && fragen ? hilfe.nitaFragen : () => hilfe.oeffne()} className={wege && fragen ? cx(LEISE, 'shrink-0 max-[399px]:basis-full max-[399px]:pl-[3.25rem]') : buttonClass('secondary', 'shrink-0 !min-h-11 !py-2 max-[399px]:ml-[3.25rem]')} data-hilfe-zeile-knopf="">{label}</button>
    </div>
  );
}

// Leiste über der festen Leiste unten (Handy): Fehler-Zeile ab dem zweiten Fehlversuch, sonst die Einladung nach Ruhe.
// Höchstens eine zugleich, beide wegklickbar. Sie sitzt in der festen Leiste, darum hält die Maske Felder über ihr.
function Leiste({ hilfe }) {
  // Vorrang: Ladehinweis, dann Fehler-Zeile, dann Einladung. Höchstens eines zugleich.
  if (hilfe.ladeFehler) {
    return <p role="status" className="-mx-1 mb-2.5 rounded-[1.1rem] bg-home-ice px-3 py-2 text-base leading-6 text-home-midnight ring-1 ring-home-midnight/10 lg:hidden" data-hilfe-ladefehler="">{TEXTE.ladefehler}</p>;
  }
  const fehler = hilfe.zeileSichtbar;
  if (!fehler && !hilfe.einladung) return null;
  const wege = nitaWege(hilfe);
  const fragen = hilfe.teile.nitaFragen;
  let knopf = { label: TEXTE.knopf.hilfe, onClick: () => hilfe.oeffne() };
  if (fehler && wege && fragen) knopf = { label: hilfe.sparte === 'ambulant' ? TEXTE.knopf.nitaFragen : TEXTE.knopf.mitNita, onClick: hilfe.nitaFragen };
  if (!fehler && wege) knopf = wege.haupt;
  const text = fehler ? TEXTE.zeile.fehler : (wege ? TEXTE.einladung.titelNita : TEXTE.einladung.titelTeam);
  // Bei offener Karte im ersten Schritt kein zweites Gesicht.
  const mitGesicht = !hilfe.karteSichtbar;
  return (
    <div className="-mx-1 mb-2.5 flex items-center gap-2.5 rounded-[1.1rem] bg-home-ice py-1 pl-2 pr-0.5 ring-1 ring-home-mint/50 lg:hidden" data-hilfe-leiste={fehler ? 'fehler' : 'einladung'} data-hilfe-leiste-gesicht={mitGesicht ? '' : undefined} role="region" aria-label={text}>
      {mitGesicht && <Gesicht nita={Boolean(wege)} className="h-9 w-9" />}
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="pt-1 text-base font-semibold leading-5 text-home-midnight">{text}</p>
        <button type="button" onClick={knopf.onClick} className={LEISE} data-hilfe-leiste-knopf="">
          {knopf.label}{knopf.neuerTab && <NeuerTabZeichen />}
        </button>
      </div>
      <Schliessen onClick={fehler ? hilfe.schliesseZeile : hilfe.schliesseEinladung} label={fehler ? TEXTE.einladung.zeileSchliessen : TEXTE.einladung.schliessen} />
    </div>
  );
}

// Statt Termin- oder Telefonknopf in Sackgassen und Auswegen: genau ein Knopf, der das Hilfe-Fenster öffnet (Team zuerst).
function Statt({ hilfe, label, variante, className }) {
  const alsLink = label && variante === 'link';
  return (
    <button type="button" onClick={() => hilfe.oeffne('ausweg')} aria-haspopup="dialog" className={alsLink ? cx(LEISE, className) : buttonClass('secondary', className)} data-hilfe-statt="">
      {label || TEXTE.knopf.hilfe}
    </button>
  );
}

function Sendefehler({ hilfe }) {
  return (
    <>
      <p data-sendefehler-hilfe="">{TEXTE.sendefehler.text}</p>
      <div className="mt-3"><Statt hilfe={hilfe} /></div>
    </>
  );
}

const TEILE = {
  kopf: Kopf, kasten: Kasten, karte: Karte, zeile: Zeile, leiste: Leiste, statt: Statt, sendefehler: Sendefehler,
};

export default function HilfeTeile({ teil, ...props }) {
  const hilfe = useHilfe();
  const Teil = TEILE[teil];
  if (!hilfe || !Teil) return null;
  return <Teil hilfe={hilfe} {...props} />;
}
