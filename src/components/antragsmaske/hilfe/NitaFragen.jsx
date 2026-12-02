import React, { useEffect } from 'react';
import { NitaConsentWidget, requestNitaConsent } from '@/components/NitaConsentWidget';

// „Nita fragen“ (02.12.2026): das vorhandene Sprachfenster der allgemeinen Nita samt seiner Einwilligung, nachgeladen
// erst beim Klick. Auf den Antragsseiten nur das Fenster: die Kontaktleiste und ihr Hinweis bleiben verborgen, damit
// nichts doppelt am Rand steht. Die Sprachverbindung startet erst nach Freigabe im Fenster (wie überall auf healio.de).
// Der Knopf „Datenschutz-Einstellungen“ öffnet auf den Antragsseiten nichts (ConsentManager zeigt dort keine
// Einstellungen), darum bleibt er hier verborgen; die Datenschutzerklärung steht weiter im Fenster.
const STIL = '.healio-antrag-hilfe-nita .healio-nita-dock, .healio-antrag-hilfe-nita .healio-nita-teaser, .healio-antrag-hilfe-nita #healio-nita-panel button.underline { display: none !important; }';

export default function NitaFragen({ anfrage }) {
  // Läuft nach dem Einhängen des Fensters (Wirkungen der Kinder kommen zuerst), dann bei jedem weiteren Klick.
  useEffect(() => { requestNitaConsent('antrag_hilfe'); }, [anfrage]);
  return (
    <div className="healio-antrag-hilfe-nita" data-hilfe-nita-fenster="">
      <style>{STIL}</style>
      <NitaConsentWidget />
    </div>
  );
}
