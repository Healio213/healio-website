import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const page = read('src/pages/PartnerPage.jsx');
const faq = read('src/components/sections/partner/PartnerFAQ.jsx');
const trustBar = read('src/components/sections/partner/PartnerTrustBar.jsx');
const roleProcess = read('src/components/sections/partner/PartnerRoleProcess.jsx');
const deSource = read('src/i18n/locales/de/partner.json');
const enSource = read('src/i18n/locales/en/partner.json');
const de = JSON.parse(deSource);
const en = JSON.parse(enSource);

const get = (object, keyPath) => keyPath.split('.').reduce((value, key) => value?.[key], object);
const renderedSources = [page, faq, trustBar, roleProcess];
const translationKeys = new Set();

for (const source of renderedSources) {
  for (const match of source.matchAll(/\bt\(['"]([^'"]+)['"]/g)) {
    translationKeys.add(match[1]);
  }
}

for (const key of translationKeys) {
  assert.notEqual(get(de, key), undefined, `Missing German partner translation: ${key}`);
  assert.notEqual(get(en, key), undefined, `Missing English partner translation: ${key}`);
}

// Provider and consent are exercised in check-appointment-rendered.mjs.
assert.match(page, /canonicalUrl,\s*isEnglish \? 'en-US' : 'de-DE'/, 'Partner schema must use the canonical URL and active language');
assert.match(page, /<PartnerRoleProcess\s*\/>/, 'The verifiable role process must be rendered');
assert.doesNotMatch(page, /PartnerTestimonials/, 'Unverified testimonials must not be imported or rendered');
assert.match(page, /showStatusPanel=\{false\}/, 'The partner concept block must not promise a video that cannot be played');
for (const [locale, translations] of [['de', de], ['en', en]]) {
  for (const key of ['status', 'message', 'avatarAlt', 'assistantName', 'error']) {
    assert.equal(translations.explanationVideo[key], undefined, `${locale}: explanationVideo.${key} belongs to the removed video placeholder`);
  }
  assert.doesNotMatch(
    JSON.stringify(translations.explanationVideo),
    /Video wird hier eingebunden|video will be added|in Vorbereitung|in preparation/i,
    `${locale}: the concept block must not announce an unavailable video`
  );
}
assert.match(faq, /returnObjects:\s*true/, 'FAQ content must come from the active locale');
assert.match(roleProcess, /HighlightText[^>]*className="text-\[#75e6bf\]"/, 'Dark role section needs a high-contrast highlight');

for (const [locale, source] of [['de', deSource], ['en', enSource]]) {
  assert.doesNotMatch(source, /\b600\s*(?:€|EUR)|(?:€|EUR)\s*600\b/i, `${locale}: outdated EUR 600 vision claim`);
  assert.doesNotMatch(source, /\b30[\s-]*(?:Minuten|minutes|minute|minütig)/i, `${locale}: Gesprächsdauer ist 45 Minuten (Franks Entscheidung 16.12.2026), keine 30 Minuten auf /partner`);
  assert.doesNotMatch(source, /keine Therapieabbrüche|no more therapy dropouts|Null Aufwand|Zero Effort|Null Risiko|Zero Risk|Umsatz steig|increase revenue/i, `${locale}: absolute or unsupported claim`);
}

assert.equal(de.budget.sehhilfenAmount, 'bis zu 500 EUR');
// Marktanalyse 06.10.2026: Der IKK Bonus erscheint nie als frei verwendbares
// Geld, sondern als Hilfe beim Beitrag des Zusatzschutzes. Auf /partner steht
// weder „kostenlos“ noch „kostenfrei“; die 3.000 EUR sind Tarifleistung und
// keine Summe aus Bonus und Tarif.
assert.match(de.budget.sehhilfenDesc, /Beitrag dafür kann ein möglicher IKK Bonus/i);
assert.match(de.partners.brillenladenDesc, /Monatsbeitrag/i);
assert.match(de.budget.subtitle, /kommt nicht obendrauf/i);
assert.match(de.faq.items[0].answer, /nicht enthalten/i);
assert.doesNotMatch(de.faq.items[0].answer, /kombinieren/i, 'Die 3.000 EUR entstehen nicht aus Kassenbonus plus Tarif.');
for (const [locale, source] of [['de', deSource], ['en', enSource]]) {
  assert.doesNotMatch(source, /frei verwendbar|frei eingesetzt|Geldbonus|freely usable|used freely|cash bonus/i, `${locale}: IKK bonus must not read as freely usable cash`);
  assert.doesNotMatch(source, /kostenlos|kostenfrei|gratis|free of charge|free for|free participation|a free partnership/i, `${locale}: no "free" wording on /partner`);
}
assert.match(de.faq.items.at(-1).answer, /kein pauschaler Brillenzuschuss/i);
assert.equal(de.trust.meeting, '45 Minuten Kennenlernen');
assert.match(de.roleProcess.closing, /fachlich unabhängig/i);

console.log(`Partner contract checks passed (${translationKeys.size} translation keys).`);
