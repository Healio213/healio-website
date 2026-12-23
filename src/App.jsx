
import React, { useEffect, useRef, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import LeadCaptureProvider from '@/components/LeadCaptureProvider';
import GuidedAppointmentDialog from '@/components/guided/GuidedAppointmentDialog';
import { GUIDED_CALLBACK_ENABLED, GUIDED_CALLBACK_PREVIEW, isGuidedCallbackRoute } from '@/lib/guided-callback';
import ScrollToTop from '@/components/ScrollToTop';
import Layout from '@/components/Layout';
import RouteNormalizer from '@/components/RouteNormalizer';
import VeterinaryLayout from '@/components/sections/veterinary/VeterinaryLayout';
import PerformanceMetrics from '@/components/PerformanceMetrics';
import { ConsentManager } from '@/components/ConsentManager';
import { NitaConsentWidget, isNitaHiddenRoute } from '@/components/NitaConsentWidget';
import { HEALIO_VOICE_CONTACT_ENABLED } from '@/config/contactChannels';
import WhatsAppContactButton from '@/components/WhatsAppContactButton';
import RueckrufHinweis from '@/components/RueckrufHinweis';
import { useReferrer, useReferrerLinks } from '@/hooks/useReferrer';
import { isCampaignLandingRoute } from '@/lib/campaign-landing';
import { getConsentState, hasConsent, subscribeConsent } from '@/lib/consent';
import { isAnalyticsExcludedRoute, setAnalyticsRouteBlocked, trackPageView } from '@/lib/analytics';
import {
  initializeMetaPixel,
  isMetaExcludedRoute,
  syncMetaConsent,
  trackMetaPageView,
  trackMetaViewContent,
} from '@/lib/meta-pixel';
import { isAltersvorsorgeRoute } from '@/lib/altersvorsorgeStartinfo';
import { initializeGoogleAds, syncGoogleAdsConsent } from '@/lib/google-ads';
import { installiereLeistungswegZaehler, zaehle } from '@/lib/anonyme-zaehler';
import { merkenAusserhalbLoeschen } from '@/lib/antragsmaske/merkenAusserhalb';

// Dynamic Lazy Imports for Code Splitting based on routes
const MainHomePage = React.lazy(() => import('@/pages/MainHomePage'));
const AboutPage = React.lazy(() => import('@/pages/AboutPage'));
const LeistungenPage = React.lazy(() => import('@/pages/LeistungenPage'));
const AmbulantPage = React.lazy(() => import('@/pages/AmbulantPage'));
const KassenbonusPage = React.lazy(() => import('@/pages/KassenbonusPage'));
const SchwangerschaftPage = React.lazy(() => import('@/pages/SchwangerschaftPage'));
const StationaerPage = React.lazy(() => import('@/pages/StationaerPage'));
const ZahnPage = React.lazy(() => import('@/pages/ZahnPage'));
const ImpressumPage = React.lazy(() => import('@/pages/ImpressumPage'));
const PressePage = React.lazy(() => import('@/pages/PressePage'));
const AgbPage = React.lazy(() => import('@/pages/AgbPage'));
const DatenschutzPage = React.lazy(() => import('@/pages/DatenschutzPage'));
const ErstinformationPage = React.lazy(() => import('@/pages/ErstinformationPage'));
const KontoLoeschenPage = React.lazy(() => import('@/pages/KontoLoeschenPage'));
const VeterinaryHomePage = React.lazy(() => import('@/pages/VeterinaryHomePage'));
const UnternehmenPage = React.lazy(() => import('@/pages/UnternehmenPage'));
const EmployerBavCalculatorPage = React.lazy(() => import('@/pages/EmployerBavCalculatorPage'));
const KassenBoostBridgePage = React.lazy(() => import('@/pages/KassenBoostBridgePage'));
const PartnerPage = React.lazy(() => import('@/pages/PartnerPage'));
const PraxisLeitfadenPage = React.lazy(() => import('@/pages/PraxisLeitfadenPage'));
const PraxisLeitfadenDankePage = React.lazy(() => import('@/pages/PraxisLeitfadenDankePage'));
const TreePage = React.lazy(() => import('@/pages/TreePage'));
const HebammenPage = React.lazy(() => import('@/pages/HebammenPage'));
const ZahnaerztePage = React.lazy(() => import('@/pages/ZahnaerztePage'));
const ZahnaerztePraxisChecklistePage = React.lazy(() => import('@/pages/ZahnaerztePraxisChecklistePage'));
const UnternehmenTeamVorteilPage = React.lazy(() => import('@/pages/UnternehmenTeamVorteilPage'));
const HeilberufePraxisMaterialPage = React.lazy(() => import('@/pages/HeilberufePraxisMaterialPage'));
const ZahnaerztePraxisMaterialPage = React.lazy(() => import('@/pages/ZahnaerztePraxisMaterialPage'));
const HeilberufeVorsorgePage = React.lazy(() => import('@/pages/HeilberufeVorsorgePage'));
const LebenshilfePage = React.lazy(() => import('@/pages/LebenshilfePage'));
const FallenAnkerPage = React.lazy(() => import('@/pages/FallenAnkerPage'));
const TabeaPage = React.lazy(() => import('@/pages/TabeaPage'));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'));
const KontaktPage = React.lazy(() => import('@/pages/KontaktPage'));
const PotenzialanalysePage = React.lazy(() => import('@/pages/PotenzialanalysePage'));
const ConfirmationPage = React.lazy(() => import('@/pages/ConfirmationPage'));
const AppEmailConfirmedPage = React.lazy(() => import('@/pages/AppEmailConfirmedPage'));
const AppPasswordResetPage = React.lazy(() => import('@/pages/AppPasswordResetPage'));
const TerminvereinbarungPage = React.lazy(() => import('@/pages/TerminvereinbarungPage'));
const BlogPage = React.lazy(() => import('@/pages/BlogPage'));
const BlogArticlePage = React.lazy(() => import('@/pages/BlogArticlePage'));
const AltersvorsorgedepotPage = React.lazy(() => import('@/pages/AltersvorsorgedepotPage'));
const AltersvorsorgedepotDankePage = React.lazy(() => import('@/pages/AltersvorsorgedepotDankePage'));
const AltersvorsorgeRatgeberPage = React.lazy(() => import('@/pages/AltersvorsorgeRatgeberPage'));
const AltersvorsorgeElternPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeElternPage'));
const AltersvorsorgeSelbststaendigePage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeSelbststaendigePage'));
const AltersvorsorgeRiesterPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeRiesterPage'));
const AltersvorsorgeUnter25Page = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeUnter25Page'));
const AltersvorsorgeElternzeitPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeElternzeitPage'));
const AltersvorsorgeRiesterKuendigenPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeRiesterKuendigenPage'));
const AltersvorsorgeEhepartnerPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeEhepartnerPage'));
const ZahnBehandlungStehtAnPage = React.lazy(() => import('@/pages/zahnAnlaesse/ZahnBehandlungStehtAnPage'));
const AltersvorsorgeKindergeldEndetPage = React.lazy(() => import('@/pages/altersvorsorgeZielgruppen/AltersvorsorgeKindergeldEndetPage'));
const BabyGeplantPage = React.lazy(() => import('@/pages/schwangerschaftAnlaesse/BabyGeplantPage'));
const OsteopathiePage = React.lazy(() => import('@/pages/ambulantAnlaesse/OsteopathiePage'));
const RatgeberPage = React.lazy(() => import('@/pages/RatgeberPage'));
const RatgeberArtikelPage = React.lazy(() => import('@/pages/RatgeberArtikelPage'));
const TikTokPage = React.lazy(() => import('@/pages/TikTokPage'));
const CheckLandingPage = React.lazy(() => import('@/pages/CheckLandingPage'));
const CheckDankePage = React.lazy(() => import('@/pages/CheckDankePage'));
const CheckBonusPage = React.lazy(() => import('@/pages/CheckBonusPage'));
const CheckBonusDankePage = React.lazy(() => import('@/pages/CheckBonusDankePage'));
const CheckBonusSchluesselPage = React.lazy(() => import('@/pages/CheckBonusSchluesselPage'));
const InstagramPage = React.lazy(() => import('@/pages/InstagramPage'));
// Prüfseite des Antrags am Telefon mit Nita (09.11.2026): eigenständig, noindex, ohne Messung.
const AntragPruefenPage = React.lazy(() => import('@/pages/AntragPruefenPage'));
// Antragsgespräch mit Nita (10.11.2026): eigenständig, noindex, ohne Messung, hinter HEALIO_ANTRAG_GESPRAECH_AKTIV.
const AntragAufnehmenPage = React.lazy(() => import('@/pages/AntragAufnehmenPage'));
// Eigene Antragsmaske je Sparte (12.11.2026): eigenständig, noindex, ohne Messung, je Sparte hinter antragsmaskeAktiv (contactChannels.js).
const AntragsmaskePage = React.lazy(() => import('@/pages/AntragsmaskePage'));

const AltersvorsorgeStartinfoPopup = React.lazy(() => import('@/components/ratgeber/AltersvorsorgeStartinfoPopup'));

// Loading Fallback Component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-white">
    <div className="w-8 h-8 border-4 border-[#25c990] border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const EnglishBlogArticleRedirect = () => {
  const { slug } = useParams();
  const { search, hash } = useLocation();

  return (
    <Navigate
      to={{ pathname: `/blog/${slug}`, search, hash }}
      replace
    />
  );
};

