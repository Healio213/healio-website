
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Menu, X, ArrowRight, Calculator, ChevronDown, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useReferrer } from '@/hooks/useReferrer';
import { buildSdkUrl, trackSdkClick } from '@/lib/sdk-url';
import { KASSENBOOST_COMPARE_URL } from '@/config/kassenBoost';
import LeadCaptureLink from '@/components/LeadCaptureLink';
import { direkteMaske } from '@/components/LeadCaptureProvider';
import { useStationaerSelection } from '@/lib/stationaer-selection';
import { useAmbulantStufe } from '@/lib/ambulant-stufe';
import { useAmbulantGeburtsjahr } from '@/lib/ambulant-geburtsjahr';
import GuidedCallbackButton from '@/components/guided/GuidedCallbackButton';
import { scrollToTarget } from '@/components/guided/SelfServiceEntryActions';
import { GUIDED_CALLBACK_ENABLED, getGuidedProduct } from '@/lib/guided-callback';
import { UKV_URL } from '@/components/sections/dental/dentalLinks';
import { trackGoogleAdsAntrag } from '@/lib/google-ads';
import { KOPF_RUECKFALL, useSeitenLeistungsziel } from '@/lib/seitenLeistungsziel';

const AnimatedLeadCaptureLink = motion(LeadCaptureLink);

