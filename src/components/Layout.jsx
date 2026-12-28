import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/sections/Footer';
import NitaQuickPill from '@/components/sections/shared/NitaQuickPill';
import CampaignShell from '@/components/campaign/CampaignShell';
import { isLeitfadenCampaign } from '@/lib/campaign-landing';

// Seiten, auf denen die Nita-Leiste (mit Sprechblase nach 30 Sekunden) vom
// Layout aus mitläuft, am Handy statt des schwebenden WhatsApp-Knopfs (Vorgabe
// Wunsch 06.10.2026). /zahn bindet die Leiste selbst ein (mit eigenen
// Sprungmarken), dort bitte nicht doppelt.
const NITA_PILL_ROUTES = new Set([
  '/ambulant',
  '/en/outpatient',
  '/stationaer',
  '/en/inpatient',
  '/schwangerschaft',
  // Schwangerschafts-Anlassseite (11.11.2026): gleiche Leiste wie /schwangerschaft.
  '/schwangerschaft/baby-geplant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026): gleiche Leiste wie /ambulant.
  '/ambulant/osteopathie',
]);

const Layout = () => {
  const location = useLocation();
  const { pathname } = location;
  const showCta = pathname === '/partner' || pathname === '/en/partner';
  const hideCta = !showCta;
  const productSalesRoutes = new Set([
    '/ambulant',
    '/en/outpatient',
    '/zahn',
    '/zahn/behandlung-steht-an',
    '/en/dental',
    '/stationaer',
    '/en/inpatient',
    '/kassenboost',
    '/en/kassenboost',
    '/schwangerschaft',
    // Schwangerschafts-Anlassseite (11.11.2026): gleicher schmaler App-Hinweis wie /schwangerschaft.
    '/schwangerschaft/baby-geplant',
    // Ambulant-Anlassseite Osteopathie (13.11.2026): gleicher schmaler App-Hinweis wie /ambulant.
    '/ambulant/osteopathie',
    // Hebammenseite (08.10.2026): gleicher schmaler App-Hinweis im Fuß wie auf
    // den Produktseiten statt des großen Patienten-Banners.
    '/hebammen',
    '/en/midwives',
  ]);
  const hideAppPromotion = pathname === '/'
    || pathname === '/en'
    || productSalesRoutes.has(pathname);

  // Meta-Anzeigen (19.10.2026): /partner/leitfaden?kampagne=meta läuft ohne
  // Menü und ohne Fußleisten-Links, nur Logo, Impressum und Datenschutz.
  if (isLeitfadenCampaign(location)) {
    return (
      <CampaignShell trustNote="Leitfaden als PDF, unverbindlich">
        <Outlet />
      </CampaignShell>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full">
      <Header />
      <main className="flex-grow w-full">
        <Outlet />
      </main>
      <Footer hideCta={hideCta} hideAppPromotion={hideAppPromotion} formalApp={pathname.startsWith('/unternehmen') || pathname.startsWith('/en/company')} />
      {NITA_PILL_ROUTES.has(pathname) && <NitaQuickPill key={pathname} mobileOnly />}
    </div>
  );
};

export default Layout;
