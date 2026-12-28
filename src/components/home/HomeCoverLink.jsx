import React, { forwardRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';

// Hauptknopf der Startseite (28.12.2026): führt zu den drei Schutzkarten auf der Seite.
// Am Rechner heißt der sichtbare Abschnitt desktop-home-products, am Handy schutz
// (gleiche Zuordnung wie in ScrollToTop.jsx für den Aufruf von außen).
const HomeCoverLink = forwardRef(({ placement, children, onClick, ...props }, ref) => {
  const reduceMotion = useReducedMotion();
  const handleClick = (event) => {
    onClick?.(event);
    trackEvent('home_schutz_waehlen', { placement });
    const node = ['desktop-home-products', 'schutz']
      .map((id) => document.getElementById(id))
      .find((element) => element?.getClientRects().length);
    if (!node) return;
    event.preventDefault();
    // Erst nach dem Schließen des Handymenüs scrollen, solange sperrt es die Seite.
    window.setTimeout(() => node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }), 0);
    window.history.replaceState(window.history.state, '', '#schutz');
  };
  return <a {...props} ref={ref} href="#schutz" data-home-cover-link={placement} onClick={handleClick}>{children}</a>;
});
HomeCoverLink.displayName = 'HomeCoverLink';
export default HomeCoverLink;
