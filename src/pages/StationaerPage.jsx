import React from 'react';
import { GUIDED_CALLBACK_ENABLED } from '@/lib/guided-callback';
import { useTranslation } from 'react-i18next';
import SEOHead from '@/components/SEOHead';
import { createFAQSchema, createServiceSchema } from '@/lib/createSchemaMarkup';
import { useLanguage } from '@/hooks/useLanguage';
import StationaerHero from '@/components/sections/stationaer/StationaerHero';
import StationaerRoomCosts from '@/components/sections/stationaer/StationaerRoomCosts';
import DesktopLead from '@/components/desktop/DesktopLead';
import StationaerTariffSelector from '@/components/sections/stationaer/StationaerTariffSelector';
import StationaerBenefits from '@/components/sections/stationaer/StationaerBenefits';
import StationaerFamily from '@/components/sections/stationaer/StationaerFamily';
import StationaerTrustFaq from '@/components/sections/stationaer/StationaerTrustFaq';
import StationaerBayerischeAlternative from '@/components/sections/stationaer/StationaerBayerischeAlternative';
import AmbulantIKKWechsel from '@/components/sections/ambulant/AmbulantIKKWechsel';
import HealioAwardsRow from '@/components/sections/shared/HealioAwardsRow';
import ZweiWegeFinanzierung from '@/components/sections/shared/ZweiWegeFinanzierung';
import CompactBonusFeature from '@/components/sections/shared/CompactBonusFeature';
import SalesAiAssist from '@/components/sections/shared/SalesAiAssist';
import ZielseitenKontakt from '@/components/sections/shared/ZielseitenKontakt';
import ExplainerVideoCard from '@/components/sections/shared/ExplainerVideoCard';
import VideoActionButton, { videoActionButtonClass } from '@/components/sections/shared/VideoActionButton';
import LeadCaptureLink from '@/components/LeadCaptureLink';
import { useReferrer } from '@/hooks/useReferrer';
import { buildSdkUrl, trackSdkClick } from '@/lib/sdk-url';
import { trackEvent } from '@/lib/analytics';

// Mobile Reihenfolge (unter md): Die Abschnitte stehen als Geschwister in einem
// Flex-Container und bekommen über "order" ihren Platz im Besucher-Ablauf:
// Einstieg, Erklärvideo, Kostenhilfe, Siegel, Tarif wählen, weitere Tarife, Details,
// Finanzierung und Bonus, Familie, Fragen. Familie
// steht mobil hinter dem Bonus, damit die Finanzierung früher kommt und der
// Kontaktblock nicht erst nach rund 14 Bildschirmen auftaucht (Experiment
// Handy-Conversion 10/2026). Ab md (768 px) gilt
// "md:order-none", der Container ist wieder ein Block und alles steht in der
// Reihenfolge des Quelltexts wie bisher. Der Umhüllende ist ein normales
// Block-Element ohne eigenes Aussehen.
const Slot = ({ order, children }) => <div className={`${order} md:order-none`}>{children}</div>;

