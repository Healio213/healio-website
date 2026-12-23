import assert from 'node:assert/strict';
import fs from 'node:fs';
import { seoRoutes } from './seo-routes.mjs';

const SITE_URL = 'https://healio.de';

const publicRouterPaths = [
  '/', '/about', '/leistungen', '/kassenboost', '/kassenbonus', '/unternehmen', '/unternehmen/vorsorge-rechner', '/partner', '/partner/leitfaden', '/partner/leitfaden/danke', '/tree', '/hebammen', '/zahnaerzte',
  '/zahnaerzte/praxis-checkliste',
  '/heilberufe-vorsorge', '/lebenshilfe', '/fallen-anker', '/tabea', '/kontakt', '/terminvereinbarung', '/ambulant', '/schwangerschaft',
  '/zahn', '/stationaer', '/presse', '/impressum', '/agb', '/datenschutz', '/erstinformation',
  '/konto-loeschen', '/blog',
  '/ratgeber', '/ratgeber/krankenkassen-bonus-zusatzversicherung',
  '/ratgeber/ikk-classic-bonusprogramm-2026', '/ratgeber/mkk-bonusprogramm-2026', '/ratgeber/aok-bonusprogramm-2026',
  '/ratgeber/tk-bonusprogramm-2026', '/ratgeber/barmer-bonusprogramm-2026',
  '/ratgeber/zahnzusatzversicherung-fehlender-zahn',
  '/ratgeber/schwanger-zusatzversicherung', '/ratgeber/schwangerschaft-worauf-achten',
  '/ratgeber/schwangerschaft-was-steht-mir-zu',
  '/ratgeber/hebamme-kosten-krankenkasse',
  '/ratgeber/zahnersatz-kosten',
  '/ratgeber/professionelle-zahnreinigung-kosten',
  '/ratgeber/zahnimplantat-kosten',
  '/ratgeber/wurzelbehandlung-kosten',
  '/ratgeber/zahnkrone-kosten',
  '/ratgeber/bonusheft-zahnarzt',
  '/ratgeber/zahnzusatzversicherung-ohne-wartezeit',
  '/en', '/en/about', '/en/services', '/en/kassenboost', '/en/health-insurance-bonus', '/en/companies', '/en/companies/pension-calculator', '/en/partner', '/en/midwives', '/en/healthcare-professionals-protection',
  '/en/contact', '/en/appointment', '/en/outpatient', '/en/dental', '/en/inpatient',
  '/en/legal-notice', '/en/terms', '/en/privacy', '/en/initial-information', '/en/blog',
  '/tiktok', '/en/tiktok', '/instagram', '/en/instagram',
  '/check/naturheilkunde', '/check/naturheilkunde/danke', '/check/schwangerschaft', '/check/schwangerschaft/danke', '/check/bonus', '/check/bonus/danke', '/check/bonus/bestaetigt', '/check/bonus/abmelden', '/antrag/pruefen', '/antrag/aufnehmen', '/antrag/ambulant', '/antrag/zahn', '/antrag/stationaer', '/antrag/zahn-ukv',
  '/potenzialanalyse', '/en/potential-analysis', '/confirmation', '/en/confirmation',
  '/app-bestaetigt', '/reset-password', '/tierkrankenversicherung', '/en/pet-insurance',
];

const noindexPaths = new Set([
  '/partner/leitfaden/danke', '/tree',
  '/check/naturheilkunde', '/check/naturheilkunde/danke', '/check/schwangerschaft', '/check/schwangerschaft/danke', '/check/bonus', '/check/bonus/danke', '/check/bonus/bestaetigt', '/check/bonus/abmelden', '/antrag/pruefen', '/antrag/aufnehmen', '/antrag/ambulant', '/antrag/zahn', '/antrag/stationaer', '/antrag/zahn-ukv',
  '/lebenshilfe', '/fallen-anker', '/tabea', '/zahnaerzte/praxis-checkliste', '/konto-loeschen', '/confirmation', '/en/confirmation',
  '/app-bestaetigt', '/reset-password', '/tiktok', '/en/tiktok',
  '/instagram', '/en/instagram',
  '/unternehmen/vorsorge-rechner', '/en/companies/pension-calculator',
  '/en/blog',
  '/ratgeber/krankenkassen-bonus-zusatzversicherung',
]);

