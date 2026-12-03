import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { FOKUS, LINK, cx } from '@/components/antrag/ui';

// Der Antrag merkt sich Eingaben (03.12.2026, nur mit ANTRAG_MERKEN_FREIGABE): ruhiger Hinweis oben im Schritt nach dem
// Wiederherstellen, kein Fenster. Wird nachgeladen (nur wer einen gemerkten Stand hat, braucht ihn). „Neu beginnen“ fragt einmal an derselben Stelle nach.
export const MERKEN_TEXTE = Object.freeze({
  wiederDa: 'Schön, dass du wieder da bist. Deine Eingaben sind noch da.',
  // In der Zahlung ein Hinweis statt zwei Kästen (zweite Runde Nr. 4).
  wiederDaBank: 'Schön, dass du wieder da bist. Deine Eingaben sind noch da. Nur deine Bankverbindung speichern wir nicht, bitte gib sie noch einmal ein.',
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