const StationaerPage = () => {
  const { t } = useTranslation('stationaer');
  const { t: tSeo } = useTranslation('seo');
  const { lang } = useLanguage();
  const referrer = useReferrer();
  // Knopf unter dem Film: direkt in den Antrag für den Klinikschutz, ohne vorgewählten Tarif,
  // damit SP1, SP2 und SPU dort verglichen werden (Franks Vorgabe 20.11.2026: kein Umweg über einen Seitenabschnitt).
  const videoAntragUrl = buildSdkUrl({ ref: referrer, tarifTypes: 'Stationär' });
  const canonicalUrl = lang === 'en' ? 'https://healio.de/en/inpatient' : 'https://healio.de/stationaer';
  const faqItems = t('refresh.faq.items', { returnObjects: true });
  const faqs = Array.isArray(faqItems) ? faqItems : [];
  const schemaMarkup = [
    createServiceSchema(),
    createFAQSchema(faqs.map((item) => ({ question: item.q, answer: item.a }))),
  ];

  return (
    <>
      <SEOHead
        title={tSeo('stationaer.title')}
        description={tSeo('stationaer.description')}
        canonicalUrl={canonicalUrl}
        ogTitle={tSeo('stationaer.title')}
        ogDescription={tSeo('stationaer.description')}
        ogImage="https://healio.de/images/healio-linkvorschau-v3.jpg"
        ogUrl={canonicalUrl}
        schemaMarkup={schemaMarkup}
      />
      <article className="flex flex-col md:block">
        <Slot order="order-1">
          <DesktopLead surface="stationaer" language={lang} />
          <div className="lg:hidden">
            <StationaerHero />
          </div>
        </Slot>
        {lang === 'de' && (
          <Slot order="order-2">
            <ExplainerVideoCard
              id="stationaer-erklaervideo"
              videoSrc="/videos/erklaerfilme/erklaervideo-stationaer-v6.mp4"
              poster="/videos/erklaerfilme/erklaervideo-stationaer-v6-poster.jpg"
              captionsSrc="/videos/erklaerfilme/erklaervideo-stationaer-v6-de.vtt"
              eyebrow={t('refresh.video.eyebrow')}
              title={t('refresh.video.title')}
              disclosure="Bereits eingetretene Versicherungsfälle sind nicht versicherbar; Annahme nach Gesundheitsprüfung (beim Unfalltarif SPU ohne). Leistungen und Grenzen richten sich nach dem gewählten Tarif und den jeweiligen Versicherungsbedingungen. Der Unfalltarif SPU gilt ausschließlich nach einem Unfall. Wie viel dein Kassenbonus oder ein niedrigerer Zusatzbeitrag ausgleicht, hängt von deiner Krankenkasse und deinen Aktivitäten ab. Wir rechnen es individuell für dich aus. Mit KI erstellt (Bild und Stimme)."
              ariaLabel={t('refresh.video.aria')}
              className="bg-[#f4f8f6]"
              action={(
                <VideoActionButton hint="Einbettzimmer, Wahlarzt oder Unfallschutz direkt vergleichen">
                  <LeadCaptureLink
                    href={videoAntragUrl}
                    trackingCategory="sdk-stationaer"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-stationaer-video-cta=""
                    onClick={() => {
                      trackEvent('stationaer_video_klinikschutz_klick', { herkunft: 'video' });
                      trackSdkClick('stationaer-video', referrer);
                    }}
                    className={videoActionButtonClass}
                  >
                    Klinikschutz auswählen
                  </LeadCaptureLink>
                </VideoActionButton>
              )}
            />
          </Slot>
        )}
        <Slot order="order-3">
          <StationaerRoomCosts />
        </Slot>
        <Slot order="order-4">
          <HealioAwardsRow size="large" productSet="stationaer" mobileWithIkk />
        </Slot>
        <Slot order="order-6">
          <StationaerTariffSelector />
        </Slot>
        {/* Zweiter Klinik-Versicherer direkt nach der SDK-Tarifwahl. */}
        <Slot order="order-7">
          <StationaerBayerischeAlternative />
        </Slot>
        {/* Die konkreten Tarifwege stehen vor den ausführlichen SDK-Details,
            damit die Einbettzimmer-Alternative auf Mobil früh erreichbar ist. */}
        <Slot order="order-7">
          <StationaerBenefits />
        </Slot>
        {/* Familie, Kinder und Hebamme: mobil hinter Finanzierung und Bonus
            (order-13). Der Anker #familie
            bleibt erreichbar, ab md ändert sich die Reihenfolge nicht. */}
        <Slot order="order-[13]">
          <StationaerFamily />
        </Slot>
        {/* Frank 01.11.2026: Die Bonus-Brücke entfällt. Zwei Wege, Bonusrechner
            und IKK-Karte erklären die Finanzierung bereits; der Link zu
            /kassenboost steht deshalb hier auch mobil. */}
        <Slot order="order-9">
          <ZweiWegeFinanzierung produkt="stationaer" mobileSwipe />
        </Slot>
        <Slot order="order-11">
          <CompactBonusFeature
            className="bg-[#fbfaf7]"
            mobileSwipe
            calculatorProps={{
              tarifTypes: 'Stationär',
              defaultMonatsbeitrag: 33.41,
              tariffInfoText: t('bonusRechner.tariffInfo'),
              effectiveLabel: t('bonusRechner.effectiveLabel'),
              effectiveValue: t('bonusRechner.effectiveValue'),
              effectiveNote: t('bonusRechner.effectiveNote'),
              bonusPayoutText: lang === 'en'
                ? 'With SP1 and SP2 your statutory-insurer bonus usually offsets part of the eligible hospital-plan premium, with the affordable SPU often all of it. The applicable bonus and tariff terms determine the result.'
                : 'Bei SP1 und SP2 gleicht dein Kassenbonus den anrechenbaren Beitrag deines Klinikschutzes meist teilweise aus, beim günstigen SPU oft ganz. Maßgeblich sind die aktuellen Bonus- und Tarifbedingungen.',
            }}
          />
        </Slot>
        {/* Brücken-Strecke nach dem Bonusrechner, wie auf /ambulant. */}
        <Slot order="order-12">
          <AmbulantIKKWechsel variant="stationaer" mobileSwipe sealsInMobileAwardsRow />
        </Slot>
        <Slot order="order-[14]">
          {!GUIDED_CALLBACK_ENABLED && <SalesAiAssist className="bg-[#fbfaf7]" />}
        </Slot>
        {/* Gleicher Kontaktblock wie auf /ambulant und /zahn (Marktanalyse W6).
            Mobil direkt hinter Tarifwahl und zweitem Versicherer (order-8),
            damit eine Rückfrage früh möglich ist (Experiment Handy-Conversion
            10/2026); ab md bleibt er am Ende vor den Fragen. */}
        <Slot order="order-8">
          {!GUIDED_CALLBACK_ENABLED && <ZielseitenKontakt placement="stationaer" className="bg-[#fbfaf7]" />}
        </Slot>
        <Slot order="order-last">
          <StationaerTrustFaq />
        </Slot>
      </article>
    </>
  );
};

export default StationaerPage;