const bilingualPairs = [
  ['/', '/en'],
  ['/about', '/en/about'],
  ['/leistungen', '/en/services'],
  ['/kassenboost', '/en/kassenboost'],
  ['/kassenbonus', '/en/health-insurance-bonus'],
  ['/unternehmen', '/en/companies'],
  ['/unternehmen/vorsorge-rechner', '/en/companies/pension-calculator'],
  ['/partner', '/en/partner'],
  ['/hebammen', '/en/midwives'],
  ['/heilberufe-vorsorge', '/en/healthcare-professionals-protection'],
  ['/kontakt', '/en/contact'],
  ['/terminvereinbarung', '/en/appointment'],
  ['/ambulant', '/en/outpatient'],
  ['/zahn', '/en/dental'],
  ['/stationaer', '/en/inpatient'],
  ['/impressum', '/en/legal-notice'],
  ['/agb', '/en/terms'],
  ['/datenschutz', '/en/privacy'],
  ['/erstinformation', '/en/initial-information'],
  ['/blog', '/en/blog'],
  ['/potenzialanalyse', '/en/potential-analysis'],
  ['/tierkrankenversicherung', '/en/pet-insurance'],
];

const normalizeCanonical = (path) => path === '/' ? SITE_URL : `${SITE_URL}${path}`;
const routeMap = new Map();
const canonicals = new Set();

for (const route of seoRoutes) {
  assert(!routeMap.has(route.path), `Doppelte SEO-Route: ${route.path}`);
  assert(!canonicals.has(route.canonical), `Doppelter Canonical: ${route.canonical}`);
  assert.equal(route.canonical, normalizeCanonical(route.path), `Canonical passt nicht zur Route ${route.path}`);
  assert(route.title?.trim().length >= 12, `SEO-Titel fehlt oder ist zu kurz: ${route.path}`);
  assert(route.description?.trim().length >= 35, `Meta-Description fehlt oder ist zu kurz: ${route.path}`);
  assert.equal(route.lang, route.path === '/en' || route.path.startsWith('/en/') ? 'en' : 'de', `Falsche Sprache: ${route.path}`);
  routeMap.set(route.path, route);
  canonicals.add(route.canonical);
}

for (const path of publicRouterPaths) {
  assert(routeMap.has(path), `Öffentliche Router-Seite ohne statische SEO-Konfiguration: ${path}`);
}

for (const path of noindexPaths) {
  assert.match(routeMap.get(path).robots || '', /^noindex\b/, `Funktionsseite muss noindex sein: ${path}`);
}

for (const [dePath, enPath] of bilingualPairs) {
  const deRoute = routeMap.get(dePath);
  const enRoute = routeMap.get(enPath);
  const expected = { de: deRoute.canonical, en: enRoute.canonical };
  assert.deepEqual(deRoute.hreflang, expected, `Unvollständiges hreflang für ${dePath}`);
  assert.deepEqual(enRoute.hreflang, expected, `Unvollständiges hreflang für ${enPath}`);
}

const sitemap = fs.readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = fs.readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
assert.match(
  robots,
  /^Sitemap: https:\/\/healio\.de\/sitemap\.xml$/m,
  'robots.txt muss die statische Haupt-Sitemap nennen.',
);
assert.match(
  robots,
  /^Sitemap: https:\/\/healio\.de\/api\/v1\/content\/sitemap$/m,
  'robots.txt muss die dynamische Content-Sitemap nennen, damit neue Blogartikel automatisch auffindbar werden.',
);
for (const path of publicRouterPaths) {
  const route = routeMap.get(path);
  const sitemapCanonical = route.canonical === SITE_URL ? `${SITE_URL}/` : route.canonical;
  if (noindexPaths.has(path)) {
    assert(!sitemap.includes(`<loc>${sitemapCanonical}</loc>`), `Noindex-Seite steht in der Sitemap: ${path}`);
  } else {
    assert(sitemap.includes(`<loc>${sitemapCanonical}</loc>`), `Indexierbare Seite fehlt in der Sitemap: ${path}`);
  }
}

const vercelConfig = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
assert(
  !(vercelConfig.rewrites || []).some((rewrite) => rewrite.destination === '/404.html'),
  '404.html darf nicht per Rewrite mit Status 200 ausgeliefert werden.'
);

const generator = fs.readFileSync(new URL('./generate-seo-pages.mjs', import.meta.url), 'utf8');
const htmlTemplate = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert(generator.includes("path.join(distDir, '404.html')"), 'Der Build muss eine statische 404.html erzeugen.');
assert(generator.includes('noindex, follow'), 'Die 404-Seite muss noindex erhalten.');
assert.match(htmlTemplate, /<link rel="canonical" href="https:\/\/healio\.de" data-react-helmet="true">/, 'Das statische Canonical muss von React Helmet übernommen werden, damit clientseitig kein zweites Canonical entsteht.');
assert(generator.includes('data-react-helmet="true"'), 'Der SEO-Generator muss das von React Helmet verwaltete Canonical erhalten.');

console.log(`SEO-Vertrag erfüllt: ${publicRouterPaths.length} Router-Seiten, ${bilingualPairs.length} Sprachpaare, ${noindexPaths.size} Noindex-Seiten.`);
