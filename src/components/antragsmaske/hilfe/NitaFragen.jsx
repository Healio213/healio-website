import React, { useEffect } from 'react';
import { Mic } from 'lucide-react';
import { NitaConsentWidget, requestNitaConsent } from '@/components/NitaConsentWidget';
import { FOKUS, buttonClass, cx } from '@/components/antrag/ui';
import { Blatt } from './HilfeFenster';
import { NITA_BILD, TEXTE } from './texte';

// „Nita fragen“ (02.12.2026, zweite Fassung): Ablauf und Einwilligung des vorhandenen Sprachfensters
// (NitaConsentWidget), auf den Antragsseiten in heller Fassung wie das Hilfe-Fenster: Blatt von unten, am Rechner
// mittig mit abgedunkeltem Hintergrund. Der Datenschutzwortlaut (copy.text, copy.consentText) bleibt unverändert.
// Keine Kontaktleiste am Rand. Die Sprachverbindung startet nur auf healio.de und erst nach Freigabe.

function Sprachfenster({
  copy, providerAllowed, sessionEndpoint, connectionStatus, connectionEndReason, connect, closePanel, allow,
}) {
  const ende = connectionEndReason === 'limit' ? copy.endedLimit : connectionEndReason === 'silence' ? copy.endedSilence : copy.endedRemote;
  let startText = TEXTE.sprache.starten;
  if (connectionStatus === 'connecting') startText = copy.connecting;
  else if (connectionStatus === 'error') startText = copy.retry;
  else if (connectionStatus === 'ended') startText = copy.restart;
  const bild = <img src={NITA_BILD} alt="" width="48" height="48" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-home-mint/60" />;
  return (
    <Blatt titel={TEXTE.sprache.titel} schliessenLabel={copy.close} onClose={closePanel} kennung="nita" bild={bild}>
      <div className="space-y-3 text-base leading-6 text-home-midnight" data-nita-sprachfenster="">
        <p>{copy.text}</p>
        {!providerAllowed && <p className="text-home-slate">{copy.consentText}</p>}
        {!providerAllowed && <button type="button" onClick={allow} className={buttonClass('primary', 'w-full')} data-nita-erlauben="">{copy.allow}</button>}
        {providerAllowed && !sessionEndpoint && <p className="font-semibold" role="status" data-nita-status="vorbereitet">{copy.unavailable}</p>}
        {connectionStatus === 'ended' && <p className="font-semibold" role="status">{ende}</p>}
        {providerAllowed && sessionEndpoint && connectionStatus !== 'connected' && (
          <button type="button" onClick={connect} disabled={connectionStatus === 'connecting'} className={buttonClass('primary', 'w-full')} data-nita-starten="">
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
