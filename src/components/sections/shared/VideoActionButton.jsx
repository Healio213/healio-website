import React from 'react';

// Knopf direkt unter einem Erklärfilm (Feld `action` der ExplainerVideoCard), im Mint-Stil
// der Seite. Ohne Kind ein einfacher Rahmen für Knopf und Hinweiszeile: der Aufrufer reicht
// den Link (z. B. LeadCaptureLink in den Antrag) als `children` hinein.
export const videoActionButtonClass = 'inline-flex min-h-14 w-full items-center justify-center rounded-full bg-home-mint px-7 font-display text-base font-extrabold text-home-midnight shadow-[0_16px_42px_rgba(37,201,144,0.3)] transition hover:-translate-y-0.5 hover:bg-home-mint-active focus:outline-none focus-visible:ring-2 focus-visible:ring-home-mint focus-visible:ring-offset-4 motion-reduce:transform-none sm:w-auto';

const VideoActionButton = ({ hint, children }) => (
  <>
    {children}
    {hint && <p className="mt-2 text-sm text-slate-600">{hint}</p>}
  </>
);

export default VideoActionButton;
