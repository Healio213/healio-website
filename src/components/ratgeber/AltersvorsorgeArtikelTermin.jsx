import React from 'react';
import AltersvorsorgeTermin from '@/components/sections/altersvorsorge/AltersvorsorgeTermin';
import FriendlyIcon from '@/components/ui/FriendlyIcon';

/**
 * Letzter Schritt in jedem Ratgeber zur Altersvorsorge: der Termin
 * (Franks Auftrag 28.12.2026). Kein Druck, keine Frist, unverbindlich.
 */
const TEXTE = {
  riester: {
    ueberschrift: 'Behalten, ruhen lassen oder wechseln?',
    text: 'Das sehen wir, wenn dein Vertrag auf dem Tisch liegt. Halt für den Termin deine letzte Jahresmitteilung bereit. Bis dahin gilt: nicht kündigen, erst prüfen.',
  },
  standard: {
    ueberschrift: 'Und was heißt das für dich?',
    text: 'Das klären wir an deinem Beispiel: ob dir die Zulage zusteht, welcher Beitrag passt und was der Vertrag kostet. Per Video oder Telefon, unverbindlich.',
  },
};

const AltersvorsorgeArtikelTermin = ({ article }) => {
  const text = article.cluster === 'riester' ? TEXTE.riester : TEXTE.standard;
  return (
    <section
      id="termin"
      data-altersvorsorge-artikel-termin
      aria-labelledby="artikel-termin-heading"
      className="mt-10 scroll-mt-28 rounded-[1.75rem] bg-gradient-to-br from-[#061a26] via-[#064b3d] to-[#03362f] p-6 text-white sm:mt-14 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <FriendlyIcon kind="advisor" tone="mint" size="md" className="shrink-0" />
        <div className="min-w-0">
          <h2 id="artikel-termin-heading" className="font-display text-2xl font-extrabold leading-snug">{text.ueberschrift}</h2>
          <p className="mt-2 text-base leading-7 text-white/90 sm:text-lg sm:leading-8">{text.text}</p>
        </div>
      </div>
      <AltersvorsorgeTermin placement="article_end" dunkel className="mt-6" />
    </section>
  );
};

export default AltersvorsorgeArtikelTermin;
