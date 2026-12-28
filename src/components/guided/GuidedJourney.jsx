import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { getGuidedHomeContent } from '@/components/home/guidedHomeContent';
import MobileSwipeRow from '@/components/ui/MobileSwipeRow';
import FriendlyIcon from '@/components/ui/FriendlyIcon';

export default function GuidedJourney({ product = 'any', className = '', showImages = false }) {
  const { lang } = useLanguage();
  const copy = getGuidedHomeContent(lang);
  return (
    <section id={`begleiteter-abschluss-${product}`} data-guided-journey data-healio-nita-avoid className={`bg-[#EFF8F3] py-12 text-home-midnight md:py-16 ${className}`}>
      <div className="healio-container px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.025em] md:text-4xl">{copy.journeyTitle}</h2>
          <p className="mt-3 max-w-[56ch] text-base leading-7 text-[#355248]">{copy.journeyText}</p>
        </div>
        <ol role="list" className="mt-8 grid list-none gap-8 p-0 md:grid-cols-3 md:gap-10">
          {copy.steps.map(({ kind, tone, title, text }) => (
            <li key={title} className="grid list-none grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 md:block">
              <FriendlyIcon kind={kind} tone={tone} size="lg" className="!h-16 !w-16 md:!h-20 md:!w-20" />
              <h3 className="font-display text-lg font-bold leading-snug md:mt-5">{title}</h3>
              <p className="col-span-2 max-w-[38ch] text-base leading-7 text-[#355248] md:mt-2">{text}</p>
            </li>
          ))}
        </ol>
        {showImages && (
          <div className="mt-8">
            <MobileSwipeRow label={copy.picturesLabel} desktopClassName="md:grid md:grid-cols-3 md:gap-6">
              {copy.steps.map(({ scene, alt }) => (
                <img key={scene} src={`/images/home-cards/${scene}.webp`} alt={alt} width="720" height="540" loading="lazy" className="h-auto w-full rounded-2xl object-contain" />
              ))}
            </MobileSwipeRow>
          </div>
        )}
      </div>
    </section>
  );
}
