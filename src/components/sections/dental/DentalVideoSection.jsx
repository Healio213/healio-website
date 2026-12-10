import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { trackEvent } from '@/lib/analytics';
import { trackMetaRechnerStart } from '@/lib/meta-pixel';
import ExplainerVideoCard from '@/components/sections/shared/ExplainerVideoCard';
import { getDentalContent } from './dentalContent';
import { scrollToZahnCheck } from './zahnCheckScroll';

const DentalVideoSection = () => {
  const { lang } = useLanguage();
  const reduceMotion = useReducedMotion();
  const content = useMemo(() => getDentalContent(lang).video, [lang]);

  // Der Film endet mit der Aufforderung, den Zahn-Check zu starten. Der Knopf nimmt
  // denselben Weg wie die anderen Knöpfe zum Check (weiches Rollen, Meta-Zählung) und
  // setzt den Fokus auf das Ziel. Die Antworten im Check bleiben frei von Messung.
  const zumCheck = (event) => {
    event.preventDefault();
    trackEvent('zahn_check_start_klick', { herkunft: 'video' });
    trackMetaRechnerStart();
    const target = scrollToZahnCheck(reduceMotion);
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  return (
    <ExplainerVideoCard
      id="zahn-erklaervideo"
      videoSrc="/videos/erklaerfilme/erklaervideo-zahn-v3b.mp4"
      poster="/videos/erklaerfilme/erklaervideo-zahn-v3b-poster.jpg"
      captionsSrc="/videos/erklaerfilme/erklaervideo-zahn-v3b-de.vtt"
      eyebrow={content.eyebrow}
      title={content.title}
      badge={content.badge}
      subtitle={content.subtitle}
      disclosure={content.disclosure}
      ariaLabel={content.aria}
      className="bg-[#fffaf0]"
      action={(
        <>
          <a
            href="#zahn-check"
            onClick={zumCheck}
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-home-mint px-7 font-display text-base font-extrabold text-home-midnight shadow-[0_16px_42px_rgba(37,201,144,0.3)] transition hover:-translate-y-0.5 hover:bg-home-mint-active focus:outline-none focus-visible:ring-2 focus-visible:ring-home-mint focus-visible:ring-offset-4 motion-reduce:transform-none sm:w-auto"
          >
            Zahn-Check starten<ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <p className="mt-2 text-sm text-slate-600">Dauert etwa eine Minute</p>
        </>
      )}
    />
  );
};

export default DentalVideoSection;
