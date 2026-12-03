import React, { Suspense } from 'react';
import { HilfeGrenze, nachladbar } from './hilfe/kontext';

// Hinweis „Schön, dass du wieder da bist“ nachgeladen (zweite Runde: hält den fest geladenen Baustein klein). Geladen
// wird, sobald ein gemerkter Stand gelesen ist; lädt er nicht, fehlt nur der Hinweis, die Maske läuft weiter.
const WIEDER_DA = nachladbar(() => import('./WiederDa'));
export const ladeWiederDa = () => { WIEDER_DA.hole().catch(() => {}); };

export function WiederDaNachgeladen(props) {
  return (
    <HilfeGrenze teil={WIEDER_DA}>
      <Suspense fallback={null}><WIEDER_DA.Komp {...props} /></Suspense>
    </HilfeGrenze>
  );
}
