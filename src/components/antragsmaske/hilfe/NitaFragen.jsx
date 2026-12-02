import React, { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { HEALIO_ANTRAG_HILFE_VORSCHAU } from '@/config/contactChannels';
import { NitaConsentWidget, requestNitaConsent } from '@/components/NitaConsentWidget';
import { FOKUS, buttonClass, cx } from '@/components/antrag/ui';
import { Blatt } from './HilfeFenster';
import { NITA_BILD, TEXTE } from './texte';

// „Nita fragen“ (02.12.2026, dritte Fassung): Ablauf und Einwilligung des vorhandenen Sprachfensters
// (NitaConsentWidget), auf den Antragsseiten hell wie das Hilfe-Fenster. Der Datenschutzwortlaut (copy.text,
// copy.consentText, copy.allow) bleibt unverändert. Ein Tipp daneben schließt nicht, solange die Verbindung aufgebaut
// wird oder steht. Die Sprachverbindung startet nur auf healio.de und erst nach Freigabe.

function Sprachfenster({
  copy, providerAllowed, sessionEndpoint, connectionStatus, connectionEndReason, connect, closePanel, allow,
}) {
  const startRef = useRef(null);
  const statusRef = useRef(null);
  const [vorschauStart, setVorschauStart] = useState(false);
  const erlaubtVorher = useRef(providerAllowed);
  // Nach der Freigabe: Fokus auf „Gespräch starten“ oder die Statuszeile.
  useEffect(() => {
    if (providerAllowed && !erlaubtVorher.current) window.requestAnimationFrame(() => (startRef.current || statusRef.current)?.focus());
    erlaubtVorher.current = providerAllowed;
  }, [providerAllowed]);
  const ende = connectionEndReason === 'limit' ? copy.endedLimit : connectionEndReason === 'silence' ? copy.endedSilence : copy.endedRemote;
  let startText = TEXTE.sprache.starten;
  if (connectionStatus === 'connecting') startText = copy.connecting;
  else if (connectionStatus === 'error') startText = copy.retry;
  else if (connectionStatus === 'ended') startText = copy.restart;
  // Vorschau (nur Entwicklungsbetrieb auf 127.0.0.1 oder localhost): „Gespräch starten“ ohne Verbindung nach außen.
  const vorschau = import.meta.env.DEV && HEALIO_ANTRAG_HILFE_VORSCHAU && providerAllowed && !sessionEndpoint;
  const bild = <img src={NITA_BILD} alt="" width="48" height="48" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-home-mint/60" />;
  return (
    <Blatt titel={TEXTE.sprache.titel} schliessenLabel={TEXTE.sprache.schliessen} onClose={closePanel} kennung="nita" bild={bild} daneben={connectionStatus !== 'connecting' && connectionStatus !== 'connected'}>
      <div className="space-y-3 text-base leading-6 text-home-midnight" data-nita-sprachfenster="">
        <p>{copy.text}</p>
        {!providerAllowed && <p className="text-home-slate">{copy.consentText}</p>}
        {!providerAllowed && <button type="button" onClick={allow} className={buttonClass('primary', 'w-full')} data-nita-erlauben="">{copy.allow}</button>}
        {providerAllowed && !sessionEndpoint && !vorschau && <p ref={statusRef} tabIndex={-1} className="font-semibold outline-none" role="status" data-nita-status="vorbereitet">{copy.unavailable}</p>}
        {import.meta.env.DEV && vorschau && (
          vorschauStart
            ? <p ref={statusRef} tabIndex={-1} role="status" className="rounded-[1rem] bg-amber-50 p-3 font-semibold text-amber-950 outline-none ring-1 ring-amber-300" data-nita-vorschau="">Vorschau: Live startet hier das Gespräch mit Nita.</p>
            : <button ref={startRef} type="button" onClick={() => setVorschauStart(true)} className={buttonClass('primary', 'w-full')} data-nita-starten=""><Mic className="h-5 w-5" aria-hidden="true" />{TEXTE.sprache.starten}</button>
        )}
        {connectionStatus === 'ended' && <p className="font-semibold" role="status">{ende}</p>}
        {connectionStatus === 'error' && <p className="font-semibold text-rose-700" role="alert" data-nita-fehler="">{copy.error}</p>}
        {providerAllowed && sessionEndpoint && connectionStatus !== 'connected' && (
          <button ref={startRef} type="button" onClick={connect} disabled={connectionStatus === 'connecting'} className={buttonClass('primary', 'w-full')} data-nita-starten="">
            <Mic className="h-5 w-5" aria-hidden="true" />{startText}
          </button>
        )}
        {connectionStatus === 'connected' && (
          <>
            <p className="font-semibold text-emerald-800" role="status">{copy.connected}</p>
            <button type="button" onClick={closePanel} className={buttonClass('secondary', 'w-full')}>{copy.end}</button>
          </>
        )}
        <a href="/datenschutz" target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" className={cx(FOKUS, 'inline-flex min-h-11 items-center rounded text-base font-semibold text-emerald-800 underline underline-offset-4')}>
          {copy.privacy}<span className="sr-only"> (öffnet in neuem Tab)</span>
        </a>
      </div>
    </Blatt>
  );
}

export default function NitaFragen({ anfrage, onSchliessen }) {
  // Läuft nach dem Einhängen des Fensters (Wirkungen der Kinder kommen zuerst), dann bei jedem weiteren Klick.
  useEffect(() => { requestNitaConsent('antrag_hilfe'); }, [anfrage]);
  return <NitaConsentWidget renderPanel={(werte) => <Sprachfenster {...werte} />} onPanelClose={onSchliessen} />;
}
