/**
 * Prüfvertrag IKK-Bonus-Umstellung (81. Satzungsnachtrag, Zuschuss höchstens
 * 500 EUR im Jahr ab 01.01.2027).
 *
 * Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: Rechner rechnen ab sofort mit den Werten
 * 2027 und dem Deckel 500 EUR. Werbe- und Produktseiten nennen bis 31.12.2026
 * die neuen Werte mit „ab 2027“, ab 01.01.2027 ohne Zeitbezug; ein alter Wert
 * steht dort in keinem Stand. Ratgeber und Blog schalten erst am 01.01.2027
 * per Ersatzliste um. Geprüft wird:
 * - die Datumsgrenze (Mitternacht in Hamburg) und der eine Schalter,
 * - die Rechnerwerte und der Deckel,
 * - Zahnseite, Meta-Zielseiten und alle Übersetzungen in beiden Ständen,
 * - dass jede Ersetzung (Ratgeber, Blog) auf existierenden Text trifft und
 *   der Stand 2027 keine alten Werte mehr enthält,
 * - das FAQ-Schema der Ratgeber und alle SEO-Routen im Stand 2027,
 * - ein Altwert-Muster über src/, public/llms.txt und scripts/seo-routes.mjs
 *   mit begründeten Ausnahmen.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fileUrl = (relative, stand) => `${pathToFileURL(path.join(root, relative)).href}?stand=${stand}`;
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));

// Alte Werte, die im Zusammenhang mit dem IKK-Bonus nicht mehr stehen dürfen
// (als eigene Zahl, nicht als Teil einer Kennung wie in Links).
const ALTE_WERTE = /(?<![0-9A-Za-z])810(?![0-9A-Za-z])|(?<![0-9A-Za-z.,])1[.,]155(?![0-9A-Za-z])|700[\s ]?(?:EUR|€|Euro)?\+|(?:EUR|€)[\s ]?700\+|400 bis 700|400 to 700|über 700[\s ]?(?:EUR|€|Euro)/;

const strings = (value, out = []) => {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => strings(entry, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => strings(entry, out));
  return out;
};
const findeAlteWerte = (value) => strings(value).map((text) => text.match(ALTE_WERTE)?.[0]).filter(Boolean);

let failures = 0;
const check = (name, fn) => {
  try {
    fn();
  } catch (error) {
    failures += 1;
    console.error(`FEHLER ${name}: ${error.message}`);
  }
};

delete process.env.IKK_BONUS_STAND;
const stand = await import(fileUrl('src/lib/ikkBonusStand.js', 'frei'));
const gemeinsamerSchalter = await import(fileUrl('shared/check-bonus-ikk-stand.js', 'frei'));

check('Datumsgrenze und ein Schalter', () => {
  assert.equal(stand.ikkBonusJahr(Date.UTC(2026, 11, 31, 22, 59, 59)), 2026);
  assert.equal(stand.ikkBonusJahr(Date.UTC(2026, 11, 31, 23, 0, 0)), 2027);
  assert.equal(stand.ikkText('vorher', 'nachher', Date.UTC(2026, 11, 15)), 'vorher');
  assert.equal(stand.ikkText('vorher', 'nachher', Date.UTC(2027, 0, 2)), 'nachher');
  assert.equal(stand.istIkkBonus2027(Date.UTC(2027, 0, 2)), true);
  assert.equal(stand.IKK_BONUS_2027_AB_MS, gemeinsamerSchalter.IKK_BONUS_2027_AB_MS, 'Grenze kommt aus shared/check-bonus-ikk-stand.js');
  assert.equal(stand.IKK_ZUSCHUSS_DECKEL, 500);
  const quelle = fs.readFileSync(path.join(root, 'src/lib/ikkBonusStand.js'), 'utf8');
  assert.doesNotMatch(quelle, /Date\.UTC\(/, 'kein zweiter Datumsschalter in src/lib/ikkBonusStand.js');
});

// Rechner: jedes Modul in eigener Instanz je Stand laden.
const ladeMitStand = async (relative, jahr) => {
  process.env.IKK_BONUS_STAND = String(jahr);
  try {
    return await import(fileUrl(relative, jahr));
  } finally {
    delete process.env.IKK_BONUS_STAND;
  }
};

const alles = { course: true, studio: true, bmi: true, bloodPressure: true, dentalFirst: true, dentalSecond: true, sameYear: true };
for (const jahr of [2026, 2027]) {
  const schwanger = await ladeMitStand('src/lib/pregnancyBonus.js', jahr);
  check(`Schwangeren-Beispiel Stand ${jahr} rechnet mit Werten 2027`, () => {
    const ergebnis = schwanger.calculatePregnancyBonus({ ...alles, checkups: true });
    assert.equal(ergebnis.cash, 220, 'Mutterschaft pauschal 100, Zahnvorsorge je 10');
    assert.equal(ergebnis.potential, 500, 'Zuschuss höchstens 500 EUR');
    assert.equal(schwanger.calculatePregnancyBonus({ checkups: true, sameYear: true }).potential, 300);
    assert.equal(schwanger.PREGNANCY_SUBSIDY_CAP, 500);
  });
}

const { calculateIkkBonus } = await import(fileUrl('src/lib/ikkBonusCalculator.js', 'frei'));
check('Rechner-Deckel', () => {
  const posten = [
    { id: 'zahn', cash: 10, subsidy: 30, countable: true, max: 2 },
    { id: 'mutterschaft', cash: 100, subsidy: 300 },
    { id: 'kurs', cash: 25, subsidy: 75, category: 'regular' },
  ];
  const auswahl = { zahn: 2, mutterschaft: true, kurs: true };
  assert.deepEqual(calculateIkkBonus({ activityDefs: posten, selectedActivities: auswahl, hasRegularActivity: true, subsidyCap: 500 }),
    { totalCashBonus: 145, totalSubsidyPotential: 435, uncappedSubsidyPotential: 435 });
  assert.equal(calculateIkkBonus({ activityDefs: posten, selectedActivities: auswahl, hasRegularActivity: true, subsidyCap: 400 }).totalSubsidyPotential, 400);
});

check('Bonusrechner (/ambulant, /zahn, /stationaer, /check/bonus) mit Werten 2027', () => {
  const quelle = fs.readFileSync(path.join(root, 'src/components/sections/ambulant/AmbulantBonusCalculator.jsx'), 'utf8');
  for (const id of ['impfung', 'zahn', 'zahnFrueh']) {
    assert.match(quelle, new RegExp(`\\{ id: '${id}', cash: 10, subsidy: 30,`), `${id} 10/30`);
  }
  assert.match(quelle, /\{ id: 'mutterschaft', cash: 100, subsidy: 300 \}/, 'Mutterschaftsvorsorge pauschal 100/300');
  assert.match(quelle, /subsidyCap: IKK_ZUSCHUSS_DECKEL/, 'ein Deckel für alle Darstellungen');
  assert.doesNotMatch(quelle, /SCHLANK_WERTE_2027|SCHLANK_ZUSCHUSS_DECKEL|19125-infoblatt/, 'keine zweite Postenliste, kein Infoblatt 2026');
  assert.match(quelle, /mutterschaft: true,/, 'Schwanger-Korb mit pauschaler Mutterschaftsvorsorge');
});

// Zahnseite, Meta-Zielseiten und Bonus-Check in beiden Ständen.
for (const jahr of [2026, 2027]) {
  const zahn = await ladeMitStand('src/components/sections/dental/dentalContent.js', jahr);
  const meta = await ladeMitStand('src/content/meta-checks.js', jahr);
  const checkBonus = await ladeMitStand('src/content/check-bonus.js', jahr);
  const mitZeitbezug = jahr === 2026;
  check(`Zahnseite Stand ${jahr}`, () => {
    assert.equal(zahn.getDentalContent('de').bonus.amount, '500 EUR');
    assert.equal(zahn.getDentalContent('en').bonus.amount, '€500');
    assert.deepEqual(findeAlteWerte([zahn.getDentalContent('de').bonus, zahn.getDentalContent('en').bonus]), []);
    assert.equal(/^Ab 2027/.test(zahn.getDentalContent('de').bonus.condition), mitZeitbezug);
  });
  check(`Meta-Zielseiten Stand ${jahr}`, () => {
    assert.deepEqual(findeAlteWerte(meta.META_CHECKS), []);
    assert.equal(/ab 2027 laut Satzung bis zu 500/.test(meta.META_CHECKS.schwangerschaft.lead), mitZeitbezug);
  });
  check(`Bonus-Check Stand ${jahr}`, () => {
    assert.deepEqual(findeAlteWerte(checkBonus), []);
  });
}

// Übersetzungen: jede Datei ist in beiden Ständen frei von alten Werten, jeder
// überschriebene Schlüssel existiert, und der Zeitbezug entfällt ab 2027.
const { IKK_BONUS_2027_TEXTE, IKK_BONUS_2027_NEUE_SCHLUESSEL } = await import(fileUrl('src/i18n/ikkBonus2027.js', 'frei'));
const mitTexten = (basis, ueberschreibung) => {
  if (typeof ueberschreibung !== 'object' || ueberschreibung === null) return ueberschreibung;
  const ziel = Array.isArray(basis) ? [...basis] : { ...basis };
  Object.entries(ueberschreibung).forEach(([schluessel, wert]) => { ziel[schluessel] = mitTexten(basis?.[schluessel], wert); });
  return ziel;
};
const blattPfade = (value, prefix = []) => (typeof value === 'object' && value !== null
  ? Object.entries(value).flatMap(([key, entry]) => blattPfade(entry, [...prefix, key]))
  : [prefix]);
for (const sprache of ['de', 'en']) {
  const ordner = path.join(root, 'src/i18n/locales', sprache);
  for (const datei of fs.readdirSync(ordner).filter((name) => name.endsWith('.json'))) {
    const namensraum = datei.replace(/\.json$/, '');
    const basis = readJson(`src/i18n/locales/${sprache}/${datei}`);
    const teilbaum = IKK_BONUS_2027_TEXTE[sprache]?.[namensraum];
    check(`Übersetzung ${sprache}/${namensraum}`, () => {
      assert.deepEqual(findeAlteWerte(basis), [], `${sprache}/${namensraum} enthält bis 31.12.2026 alte Werte`);
      if (!teilbaum) return;
      for (const pfad of blattPfade(teilbaum)) {
        const schluessel = [namensraum, ...pfad].join('.');
        if (IKK_BONUS_2027_NEUE_SCHLUESSEL.includes(schluessel)) continue;
        const vorhanden = pfad.reduce((knoten, teil) => knoten?.[teil], basis);
        assert.equal(typeof vorhanden, 'string', `${sprache}: ${schluessel} fehlt in den Übersetzungen`);
        const nachher = pfad.reduce((knoten, teil) => knoten?.[teil], teilbaum);
        assert.notEqual(nachher, vorhanden, `${sprache}: ${schluessel} ändert sich nicht, gehört nur in die Übersetzungsdatei`);
        assert.doesNotMatch(nachher, /ab 2027|from 2027/i, `${sprache}: ${schluessel} trägt ab 2027 noch den Zeitbezug`);
      }
      assert.deepEqual(findeAlteWerte(mitTexten(basis, teilbaum)), [], `${sprache}/${namensraum} enthält 2027 noch alte Werte`);
    });
  }
}

// Ratgeber: jeder Ersatz trifft, jeder betroffene Artikel ist abgedeckt.
const { IKK_BONUS_2027_RATGEBER, ratgeberMitIkkStand } = await import(fileUrl('src/content/ikkBonus2027Ratgeber.js', 'frei'));
const ratgeberDir = path.join(root, 'src/content/ratgeber');
const ratgeberDateien = fs.readdirSync(ratgeberDir).filter((name) => name.endsWith('.js') && !name.startsWith('registry') && name !== 'gliederung.js');
for (const name of ratgeberDateien) {
  const slug = name.replace(/\.js$/, '');
  const { article } = await import(fileUrl(`src/content/ratgeber/${name}`, 'frei'));
  if (!article || typeof article !== 'object') continue;
  const paare = IKK_BONUS_2027_RATGEBER[slug] || [];
  const texte = strings(article);
  check(`Ratgeber ${slug}`, () => {
    for (const [alt] of paare) {
      assert.ok(texte.some((text) => text.includes(alt)), `Ersatz trifft nicht mehr: „${alt.slice(0, 70)}…“`);
    }
    assert.deepEqual(findeAlteWerte(ratgeberMitIkkStand(slug, article, true)), [], 'Stand 2027 enthält noch alte Werte');
  });
}
for (const slug of Object.keys(IKK_BONUS_2027_RATGEBER)) {
  check(`Ratgeber-Slug ${slug}`, () => assert.ok(ratgeberDateien.includes(`${slug}.js`), 'Artikel existiert nicht'));
}

// Blog: zwischengespeicherte Artikel nach den redaktionellen Korrekturen.
const { BLOG_IKK_BONUS_2027, applyBlogIkkBonus2027 } = await import(fileUrl('src/lib/blogIkkBonus2027.js', 'frei'));
const { applyBlogEditorialFixes } = await import(fileUrl('src/lib/blogEditorialFixes.js', 'frei'));
const blogArtikel = readJson('public/data/blog-articles-cache.json').map((article) => applyBlogEditorialFixes(article));
const blogTexte = blogArtikel.flatMap((article) => strings(article));
check('Blog-Ersetzungen treffen', () => {
  for (const [slug, paare] of Object.entries(BLOG_IKK_BONUS_2027)) {
    for (const [alt] of paare) {
      const quelle = slug === '*' ? blogTexte : strings(blogArtikel.find((article) => article.slug === slug) || {});
      assert.ok(quelle.some((text) => text.includes(alt)), `${slug}: Ersatz trifft nicht mehr: „${alt.slice(0, 70)}…“`);
    }
  }
});
for (const article of blogArtikel) {
  check(`Blog ${article.slug}`, () => assert.deepEqual(findeAlteWerte(applyBlogIkkBonus2027(article, true)), []));
}

// Punkt 7 und 37: FAQ-Schema der Ratgeber und alle SEO-Routen. Im Stand 2027
// darf das statisch erzeugte HTML keine alten Werte tragen; im Stand 2026
// greift die Ersatzliste noch nicht (Gegenprobe, dass der Schalter wirkt).
const seoMitStand = async (jahr) => (await ladeMitStand('scripts/seo-routes.mjs', jahr)).seoRoutes;
const seo2026 = await seoMitStand(2026);
const seo2027 = await seoMitStand(2027);
const babybonus = (routen) => JSON.stringify(routen.find((route) => route.path === '/ratgeber/babybonus-krankenkasse')?.schemaMarkup || null);
check('FAQ-Schema Ratgeber Stand 2027', () => {
  assert.notEqual(babybonus(seo2027), 'null', 'Route /ratgeber/babybonus-krankenkasse fehlt');
  assert.deepEqual(findeAlteWerte(JSON.parse(babybonus(seo2027))), []);
  assert.notEqual(babybonus(seo2026), babybonus(seo2027), 'FAQ-Schema wechselt nicht mit dem Stand');
});
check('SEO-Routen Stand 2027', () => {
  const funde = seo2027
    .map((route) => [route.path, findeAlteWerte([route.title, route.description, route.schemaMarkup])])
    .filter(([, treffer]) => treffer.length > 0);
  assert.deepEqual(funde, []);
});
check('SEO-Routen außerhalb Ratgeber und Blog Stand 2026', () => {
  const funde = seo2026
    .filter((route) => !/^\/(?:en\/)?(?:ratgeber|blog)\//.test(route.path))
    .map((route) => [route.path, findeAlteWerte([route.title, route.description, route.schemaMarkup])])
    .filter(([, treffer]) => treffer.length > 0);
  assert.deepEqual(funde, []);
});

// Punkt 37: Altwert-Muster über den Quelltext. Kommentare zählen nicht.
// Begründete Ausnahmen:
// - src/content/ratgeber/*: Artikel tragen bis 31.12.2026 die Werte 2026 und
//   werden ab 01.01.2027 über src/content/ikkBonus2027Ratgeber.js ersetzt.
// - src/content/ikkBonus2027Ratgeber.js, src/lib/blogIkkBonus2027.js: die
//   Ersatzlisten enthalten die alten Sätze als Suchtext.
// - src/lib/blogEditorialFixes.js: redaktionelle Korrekturen am Blog (Supabase),
//   bis 31.12.2026 gültig, ab 01.01.2027 durch blogIkkBonus2027.js überdeckt.
// - public/downloads/*.pdf und public/mia-knowledge-base.txt liegen außerhalb
//   dieser Prüfung (eigene Aufträge, Generator nach Franks Okay).
const AUSNAHMEN = [
  /^src\/content\/ratgeber\//,
  /^src\/content\/ikkBonus2027Ratgeber\.js$/,
  /^src\/lib\/blogIkkBonus2027\.js$/,
  /^src\/lib\/blogEditorialFixes\.js$/,
];
const ohneKommentare = (text, datei) => (/\.(?:jsx?|mjs)$/.test(datei)
  ? text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')
  : text);
const dateienUnter = (ordner) => fs.readdirSync(path.join(root, ordner), { withFileTypes: true }).flatMap((eintrag) => {
  const relativ = `${ordner}/${eintrag.name}`;
  if (eintrag.isDirectory()) return dateienUnter(relativ);
  return /\.(?:jsx?|mjs|json|txt|md)$/.test(eintrag.name) ? [relativ] : [];
});
check('Altwert-Muster in src/, public/llms.txt, scripts/seo-routes.mjs', () => {
  const funde = [...dateienUnter('src'), 'public/llms.txt', 'scripts/seo-routes.mjs']
    .filter((datei) => !AUSNAHMEN.some((muster) => muster.test(datei)))
    .flatMap((datei) => {
      const text = ohneKommentare(fs.readFileSync(path.join(root, datei), 'utf8'), datei);
      return text.split('\n')
        .map((zeile, index) => [zeile, index])
        .filter(([zeile]) => ALTE_WERTE.test(zeile))
        .map(([zeile, index]) => `${datei}:${index + 1}: ${zeile.trim().slice(0, 100)}`);
    });
  assert.deepEqual(funde, []);
});

if (failures > 0) {
  console.error(`IKK-Bonus 2027: ${failures} Prüfung(en) fehlgeschlagen.`);
  process.exit(1);
}
console.log('IKK-Bonus 2027: Datumsgrenze, Rechner, Seiten, Übersetzungen, Ratgeber, Blog, FAQ-Schema und Altwert-Muster geprüft.');