const AMBULANT_CTA_DELAY_MS = 30_000;
// Experiment Handy-Conversion 10/2026: Unter md (768 px) erscheint der Knopf
// „Beitrag berechnen“ auf /ambulant nicht erst nach 30 Sekunden, sondern nach
// einer Wischtiefe von eineinhalb Bildschirmen (die Brillen-Karte als Anker ist
// seit 01.11.2026 entfallen). Ab md bleibt es bei der Zeit.
const AMBULANT_CTA_SCROLL_SCREENS = 1.5;
const PHONE_MAX_WIDTH = 767;

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [ambulantCtaReady, setAmbulantCtaReady] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);
  const location = useLocation();
  const { t } = useTranslation('common');
  const { lang, getPath, switchLanguage } = useLanguage();
  const referrer = useReferrer();
  const isHome = location.pathname === '/' || location.pathname === '/en';
  const isServices = location.pathname === '/leistungen' || location.pathname === '/en/services';
  const isAmbulant = location.pathname === '/ambulant' || location.pathname === '/en/outpatient';
  const isPregnancy = location.pathname === '/schwangerschaft';
  const isDental = location.pathname === '/zahn' || location.pathname === '/en/dental';
  const isInpatient = location.pathname === '/stationaer' || location.pathname === '/en/inpatient';
  const guidedSurface = GUIDED_CALLBACK_ENABLED && (isHome || isAmbulant || isDental || isInpatient);
  const guidedProduct = getGuidedProduct(location.pathname);
  // Frank 01.11.2026: Auf den Produktseiten führt der Kopfknopf zum Onlineabschluss,
  // nur die Startseite behält den Termin.
  const selfServiceTarget = guidedSurface ? { ambulant: 'tarifwahl', zahn: 'zahn-check', stationaer: 'tarife' }[guidedProduct] : undefined;
  // Frank 20.11.2026: Steht „abschließen“ oben, öffnet der Knopf gleich den Antrag,
  // nicht erst die Tarifwahl. Für Stationär und (seit 21.11.2026) Ambulant auf deutschen
  // Seiten mit direkter Maske (LeadCaptureProvider, direkteMaske) zeigt er auf den
  // SDK-Rechner mit dem gewählten Tarif bzw. der gewählten Stufe; LeadCaptureLink führt
  // dann in /antrag/stationaer bzw. /antrag/ambulant. Seit 22.11.2026 auf /zahn ebenso: ein
  // Zahn-Link, den LeadCaptureLink in den Einstieg der gemeinsamen Maske /antrag/zahn lenkt
  // (die Weiche wählt die Gesellschaft, der Link legt keine fest). Sonst wie bisher.
  const stationaerTarif = useStationaerSelection();
  const ambulantStufe = useAmbulantStufe();
  const selfServiceAntragUrl = guidedProduct === 'stationaer'
    ? buildSdkUrl({ ref: referrer, tarifTypes: 'Stationär', tarif: stationaerTarif })
    : guidedProduct === 'ambulant'
      ? buildSdkUrl({ ref: referrer, tarifTypes: 'Ambulant', stufe: ambulantStufe })
      : guidedProduct === 'zahn' ? UKV_URL : null;
  const selfServiceDirekt = Boolean(selfServiceTarget && selfServiceAntragUrl && direkteMaske(selfServiceAntragUrl, location.pathname));
  // Nachbesserung 22.11.2026: Auf /ambulant geht wie bei der Tarifkarte das Geburtsjahr aus dem Rechner mit.
  const ambulantGeburtsjahr = useAmbulantGeburtsjahr();
  const selfServiceVorbelegung = guidedProduct === 'ambulant' && ambulantGeburtsjahr ? { geburtsjahr: ambulantGeburtsjahr } : undefined;
  const selfServiceLabel = (placement) => (
    <>
      {placement === 'mobile' ? (lang === 'de' ? 'Abschließen' : 'Apply') : (lang === 'de' ? 'Online abschließen' : 'Apply online')}
      {placement === 'desktop' && <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />}
    </>
  );
  // Messung beim Klick: Zahn wie der Abschlussknopf im Zahn-Check nur Google Ads „Antrag geöffnet“ (mit
  // Marketing-Zustimmung); den anonymen Zähler antragsweg zahn-allein setzt der Weg in die Maske (LeadCaptureProvider).
  const selfServiceLink = (placement, className, onClick) => (selfServiceDirekt ? (
    <LeadCaptureLink
      href={selfServiceAntragUrl}
      trackingCategory={guidedProduct === 'zahn' ? 'zahn-antrag' : `sdk-${guidedProduct}`}
      vorbelegung={selfServiceVorbelegung}
      target="_blank"
      rel="noopener noreferrer"
      data-self-service-header={placement}
      onClick={() => { onClick?.(); if (guidedProduct === 'zahn') trackGoogleAdsAntrag(); else trackSdkClick(`${guidedProduct}-header-${placement}`, referrer); }}
      className={className}
    >
      {selfServiceLabel(placement)}
    </LeadCaptureLink>
  ) : (
    <a
      href={`#${selfServiceTarget}`}
      data-self-service-header={placement}
      onClick={(event) => { onClick?.(); scrollToTarget(event, selfServiceTarget, false); }}
      className={className}
    >
      {selfServiceLabel(placement)}
    </a>
  ));
  const isCompany = location.pathname === '/unternehmen'
    || location.pathname === '/en/companies'
    || location.pathname === '/unternehmen/vorsorge-rechner'
    || location.pathname === '/en/companies/pension-calculator';
  const isPartner = location.pathname === '/partner' || location.pathname === '/en/partner';
  const solidHeaderRoutes = [
    '/kontakt', '/en/contact',
    '/terminvereinbarung', '/en/appointment',
    '/impressum', '/en/legal-notice',
    '/agb', '/en/terms',
    '/datenschutz', '/en/privacy',
    '/erstinformation', '/en/initial-information',
    '/zahnaerzte/praxis-checkliste',
    '/zahnaerzte/praxis-material',
    '/heilberufe-vorsorge/praxis-material',
    '/partner/leitfaden',
    '/konto-loeschen',
    '/schwangerschaft',
    '/blog', '/en/blog',
    '/ratgeber',
    '/potenzialanalyse', '/en/potential-analysis',
    '/unternehmen/vorsorge-rechner', '/en/companies/pension-calculator',
  ];
  const forceSolidHeader = solidHeaderRoutes.some((path) => (
    location.pathname === path || location.pathname.startsWith(`${path}/`)
  ));
  const showSolidHeader = scrolled || forceSolidHeader;
  const bonusCalculatorPath = `${getPath('ambulant')}#bonus-rechner`;
  const bonusCalculatorLabel = lang === 'en' ? 'Bonus calculator' : 'Bonusrechner';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setAmbulantCtaReady(false);
    if (!isAmbulant) return undefined;

    const timer = window.setTimeout(() => {
      setAmbulantCtaReady(true);
    }, AMBULANT_CTA_DELAY_MS);

    // Wischtiefe statt Wartezeit, nur unter md.
    let frame = 0;
    const checkDepth = () => {
      frame = 0;
      if (window.innerWidth > PHONE_MAX_WIDTH) return;
      if (window.scrollY > window.innerHeight * AMBULANT_CTA_SCROLL_SCREENS) setAmbulantCtaReady(true);
    };
    const scheduleCheck = () => {
      if (!frame) frame = window.requestAnimationFrame(checkDepth);
    };
    window.addEventListener('scroll', scheduleCheck, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', scheduleCheck);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isAmbulant, location.pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    setMobileDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    root.classList.add('healio-mobile-menu-active');
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());

    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMobileMenuOpen(false);
      window.requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      root.classList.remove('healio-mobile-menu-active');
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    {
      label: t('nav.versicherungen'),
      to: getPath('leistungen'),
      type: 'dropdown',
      subLinks: [
        { to: getPath('kassenbonus'), label: t('nav.kassenbonus') },
        { to: getPath('ambulant'), label: t('nav.ambulant') },
        { to: getPath('zahn'), label: t('nav.zahn') },
        { to: getPath('stationaer'), label: t('nav.stationaer') },
        // Schwangerschaft gibt es nur auf Deutsch; sie wird gezielt beworben
        // und soll auch ohne Kampagnenlink über das Menü erreichbar sein.
        ...(lang === 'en' ? [] : [{ to: '/schwangerschaft', label: t('nav.schwangerschaft') }]),
        { to: getPath('tierkrankenversicherung'), label: t('nav.tier') },
        // Das Altersvorsorgedepot ist derzeit nur auf Deutsch verfügbar.
        ...(lang === 'en' ? [] : [{ to: '/altersvorsorgedepot', label: t('nav.altersvorsorgedepot') }]),
      ]
    },
    { to: getPath('unternehmen'), label: t('nav.unternehmen'), type: 'link' },
    { to: getPath('partner'), label: t('nav.partner'), type: 'link' },
    { to: getPath('about'), label: t('nav.about'), type: 'link' },
    // Ratgeber-Hub mit allen Artikeln (Frank 29.09.2026), seit 30.09. zwischen
    // Über Healio und Kontakt. Den Hub gibt es nur auf Deutsch; auf Englisch
    // entfällt der Punkt. Bewusst nicht auf die reine Blogliste (Prüfvertrag vom 17.07.).
    ...(lang === 'en' ? [] : [{ to: '/ratgeber', label: t('nav.ratgeber'), type: 'link' }]),
    { to: getPath('kontakt'), label: t('nav.kontakt'), type: 'link' },
  ];

  // Ratgeber und Blog (17.12.2026): Der Knopf führt zum Angebot des offenen
  // Artikels, gleiche Zuordnung wie der Leistungshinweis im Text
  // (src/content/leistungsweg.js), auf den Übersichten und solange der Artikel
  // lädt zur Übersicht /leistungen (Altersvorsorge-Übersicht: /altersvorsorgedepot).
  // Online-Abschluss vor Termin.
  const seitenLeistungsziel = useSeitenLeistungsziel();
  const isArtikelBereich = lang === 'de' && /^\/(?:ratgeber|blog)(?:\/|$)/.test(location.pathname);
  const artikelKopf = isArtikelBereich
    ? (seitenLeistungsziel?.kopf
      || KOPF_RUECKFALL[location.pathname.startsWith('/ratgeber/altersvorsorgedepot') ? 'altersvorsorge' : 'leistungen'])
    : null;

  const ctaLabel = artikelKopf
    ? artikelKopf.label
    : isPregnancy
    ? 'Zusatzschutz ansehen'
    : isDental
      ? (lang === 'de' ? 'Zahn-Check starten' : 'Start dental check')
    : isInpatient
      ? (lang === 'de' ? 'Klinikschutz auswählen' : 'Choose hospital cover')
    : isHome
      ? t('nav.kassenvorteil')
      : isServices
        ? t('nav.schutzWaehlen')
        : isCompany
          ? t('nav.potenzialanalyse')
          : isPartner
            ? t('nav.kennenlernen')
            : t('nav.beratung');

  const ctaPath = artikelKopf
    ? artikelKopf.link
    : isPregnancy
    ? { pathname: '/schwangerschaft', search: location.search, hash: '#zusatzschutz' }
    : isDental
      ? { pathname: getPath('zahn'), search: location.search, hash: '#zahn-check' }
    : isInpatient
      ? { pathname: getPath('stationaer'), search: location.search, hash: '#tarife' }
    : isServices
      ? `${getPath('leistungen')}#schutz-kompass`
      : isCompany
        ? getPath('potenzialanalyse')
        : getPath('terminvereinbarung');
  const ambulantSdkUrl = buildSdkUrl({ ref: referrer, tarifTypes: 'Ambulant' });
  // Mobiler Hauptknopf neben dem Menü: nur auf Seiten mit einem Anker als
  // Hauptziel. Das Ziel kommt aus ctaPath, die Beschriftung ist die kurze Form
  // von ctaLabel (der volle Text passt neben Logo und Menü nicht).
  const anchorOf = (path) => (typeof path === 'object' && path?.hash ? path.hash.slice(1) : null);
  let mobileAnchorCta = null;
  if (isDental) {
    mobileAnchorCta = {
      target: anchorOf(ctaPath),
      label: lang === 'de' ? 'Zahn-Check' : 'Dental check',
      Icon: ClipboardCheck,
      visible: showSolidHeader,
      hideFrom: 'xl:hidden',
      dataAttr: { 'data-zahn-header-cta': 'mobile' },
    };
  } else if (isInpatient) {
    mobileAnchorCta = {
      target: anchorOf(ctaPath),
      label: lang === 'de' ? 'Klinikschutz' : 'Hospital cover',
      Icon: ShieldCheck,
      visible: scrolled,
      hideFrom: 'md:hidden',
      dataAttr: { 'data-stationaer-header-cta': 'mobile' },
    };
  } else if (isPregnancy) {
    mobileAnchorCta = {
      target: anchorOf(ctaPath),
      label: 'Zusatzschutz',
      Icon: ShieldCheck,
      visible: scrolled,
      hideFrom: 'md:hidden',
      dataAttr: { 'data-schwangerschaft-header-cta': 'mobile' },
    };
  }
  if (mobileAnchorCta && !mobileAnchorCta.target) mobileAnchorCta = null;

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ease-out",
      showSolidHeader
        ? "bg-slate-900/90 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.3)] py-3"
        : "bg-transparent py-5"
    )} role="banner">
      <nav className="healio-container flex items-center justify-between px-4 sm:px-6 md:px-8 w-full mx-auto">
        <Link to={getPath('home')} className="flex shrink-0 items-center z-50 group">
          <motion.img
            src="/healio-logo-white-web.svg"
            alt="Healio Logo"
            width="250"
            height="100"
            className={cn(
              "w-auto transition-all duration-500",
              showSolidHeader ? "h-8 md:h-10" : "h-10 md:h-12",
              "brightness-0 invert drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            )}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ scale: 1.05 }}
          />
        </Link>

        <div className="hidden xl:flex items-center gap-3 2xl:gap-6">
          <ul className="flex items-center gap-3 2xl:gap-6">
            {navLinks.map((link) => (
              <li
                key={link.label}
                className="relative"
                ref={link.type === 'dropdown' ? dropdownRef : null}
                onMouseEnter={() => link.type === 'dropdown' && setDropdownOpen(true)}
                onMouseLeave={() => link.type === 'dropdown' && setDropdownOpen(false)}
              >
                {link.type === 'dropdown' ? (
                  <div className="flex items-center h-full py-2">
                    <Link
                      to={link.to}
                      className={cn(
                        "flex items-center gap-1 whitespace-nowrap text-sm font-medium transition-colors hover:text-healio-mint relative group text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]",
                        (location.pathname.includes('/kassenbonus') || location.pathname.includes('/health-insurance-bonus') ||
                         location.pathname.includes('/ambulant') || location.pathname.includes('/outpatient') ||
                         location.pathname.includes('/zahn') || location.pathname.includes('/dental') ||
                         location.pathname.includes('/stationaer') || location.pathname.includes('/inpatient') ||
                         location.pathname.includes('/tierkrankenversicherung') || location.pathname.includes('/pet-insurance') ||
                         location.pathname.startsWith('/altersvorsorgedepot') ||
                         location.pathname === '/leistungen' || location.pathname === '/en/services') && "text-healio-mint font-bold"
                      )}
                    >
                      {link.label}
                    </Link>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setDropdownOpen(!dropdownOpen);
                      }}
                      className="ml-1 inline-flex h-11 w-11 items-center justify-center text-white hover:text-healio-mint drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                      aria-label={t('nav.toggleDropdown')}
                      aria-expanded={dropdownOpen}
                      aria-controls="insurance-dropdown-desktop"
                    >
                      <ChevronDown className={cn("w-4 h-4 transition-transform duration-200", dropdownOpen && "rotate-180")} />
                    </button>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.2 }}
                          id="insurance-dropdown-desktop"
                          className="absolute left-0 top-full pt-2 z-[110] min-w-[280px]"
                        >
                          <div className="bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] p-2 flex flex-col gap-1 border border-slate-100 overflow-hidden">
                            {link.subLinks.map((subLink) => (
                              <Link
                                key={subLink.to}
                                to={subLink.to}
                                onClick={() => setDropdownOpen(false)}
                                className={cn(
                                  "px-4 py-3 text-sm rounded-lg transition-all duration-200",
                                  "text-gray-800 hover:bg-gray-100 hover:text-gray-900",
                                  location.pathname === subLink.to ? "bg-slate-50 text-healio-primary-dark font-semibold" : "font-medium"
                                )}
                              >
                                {subLink.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : link.type === 'link' ? (
                  <Link
                    to={link.to}
                    className={cn(
                      "whitespace-nowrap text-sm font-medium transition-colors hover:text-healio-mint relative group text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]",
                      location.pathname === link.to && "text-healio-mint font-bold"
                    )}
                  >
                    {link.label}
                    {location.pathname === link.to && (
                      <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-healio-mint rounded-full shadow-[0_0_8px_rgba(37,201,144,0.8)]" />
                    )}
                  </Link>
                ) : (
                  <a
                    href={link.to}
                    className="whitespace-nowrap text-sm font-medium transition-colors hover:text-healio-mint text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <Link
            to={bonusCalculatorPath}
            data-bonus-calculator-link="desktop"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-home-mint/70 bg-home-midnight/30 px-3 text-sm font-bold text-white transition-colors hover:bg-home-mint hover:text-home-midnight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            {bonusCalculatorLabel}
          </Link>
          <button
            onClick={switchLanguage}
            className="text-sm font-semibold text-white/80 hover:text-white transition-colors px-3 py-1.5 rounded-full border border-white/20 hover:border-white/40"
            aria-label={lang === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
          >
            {t('langSwitch')}
          </button>
          {selfServiceTarget ? selfServiceLink('desktop', 'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-home-mint px-5 text-sm font-bold text-home-midnight transition hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white') : guidedSurface ? (
            <GuidedCallbackButton product={guidedProduct} className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-home-mint px-5 text-sm font-bold text-home-midnight transition hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              {lang === 'de' ? 'Termin buchen' : 'Book an appointment'}<ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </GuidedCallbackButton>
          ) : isAmbulant ? (
            <AnimatePresence initial={false}>
              {showSolidHeader && ambulantCtaReady && (
                <AnimatedLeadCaptureLink
                  href={ambulantSdkUrl}
                  trackingCategory="sdk-ambulant"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSdkClick('ambulant-header-desktop', referrer)}
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  data-ambulant-header-cta="desktop"
                  className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full bg-home-mint px-5 xl:px-6 text-sm font-semibold text-home-midnight shadow-[0_4px_12px_rgba(37,201,144,0.3)] transition-colors hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Calculator className="mr-2 h-4 w-4" aria-hidden="true" />
                  {lang === 'de' ? 'Beitrag berechnen' : 'Quote (German form)'}
                </AnimatedLeadCaptureLink>
              )}
            </AnimatePresence>
          ) : (
            <Button
              asChild
              className="whitespace-nowrap bg-home-mint hover:bg-home-mint-active text-home-midnight rounded-full px-5 xl:px-6 shadow-[0_4px_12px_rgba(37,201,144,0.3)] transition-transform hover:scale-105 active:scale-95 border-0"
            >
              {isHome ? (
                <a href={KASSENBOOST_COMPARE_URL} target="_blank" rel="noopener noreferrer">
                  {ctaLabel}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </a>
              ) : (
                <Link to={ctaPath}>
                  {ctaLabel}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              )}
            </Button>
          )}
        </div>

        {/* Experiment 05.10.2026: wie der dauerhafte Konfigurieren-Knopf auf
            mercedes-benz.de bleibt der Hauptknopf der Seite beim Scrollen oben
            greifbar. Zahn-Check auf /zahn (seit 05.10.), Klinikschutz auf
            /stationaer und Zusatzschutz auf /schwangerschaft (06.10.): gleiches
            Muster, Ziel jeweils der Anker aus ctaPath. Auf /stationaer und
            /schwangerschaft erscheint er erst nach dem Scrollen (scrolled) und
            nur unter md (768 px), damit der Desktop dort unverändert bleibt. */}
        <AnimatePresence initial={false}>
          {!guidedSurface && mobileAnchorCta && mobileAnchorCta.visible && (
            <motion.a
              key={mobileAnchorCta.target}
              href={`#${mobileAnchorCta.target}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(mobileAnchorCta.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              {...mobileAnchorCta.dataAttr}
              className={`absolute right-[4.5rem] z-50 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-home-mint px-4 text-sm font-extrabold text-home-midnight shadow-[0_4px_14px_rgba(37,201,144,0.3)] transition-colors hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${mobileAnchorCta.hideFrom}`}
            >
              <mobileAnchorCta.Icon className="h-4 w-4" aria-hidden="true" />
              {mobileAnchorCta.label}
            </motion.a>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {!guidedSurface && isAmbulant && showSolidHeader && ambulantCtaReady && (
            <AnimatedLeadCaptureLink
              href={ambulantSdkUrl}
              trackingCategory="sdk-ambulant"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSdkClick('ambulant-header-mobile', referrer)}
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              data-ambulant-header-cta="mobile"
              className="absolute right-[4.5rem] z-50 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-home-mint px-3 text-xs font-bold text-home-midnight shadow-[0_4px_14px_rgba(37,201,144,0.28)] transition-colors hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:hidden"
              aria-label={lang === 'de' ? 'Beitrag berechnen' : 'Get quote – German form'}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span className="min-[390px]:hidden">{lang === 'de' ? 'Beitrag' : 'Quote DE'}</span>
              <span className="hidden min-[390px]:inline">{lang === 'de' ? 'Beitrag berechnen' : 'Quote (German)'}</span>
            </AnimatedLeadCaptureLink>
          )}
        </AnimatePresence>

        {selfServiceTarget && showSolidHeader && !mobileMenuOpen && selfServiceLink('mobile', 'absolute right-[4.5rem] inline-flex min-h-11 items-center justify-center rounded-full bg-home-mint px-4 text-sm font-bold text-home-midnight transition hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:hidden')}
        {guidedSurface && !selfServiceTarget && showSolidHeader && !mobileMenuOpen && (
          <GuidedCallbackButton product={guidedProduct} data-guided-header="mobile" className="absolute right-[4.5rem] inline-flex min-h-11 items-center justify-center rounded-full bg-home-mint px-4 text-sm font-bold text-home-midnight transition hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:hidden">
            {lang === 'de' ? 'Termin buchen' : 'Book appointment'}
          </GuidedCallbackButton>
        )}

        <button
          ref={mobileMenuButtonRef}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="xl:hidden inline-flex h-11 w-11 items-center justify-center z-50 transition-colors text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] hover:text-healio-mint"
          aria-label={mobileMenuOpen ? t('aria.menuClose') : t('aria.menuOpen')}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-home-midnight/95 backdrop-blur-md z-40 pt-28 px-6 xl:hidden flex flex-col items-center gap-6 h-screen overflow-y-auto pb-20"
            >
              <Link
                to={bonusCalculatorPath}
                onClick={() => setMobileMenuOpen(false)}
                data-bonus-calculator-link="mobile"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-home-mint px-6 text-base font-bold text-home-midnight transition-colors hover:bg-home-mint-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Calculator className="h-5 w-5" aria-hidden="true" />
                {bonusCalculatorLabel}
              </Link>
              <ul className="flex flex-col items-center gap-6 text-xl w-full">
                {navLinks.map((link) => (
                  <li key={link.label} className="w-full text-center">
                    {link.type === 'dropdown' ? (
                      <div className="flex flex-col items-center w-full">
                        <div className="flex items-center justify-center gap-2 w-full">
                          <Link
                            to={link.to}
                            onClick={() => setMobileMenuOpen(false)}
                            className="font-medium hover:text-healio-mint transition-colors text-white"
                          >
                            {link.label}
                          </Link>
                          <button
                            onClick={() => setMobileDropdownOpen(!mobileDropdownOpen)}
                            className="inline-flex h-11 w-11 items-center justify-center text-white hover:text-healio-mint"
                            aria-label={t('nav.toggleDropdown')}
                            aria-expanded={mobileDropdownOpen}
                            aria-controls="insurance-dropdown-mobile"
                          >
                            <ChevronDown className={cn("w-5 h-5 transition-transform", mobileDropdownOpen && "rotate-180")} />
                          </button>
                        </div>

                        <AnimatePresence>
                          {mobileDropdownOpen && (
                            <motion.div
                              id="insurance-dropdown-mobile"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="w-full flex flex-col items-center gap-4 mt-4 overflow-hidden"
                            >
                              {link.subLinks.map((subLink) => (
                                <Link
                                  key={subLink.to}
                                  to={subLink.to}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className={cn(
                                    "text-lg transition-colors w-full",
                                    location.pathname === subLink.to ? "text-healio-mint font-bold" : "text-gray-300 hover:text-white"
                                  )}
                                >
                                  {subLink.label}
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ) : link.type === 'link' ? (
                      <Link
                        to={link.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "block font-medium hover:text-healio-mint transition-colors w-full",
                          location.pathname === link.to ? "text-healio-mint font-bold" : "text-white"
                        )}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-white font-medium hover:text-healio-mint transition-colors w-full"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => { switchLanguage(); setMobileMenuOpen(false); }}
                className="text-lg font-semibold text-white/80 hover:text-white transition-colors px-6 py-2 rounded-full border border-white/20 hover:border-white/40"
              >
                {t('langSwitch')}
              </button>
              <Button
                asChild
                className="w-full max-w-xs bg-home-mint hover:bg-home-mint-active text-home-midnight py-6 text-lg shadow-xl shadow-home-mint/20 rounded-xl mt-6 border-0 shrink-0"
              >
                {selfServiceTarget ? selfServiceLink('menu', undefined, () => setMobileMenuOpen(false)) : guidedSurface ? (
                  <GuidedCallbackButton product={guidedProduct} onClick={() => setMobileMenuOpen(false)}>{lang === 'de' ? 'Termin buchen' : 'Book an appointment'}</GuidedCallbackButton>
                ) : isHome ? (
                  <a href={KASSENBOOST_COMPARE_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)}>
                    {ctaLabel}
                  </a>
                ) : (
                  <Link to={ctaPath} onClick={() => setMobileMenuOpen(false)}>
                    {ctaLabel}
                  </Link>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Header;
