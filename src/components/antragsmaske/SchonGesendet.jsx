import React, { useState } from 'react';
import {
  LINK, NeuerTab, buttonClass, cx,
} from '@/components/antrag/ui';
import { TERMIN_LINK } from './teile';

// Der Antrag merkt sich Eingaben, zweite Runde (M1): ruhiger Bildschirm statt des Antrags, wenn beim Absenden neu geladen
// wurde. Fest geladen (soll auch bei schlechtem Netz sofort stehen).
export const TEXTE = Object.freeze({
  titel: 'Ist dein Antrag schon angekommen?',
  text: 'Beim Absenden wurde die Seite neu geladen. Schau bitte kurz in dein E-Mail-Postfach. Ist unsere Bestätigung da, ist alles erledigt. Wenn nicht, melde dich bei uns, bevor du den Antrag noch einmal abschickst.',
  hilfe: 'Hilfe holen',
  termin: 'Termin vereinbaren',
  neu: 'Neu beginnen',
  frage: 'Alle Eingaben löschen?',
  ja: 'Ja, neu beginnen',
  abbrechen: 'Abbrechen',
});

// Nachfrage zu „Neu beginnen“, ein Baustein für den Hinweis (WiederDa) und diesen Bildschirm (dritte Runde Nr. 9).
// Am Handy steht die Frage über einer Zeile mit beiden Knöpfen nebeneinander (vierte Runde Nr. 3).
export function NeuNachfrage({ onNeu, onAbbrechen, className }) {
  return (
    <div className={cx('flex flex-wrap items-center gap-x-4', className)} role="group" aria-label={TEXTE.frage}>
      <p className="w-full pt-2 text-base font-semibold leading-6 text-home-midnight sm:w-auto sm:py-2">{TEXTE.frage}</p>
      <div className="flex items-center gap-x-5">
        <button type="button" onClick={onNeu} className={LINK} data-merken-neu-ja="">{TEXTE.ja}</button>
        <button type="button" onClick={onAbbrechen} className={cx(LINK, 'text-home-slate')} data-merken-neu-abbrechen="">{TEXTE.abbrechen}</button>
      </div>
    </div>
  );
}

function NeuMitNachfrage({ onNeu }) {
  const [frage, setFrage] = useState(false);
  if (!frage) return <button type="button" onClick={() => setFrage(true)} className={buttonClass('secondary')} data-merken-neu="">{TEXTE.neu}</button>;
  return <NeuNachfrage onNeu={onNeu} onAbbrechen={() => setFrage(false)} />;
}

// Ruhiger Bildschirm statt des Antrags, wenn beim Absenden neu geladen wurde (kein zweiter Antrag ohne Rückfrage).
export default function SchonGesendet({ hilfe, titelRef, onNeu }) {
  return (
    <div className="space-y-5 pt-6 lg:pt-10" data-schon-gesendet="">
      <h1 ref={titelRef} tabIndex={-1} className="font-display text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-home-midnight outline-none sm:text-4xl">{TEXTE.titel}</h1>
      {/* „E-Mail-Postfach“ bricht nicht am Bindestrich um (vierte Runde Nr. 4). */}
      <p className="max-w-xl text-base leading-7 text-home-slate">
        {TEXTE.text.split('E-Mail-Postfach').map((teil, stelle) => (stelle ? <React.Fragment key={teil}><span className="whitespace-nowrap">E-Mail-Postfach</span>{teil}</React.Fragment> : teil))}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {hilfe ? (
          <button type="button" onClick={() => hilfe.oeffne('ausweg')} aria-haspopup="dialog" className={buttonClass('secondary')} data-hilfe-statt="">{TEXTE.hilfe}</button>
        ) : (
          <a href={TERMIN_LINK} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" className={buttonClass('secondary')} data-schon-gesendet-termin="">
            {TEXTE.termin}<NeuerTab />
          </a>
        )}
        <NeuMitNachfrage onNeu={onNeu} />
      </div>
    </div>
  );
}
