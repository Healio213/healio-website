import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  FOKUS, LINK, NeuerTab, buttonClass, cx,
} from '@/components/antrag/ui';
import { TERMIN_LINK } from './teile';

// Der Antrag merkt sich Eingaben (03.12.2026, nur mit ANTRAG_MERKEN_FREIGABE): ruhiger Hinweis oben im Schritt nach dem
// Wiederherstellen, kein Fenster. „Neu beginnen“ fragt einmal an derselben Stelle nach.
export const MERKEN_TEXTE = Object.freeze({
  wiederDa: 'Schön, dass du wieder da bist. Deine Eingaben sind noch da.',
  // In der Zahlung ein Hinweis statt zwei Kästen (zweite Runde Nr. 4).
  wiederDaBank: 'Schön, dass du wieder da bist. Deine Eingaben sind noch da. Nur deine Bankverbindung speichern wir nicht, bitte gib sie noch einmal ein.',
  // Absenden gestartet, dann neu geladen (zweite Runde M1).
  gesendetTitel: 'Ist dein Antrag schon angekommen?',
  gesendetText: 'Beim Absenden wurde die Seite neu geladen. Schau bitte kurz in dein E-Mail-Postfach. Ist unsere Bestätigung da, ist alles erledigt. Wenn nicht, melde dich bei uns, bevor du den Antrag noch einmal abschickst.',
  hilfe: 'Hilfe holen',
  termin: 'Termin vereinbaren',
  neu: 'Neu beginnen',
  frage: 'Alle Eingaben löschen?',
  ja: 'Ja, neu beginnen',
  abbrechen: 'Abbrechen',
  schliessen: 'Hinweis schließen',
});

export default function WiederDa({
  onNeu, onZu, className, mitBank = false,
}) {
  const [frage, setFrage] = useState(false);
  const neuRef = useRef(null);
  return (
    <div className={cx('flex items-center gap-x-3 gap-y-1 rounded-[1.1rem] bg-home-ice py-1 pl-3.5 pr-1 ring-1 ring-home-mint/50', className)} data-merken-hinweis="">
      {frage ? (
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-0" role="group" aria-label={MERKEN_TEXTE.frage}>
          <p className="py-2 text-base font-semibold leading-6 text-home-midnight">{MERKEN_TEXTE.frage}</p>
          <button type="button" onClick={onNeu} className={LINK} data-merken-neu-ja="">{MERKEN_TEXTE.ja}</button>
          <button type="button" onClick={() => { setFrage(false); window.requestAnimationFrame(() => neuRef.current?.focus()); }} className={cx(LINK, 'text-home-slate')} data-merken-neu-abbrechen="">{MERKEN_TEXTE.abbrechen}</button>
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
          <p className="pt-2 text-base leading-6 text-home-midnight lg:py-2" role="status">{mitBank ? MERKEN_TEXTE.wiederDaBank : MERKEN_TEXTE.wiederDa}</p>
          {/* Tippfläche ab 44 px (LINK). */}
          <button ref={neuRef} type="button" onClick={() => setFrage(true)} className={cx(LINK, '-mt-1 lg:mt-0')} data-merken-neu="">{MERKEN_TEXTE.neu}</button>
        </div>
      )}
      <button type="button" onClick={onZu} aria-label={MERKEN_TEXTE.schliessen} title={MERKEN_TEXTE.schliessen} className={cx(FOKUS, 'inline-flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-full text-home-slate [@media(hover:hover)]:hover:bg-white')} data-merken-zu="">
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

// „Neu beginnen“ mit einmaliger Nachfrage an derselben Stelle (für den Bildschirm nach einem unterbrochenen Absenden).
function NeuMitNachfrage({ onNeu }) {
  const [frage, setFrage] = useState(false);
  const neuRef = useRef(null);
  if (!frage) {
    return <button ref={neuRef} type="button" onClick={() => setFrage(true)} className={buttonClass('secondary')} data-merken-neu="">{MERKEN_TEXTE.neu}</button>;
  }
  return (
    <div className="flex flex-wrap items-center gap-x-4" role="group" aria-label={MERKEN_TEXTE.frage}>
      <p className="py-2 text-base font-semibold leading-6 text-home-midnight">{MERKEN_TEXTE.frage}</p>
      <button type="button" onClick={onNeu} className={LINK} data-merken-neu-ja="">{MERKEN_TEXTE.ja}</button>
      <button type="button" onClick={() => setFrage(false)} className={cx(LINK, 'text-home-slate')} data-merken-neu-abbrechen="">{MERKEN_TEXTE.abbrechen}</button>
    </div>
  );
}

// Ruhiger Bildschirm statt des Antrags, wenn beim Absenden neu geladen wurde (kein zweiter Antrag ohne Rückfrage).
export function SchonGesendet({ hilfe, titelRef, onNeu }) {
  return (
    <div className="space-y-5 pt-6 lg:pt-10" data-schon-gesendet="">
      <h1 ref={titelRef} tabIndex={-1} className="font-display text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-home-midnight outline-none sm:text-4xl">{MERKEN_TEXTE.gesendetTitel}</h1>
      <p className="max-w-xl text-base leading-7 text-home-slate">{MERKEN_TEXTE.gesendetText}</p>
      <div className="flex flex-wrap items-center gap-3">
        {hilfe ? (
          <button type="button" onClick={() => hilfe.oeffne('ausweg')} aria-haspopup="dialog" className={buttonClass('secondary')} data-hilfe-statt="">{MERKEN_TEXTE.hilfe}</button>
        ) : (
          <a href={TERMIN_LINK} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" className={buttonClass('secondary')} data-schon-gesendet-termin="">
            {MERKEN_TEXTE.termin}<NeuerTab />
          </a>
        )}
        <NeuMitNachfrage onNeu={onNeu} />
      </div>
    </div>
  );
}
