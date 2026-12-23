// Vertrag der App-Seite /tree (23.12.2026): Store-Weiche in vercel.json, QR-Code für Rechner, Kasten auf der
// Leitfaden-Dankeseite, Wortregeln der App. Rein statisch, ohne Browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('src/pages/TreePage.jsx');
const danke = read('src/pages/PraxisLeitfadenDankePage.jsx');
const app = read('src/App.jsx');
const { redirects } = JSON.parse(read('vercel.json'));

const APPLE = 'https://apps.apple.com/de/app/healio-tree/id6818111720';
const GOOGLE = 'https://play.google.com/store/apps/details?id=de.healio.tree';
const fehler = [];
let anzahl = 0;
const check = (label, ok) => { anzahl += 1; if (!ok) fehler.push(label); };

// Vercel vergleicht „value“ mit dem ganzen Kopfwert; die erste passende Regel gewinnt.
const ziel = (userAgent) => redirects.find((regel) => regel.source === '/tree'
  && (regel.has || []).every(({ type, key, value }) => type === 'header' && key === 'user-agent' && new RegExp(`^${value}$`).test(userAgent)))?.destination ?? null;

const KENNUNGEN = [
  ['iPhone Safari', APPLE, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'],
  ['iPhone Instagram', APPLE, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.28.85 (iPhone15,3; iOS 18_5; de_DE)'],
  ['iPhone Chrome', APPLE, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.7339.101 Mobile/15E148 Safari/604.1'],
  ['Android Chrome', GOOGLE, 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'],
  ['Android Samsung', GOOGLE, 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'],
  ['Android Firefox', GOOGLE, 'Mozilla/5.0 (Android 15; Mobile; rv:143.0) Gecko/143.0 Firefox/143.0'],
  ['Mac Safari und iPad', null, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'],
  ['Windows Edge', null, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0'],
  ['Linkvorschau WhatsApp', null, 'WhatsApp/2.23.20.0'],
  ['Linkvorschau LinkedIn', null, 'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)'],
];
KENNUNGEN.forEach(([name, soll, kennung]) => check(`${name} führt nach ${soll || 'healio.de/tree'}`, ziel(kennung) === soll));
check('Weiterleitung bleibt vorläufig, damit das Ziel änderbar ist', redirects.filter((r) => r.source === '/tree').every((r) => r.permanent === false));

check('Route /tree wird lazy geladen', app.includes("import('@/pages/TreePage')") && app.includes('path="/tree" element={<TreePage />}'));
check('Seite nennt beide Stores wie die Weiterleitung', page.includes(APPLE) && page.includes(GOOGLE));
check('Seite ist noindex', page.includes('robots="noindex, follow"'));
check('Seite verweist auf den Datenschutz der App', page.includes('/datenschutz#healio-tree') && read('src/pages/DatenschutzPage.jsx').includes('id="healio-tree"'));
check('Genau eine H1', (page.match(/<h1\b/g) || []).length === 1);

const bilder = [...`${page}${danke}`.matchAll(/["' ](\/images\/[a-z0-9/-]+\.(?:webp|svg|jpg))/g)].map((treffer) => treffer[1]);
check('Alle Bilder liegen im Projekt', bilder.length >= 7 && bilder.every((bild) => fs.existsSync(path.join(root, 'public', bild))));
check('Bild der Linkvorschau liegt im Projekt', fs.existsSync(path.join(root, 'public/images/tree/healio-tree-linkvorschau.jpg')));

const kasten = danke.slice(danke.indexOf('App Healio Tree (23.12.2026)'));
check('Kasten steht auf der Dankeseite', kasten.includes('Und wie steht es um dich?'));
check('Kasten nutzt einen echten Link, damit die Weiche am Handy greift', kasten.includes('href="/tree?utm_source=leitfaden"'));
check('Kasten fehlt in der Meta-Fassung', /\{campaign \? null : \(/.test(kasten));

// Wortregeln der App: kein Sparversprechen, keine Steuerberatung als Leistung, keine Gedankenstriche.
const texte = `${page.slice(page.indexOf('const PUNKTE'))}${kasten}`;
check('Keine Sperrwörter der App', !/Steuer-Check|Steuerberater|Ersparnis|steuern? sparen|optimier|Garantie|empfehl/i.test(texte));
check('„Steuerberatung“ nur als Verneinung', (texte.match(/Steuerberatung/g) || []).length === 1 && texte.includes('keine Steuerberatung'));
check('Keine Gedankenstriche', !/[–—]/.test(texte));

if (fehler.length) {
  console.error(`Vertrag /tree verletzt:\n- ${fehler.join('\n- ')}`);
  process.exit(1);
}
console.log(`Vertrag /tree erfüllt: ${anzahl} Prüfungen.`);