function App() {
  const location = useLocation();
  const lastTrackedPathRef = useRef(null);
  const lastMetaPathRef = useRef(null);
  const isPrivateCheckRoute = GUIDED_CALLBACK_PREVIEW || isAnalyticsExcludedRoute(location);
  const isGuidedSurface = GUIDED_CALLBACK_ENABLED && isGuidedCallbackRoute(location.pathname);
  const isPregnancy = location.pathname === '/schwangerschaft';
  // Meta-Zielseiten (19.10.2026): ablenkungsfrei, ohne Nita und ohne schwebenden WhatsApp-Knopf.
  const isCampaignLanding = isCampaignLandingRoute(location);
  // Prüfseite des Antrags (09.11.2026) und Antragsgespräch /antrag/aufnehmen (10.11.2026): ohne Nita und ohne WhatsApp,
  // auch bei anderer Schreibweise. Der Name isAntragPruefen bleibt, weil test:privacy ihn im Quelltext erwartet.
  const antragPfad = location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  // Dazu die eigene Antragsmaske /antrag/ambulant, /antrag/zahn, /antrag/stationaer (12.11.2026).
  const isAntragPruefen = ['/antrag/pruefen', '/antrag/aufnehmen', '/antrag/ambulant', '/antrag/zahn', '/antrag/stationaer', '/antrag/zahn-ukv'].includes(antragPfad);
  // Experiment 05.10.2026: auf /zahn sitzt WhatsApp in der Nita-Leiste (NitaQuickPill).
  const isDentalPage = location.pathname === '/zahn' || location.pathname === '/en/dental';
  // Experiment 06.10.2026: auch auf /ambulant und /stationaer sitzt WhatsApp am
  // Handy in der Nita-Leiste (vom Layout eingebunden, nur unter md). Der
  // schwebende Knopf entfällt dort unter 768 px; ab md bleibt er wie live.
  // /schwangerschaft hat den schwebenden Knopf ohnehin nie (isPregnancy).
  const isLeisteMobilePage = ['/ambulant', '/en/outpatient', '/stationaer', '/en/inpatient'].includes(location.pathname);
  const showWhatsAppFloating = !isGuidedSurface && !isPregnancy && !isDentalPage && !isCampaignLanding && !isAntragPruefen;
  // WhatsApp sitzt in Nitas Kontaktleiste, wo Nita zu sehen ist; sonst (z. B. Ratgeber) bleibt der eigene Knopf.
  const nitaDockVisible = HEALIO_VOICE_CONTACT_ENABLED && !isPregnancy && !isCampaignLanding && !isNitaHiddenRoute(location.pathname);
  // Ref-Code auf jeder Seite einfangen (z.B. healio.de/leistungen?ref=A7K2M9B4)
  // und beim Klick an Links zu healio.de und kassenboost.de anhängen.
  useReferrer();
  useReferrerLinks();

  useEffect(() => {
    // Performance monitoring for slow image load times
    if (window.PerformanceObserver) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (import.meta.env.DEV && entry.initiatorType === 'img' && entry.duration > 500) {
              console.warn(`[Perf] Slow image load detected: ${entry.name} took ${Math.round(entry.duration)}ms`);
            }
          });
        });
        observer.observe({ entryTypes: ['resource'] });
        return () => observer.disconnect();
      } catch (e) {
        console.error("PerformanceObserver error:", e);
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = location.pathname.startsWith('/en') ? 'en' : 'de';
  }, [location.pathname]);

  // Der Antrag merkt sich Eingaben (nur mit Schalter): Seitenwechsel aus den Maskenpfaden hinaus löscht den gemerkten Stand.
  useEffect(() => { merkenAusserhalbLoeschen(location.pathname); }, [location.pathname]);

  useEffect(() => {
    setAnalyticsRouteBlocked(isPrivateCheckRoute).catch(() => {});
    return () => {
      if (isPrivateCheckRoute) setAnalyticsRouteBlocked(false).catch(() => {});
    };
  }, [isPrivateCheckRoute]);

  useEffect(() => {
    const trackCurrentPage = (state) => {
      if (isPrivateCheckRoute || !hasConsent('analytics', state)) {
        lastTrackedPathRef.current = null;
        return;
      }
      if (lastTrackedPathRef.current === location.pathname) return;
      if (trackPageView(location.pathname)) lastTrackedPathRef.current = location.pathname;
    };

    trackCurrentPage(getConsentState());
    return subscribeConsent(trackCurrentPage);
  }, [isPrivateCheckRoute, location.pathname]);

  // Meta-Funnel: eigener Pfad, eigene Zustimmung. /zahn und /ambulant sind
  // hier bewusst erlaubt, /schwangerschaft und private Kampagnenquellen nicht.
  useEffect(() => { if (!GUIDED_CALLBACK_PREVIEW) return initializeMetaPixel(); }, []);

  // Anonymer Zähler ohne Cookies für Klicks zu den Leistungsseiten, auf allen
  // Seiten und unabhängig vom Cookie-Banner (src/lib/anonyme-zaehler.js).
  useEffect(() => { if (!GUIDED_CALLBACK_PREVIEW) return installiereLeistungswegZaehler(); }, []);

  // Seitenaufrufe anonym zählen (16.12.2026): nur die festen Seiten aus shared/anonyme-zaehler.js, nur der Pfad, höchstens
  // einmal je Seitenwechsel (nicht bei jedem Neuzeichnen), ohne Cookie und Kennung, nie bei eigenem Besuch oder Prüfläufen.
  useEffect(() => {
    if (GUIDED_CALLBACK_PREVIEW) return;
    zaehle('seitenaufruf', { vonPfad: location.pathname });
  }, [location.pathname]);

  useEffect(() => {
    if (GUIDED_CALLBACK_PREVIEW) return undefined;
    const trackMetaCurrentPage = (state) => {
      syncMetaConsent(state);
      if (isMetaExcludedRoute() || !hasConsent('marketing', state)) {
        lastMetaPathRef.current = null;
        return;
      }
      if (lastMetaPathRef.current === location.pathname) return;
      if (trackMetaPageView()) {
        lastMetaPathRef.current = location.pathname;
        trackMetaViewContent();
      }
    };

    trackMetaCurrentPage(getConsentState());
    return subscribeConsent(trackMetaCurrentPage);
  }, [location.pathname]);

  // Google Ads: eigener Pfad, dieselbe Zustimmung wie Meta. Ohne gesetzte
  // Konto-ID passiert hier gar nichts. Seitenaufrufe werden bewusst nicht
  // gemeldet, nur Rechnerstart und Anfrage.
  useEffect(() => { if (!GUIDED_CALLBACK_PREVIEW) return initializeGoogleAds(); }, []);

  useEffect(() => {
    if (GUIDED_CALLBACK_PREVIEW) return;
    syncGoogleAdsConsent();
  }, [location.pathname]);

  return (
    <LeadCaptureProvider>
      {GUIDED_CALLBACK_PREVIEW && <GuidedAppointmentDialog />}
      <PerformanceMetrics />
      <ScrollToTop />
      <ConsentManager />
      {/* Nita (Sprache) seit 04.11.2026 auch auf den Leistungsseiten: Dort öffnen „Frag Nita“ und die Sprachknöpfe im Ablauf dieses Fenster.
          Kontaktleiste in der Mitte des rechten Randes mit WhatsApp dort, wo bisher der schwebende WhatsApp-Knopf saß; am Handy
          entfällt sie auf Seiten mit der Nita-Leiste unten (ambulant, stationär, Zahn). */}
      {!isPregnancy && !isCampaignLanding && !isAntragPruefen && <NitaConsentWidget whatsapp={showWhatsAppFloating} mobileHidden={isLeisteMobilePage || isDentalPage} />}
      {showWhatsAppFloating && !nitaDockVisible && (
        isLeisteMobilePage
          ? <div className="hidden md:contents"><WhatsAppContactButton /></div>
          : <WhatsAppContactButton />
      )}
      {isAltersvorsorgeRoute(location.pathname) && <Suspense fallback={null}><AltersvorsorgeStartinfoPopup /></Suspense>}
      {/* Rückruf-Hinweis „Sprich mit einem Experten“ wie auf kassenboost.de (04.11.2026), Seiten in src/lib/rueckruf.js. */}
      <RueckrufHinweis />
      <RouteNormalizer>
        <Toaster />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* German routes (default) */}
            <Route path="/" element={<Layout />}>
              <Route index element={<MainHomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="leistungen" element={<LeistungenPage />} />
              <Route path="kassenboost" element={<KassenBoostBridgePage />} />
              <Route path="unternehmen" element={<UnternehmenPage />} />
              <Route path="unternehmen/vorsorge-rechner" element={<EmployerBavCalculatorPage />} />
              <Route path="unternehmen/team-vorteil" element={<UnternehmenTeamVorteilPage />} />
              <Route path="betriebliche-vorsorge" element={<Navigate to="/unternehmen" replace />} />
              <Route path="bav-bkv" element={<Navigate to="/unternehmen" replace />} />
              <Route path="partner" element={<PartnerPage />} />
              <Route path="partner/leitfaden" element={<PraxisLeitfadenPage />} />
              <Route path="partner/leitfaden/danke" element={<PraxisLeitfadenDankePage />} />
              <Route path="hebammen" element={<HebammenPage />} />
              <Route path="zahnaerzte" element={<ZahnaerztePage />} />
              <Route path="zahnaerzte/praxis-checkliste" element={<ZahnaerztePraxisChecklistePage />} />
              <Route path="zahnaerzte/praxis-material" element={<ZahnaerztePraxisMaterialPage />} />
              <Route path="heilberufe-vorsorge" element={<HeilberufeVorsorgePage />} />
              <Route path="heilberufe-vorsorge/praxis-material" element={<HeilberufePraxisMaterialPage />} />
              <Route path="lebenshilfe" element={<LebenshilfePage />} />
              <Route path="fallen-anker" element={<FallenAnkerPage />} />
              <Route path="tabea" element={<TabeaPage />} />
              <Route path="heilpraktiker-vorsorge" element={<Navigate to="/heilberufe-vorsorge" replace />} />
              <Route path="osteopathen-vorsorge" element={<Navigate to="/heilberufe-vorsorge" replace />} />
              <Route path="praxis-absicherung" element={<Navigate to="/heilberufe-vorsorge" replace />} />
              <Route path="kontakt" element={<KontaktPage />} />
              <Route path="terminvereinbarung" element={<TerminvereinbarungPage />} />
              <Route path="ambulant" element={<AmbulantPage />} />
              <Route path="ambulant/osteopathie" element={<OsteopathiePage />} />
              <Route path="kassenbonus" element={<KassenbonusPage />} />
              <Route path="schwangerschaft" element={<SchwangerschaftPage />} />
              <Route path="schwangerschaft/baby-geplant" element={<BabyGeplantPage />} />
              <Route path="heilpraktiker-zusatzversicherung" element={<Navigate to="/ambulant" replace />} />
              <Route path="Ambulante-zusatzversicherung" element={<Navigate to="/ambulant" replace />} />
              <Route path="zahn" element={<ZahnPage />} />
              <Route path="zahn/behandlung-steht-an" element={<ZahnBehandlungStehtAnPage />} />
              <Route path="healio-zahnzusatz" element={<Navigate to="/zahn" replace />} />
              <Route path="stationaer" element={<StationaerPage />} />
              <Route path="klinik-upgrade" element={<Navigate to="/stationaer" replace />} />
              <Route path="presse" element={<PressePage />} />
              <Route path="impressum" element={<ImpressumPage />} />
              <Route path="agb" element={<AgbPage />} />
              <Route path="datenschutz" element={<DatenschutzPage />} />
              <Route path="erstinformation" element={<ErstinformationPage />} />
              <Route path="konto-loeschen" element={<KontoLoeschenPage />} />
              <Route path="blog" element={<BlogPage />} />
              <Route path="blog/:slug" element={<BlogArticlePage />} />
              {/* Ratgeber und Advertorials: nur im deutschen Baum. */}
              <Route path="ratgeber" element={<RatgeberPage />} />
              <Route path="altersvorsorgedepot" element={<AltersvorsorgedepotPage />} />
              <Route path="altersvorsorgedepot/danke" element={<AltersvorsorgedepotDankePage />} />
              <Route path="altersvorsorgedepot/eltern" element={<AltersvorsorgeElternPage />} />
              <Route path="altersvorsorgedepot/selbststaendige" element={<AltersvorsorgeSelbststaendigePage />} />
              <Route path="altersvorsorgedepot/riester" element={<AltersvorsorgeRiesterPage />} />
              <Route path="altersvorsorgedepot/unter-25" element={<AltersvorsorgeUnter25Page />} />
              <Route path="altersvorsorgedepot/elternzeit" element={<AltersvorsorgeElternzeitPage />} />
              <Route path="altersvorsorgedepot/riester-kuendigen" element={<AltersvorsorgeRiesterKuendigenPage />} />
              <Route path="altersvorsorgedepot/ehepartner" element={<AltersvorsorgeEhepartnerPage />} />
              <Route path="altersvorsorgedepot/kindergeld-endet" element={<AltersvorsorgeKindergeldEndetPage />} />
              <Route path="ratgeber/altersvorsorgedepot" element={<AltersvorsorgeRatgeberPage />} />
              <Route path="ratgeber/:slug" element={<RatgeberArtikelPage />} />
            </Route>

            {/* English routes */}
            <Route path="/en" element={<Layout />}>
              <Route index element={<MainHomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="services" element={<LeistungenPage />} />
              <Route path="kassenboost" element={<KassenBoostBridgePage />} />
              <Route path="companies" element={<UnternehmenPage />} />
              <Route path="companies/pension-calculator" element={<EmployerBavCalculatorPage />} />
              <Route path="corporate-benefits" element={<Navigate to="/en/companies" replace />} />
              <Route path="partner" element={<PartnerPage />} />
              <Route path="midwives" element={<HebammenPage />} />
              <Route path="healthcare-professionals-protection" element={<HeilberufeVorsorgePage />} />
              <Route path="contact" element={<KontaktPage />} />
              <Route path="appointment" element={<TerminvereinbarungPage />} />
              <Route path="outpatient" element={<AmbulantPage />} />
              <Route path="health-insurance-bonus" element={<KassenbonusPage />} />
              <Route path="dental" element={<ZahnPage />} />
              <Route path="healio-dental" element={<Navigate to="/en/dental" replace />} />
              <Route path="inpatient" element={<StationaerPage />} />
              <Route path="hospital-upgrade" element={<Navigate to="/en/inpatient" replace />} />
              <Route path="legal-notice" element={<ImpressumPage />} />
              <Route path="terms" element={<AgbPage />} />
              <Route path="privacy" element={<DatenschutzPage />} />
              <Route path="initial-information" element={<ErstinformationPage />} />
              <Route path="blog" element={<BlogPage />} />
              <Route path="blog/:slug" element={<EnglishBlogArticleRedirect />} />
            </Route>

            {/* Meta-Zielseiten (19.10.2026): ohne Layout, nur Logo, Impressum und Datenschutz */}
            <Route path="/check/naturheilkunde" element={<CheckLandingPage variant="naturheilkunde" />} />
            <Route path="/check/naturheilkunde/danke" element={<CheckDankePage variant="naturheilkunde" />} />
            <Route path="/check/schwangerschaft" element={<CheckLandingPage variant="schwangerschaft" />} />
            <Route path="/check/schwangerschaft/danke" element={<CheckDankePage variant="schwangerschaft" />} />
            {/* Bonus-Check (08.12.2026, Funnel-Bauplan): Bonusrechner und Eintragung, noindex, nicht in der Sitemap */}
            <Route path="/check/bonus" element={<CheckBonusPage />} />
            <Route path="/check/bonus/danke" element={<CheckBonusDankePage />} />
            {/* Bestätigung und Abmeldung der Eintragung (09.12.2026): noindex, ohne Messung */}
            <Route path="/check/bonus/bestaetigt" element={<CheckBonusSchluesselPage art="bestaetigen" />} />
            <Route path="/check/bonus/abmelden" element={<CheckBonusSchluesselPage art="abmelden" />} />

            {/* App Healio Tree (23.12.2026): am Rechner QR-Code, Handys leitet vercel.json vorher in den passenden Store */}
            <Route path="/tree" element={<TreePage />} />

            {/* Prüfseite des Antrags (09.11.2026): ohne Layout, noindex, kein Tracking.
                Links zur Seite nur als echte Seitennavigation (Mail-Link), damit keine
                Mess-Skripte einer vorherigen Seite im selben Dokument laufen. */}
            <Route path="/antrag/pruefen" element={<AntragPruefenPage />} />
            {/* Antragsgespräch mit Nita (10.11.2026): ohne Layout, noindex, kein Tracking, Einstieg nur als echte Seitennavigation. */}
            <Route path="/antrag/aufnehmen" element={<AntragAufnehmenPage />} />
            {/* Eigene Antragsmaske (12.11.2026): ohne Layout, noindex, kein Tracking, Gesundheitsangaben und IBAN nur im Arbeitsspeicher. */}
            <Route path="/antrag/ambulant" element={<AntragsmaskePage sparte="ambulant" />} />
            <Route path="/antrag/zahn" element={<AntragsmaskePage sparte="zahn" />} />
            <Route path="/antrag/stationaer" element={<AntragsmaskePage sparte="stationaer" />} />
            <Route path="/antrag/zahn-ukv" element={<AntragsmaskePage sparte="zahn-ukv" />} />

            {/* TikTok Bio-Link — standalone, ohne Layout/Header/Footer */}
            <Route path="/tiktok" element={<TikTokPage />} />
            <Route path="/en/tiktok" element={<TikTokPage />} />

            {/* Instagram Bio-Link — standalone, ohne Layout/Header/Footer */}
            <Route path="/instagram" element={<InstagramPage />} />
            <Route path="/en/instagram" element={<InstagramPage />} />

            <Route path="/potenzialanalyse" element={<PotenzialanalysePage />} />
            <Route path="/en/potential-analysis" element={<PotenzialanalysePage />} />
            <Route path="/confirmation" element={<ConfirmationPage />} />
            <Route path="/en/confirmation" element={<ConfirmationPage />} />
            <Route path="/app-bestaetigt" element={<AppEmailConfirmedPage />} />
            <Route path="/reset-password" element={<AppPasswordResetPage />} />
            <Route path="/auth/confirmed" element={<Navigate to="/app-bestaetigt" replace />} />

            <Route element={<VeterinaryLayout />}>
               <Route path="/tierkrankenversicherung" element={<VeterinaryHomePage />} />
               <Route path="/en/pet-insurance" element={<VeterinaryHomePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteNormalizer>
    </LeadCaptureProvider>
  );
}

export default App;
