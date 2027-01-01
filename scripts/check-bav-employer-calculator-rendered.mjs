import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const de = fs.readFileSync(new URL('../dist/unternehmen/vorsorge-rechner/index.html', import.meta.url), 'utf8');
const en = fs.readFileSync(new URL('../dist/en/companies/pension-calculator/index.html', import.meta.url), 'utf8');

const collectWebPages = (value, results = []) => {
  if (Array.isArray(value)) {
    value.forEach((entry) => collectWebPages(entry, results));
    return results;
  }
  if (!value || typeof value !== 'object') return results;

  const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
  if (types.includes('WebPage')) results.push(value);
  Object.values(value).forEach((entry) => collectWebPages(entry, results));
  return results;
};

for (const [language, html, canonical] of [
  ['de', de, 'https://healio.de/unternehmen/vorsorge-rechner'],
  ['en', en, 'https://healio.de/en/companies/pension-calculator'],
]) {
  const dom = new JSDOM(html);
  const robots = dom.window.document.querySelectorAll('meta[name="robots"]');
  assert.equal(robots.length, 1, `${language}: expected exactly one robots meta tag.`);
  assert.equal(robots[0].getAttribute('content'), 'noindex, nofollow', `${language}: calculator must remain excluded from indexing and following.`);
  assert.match(html, /data-result-group="company"/);
  assert.match(html, /data-result-group="employee"/);
  assert.match(html, /data-result-group="capital"/);
  assert.match(html, /data-bav-split="true"/);
  assert.match(html, /data-standard-scenario="true"/);
  assert.match(html, /data-historical-scenario="true"/);
  assert.match(html, /id="market-return" type="range" min="0" max="12" step="0.1"/);
  assert.match(html, /id="average-gross" type="range" min="2001" max="7012"/);

  const rangeInputs = [...html.matchAll(/<input\b[^>]*\btype="range"[^>]*>/g)].map((match) => match[0]);
  assert.equal(rangeInputs.length, 7, `${language}: expected all seven calculator ranges.`);
  rangeInputs.forEach((input) => {
    assert.match(input, /aria-valuetext="[^"]+"/, `${language}: range input exposes no meaningful value text.`);
  });

  const revenueInput = rangeInputs.find((input) => input.includes('id="annual-revenue"'));
  assert(revenueInput, `${language}: annual revenue range is missing.`);
  if (language === 'de') {
    assert.match(revenueInput, /aria-valuetext="3\.000\.000(?:&nbsp;|\u00a0)€"/);
  } else {
    assert.match(revenueInput, /aria-valuetext="€3,000,000"/);
  }

  assert.doesNotMatch(
    html,
    /<div class="sm:col-span-2"><div class="border-l-2/,
    `${language}: definition-list metrics must not have a nested layout wrapper.`,
  );
  assert.match(
    html,
    /<div class="border-l-2[^\"]*sm:col-span-2"><dt class="[^"]*text-slate-600"/,
    `${language}: primary metric must own its grid span and use readable term contrast.`,
  );
  assert.match(
    html,
    /data-results-announcement="true"[^>]*aria-live="polite"[^>]*aria-atomic="true"/,
    `${language}: results need one concise live announcement.`,
  );

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const webPages = schemas.flatMap((schema) => collectWebPages(schema));
  assert(
    webPages.some((schema) => schema.url === canonical && schema['@id'] === `${canonical}#webpage`),
    `${language}: route-specific WebPage schema is missing.`,
  );
  assert(
    !webPages.some((schema) => schema.url === 'https://healio.de/ambulant'),
    `${language}: inherited outpatient WebPage schema must not remain.`,
  );

  const costLabel = html.match(/<label for="effective-costs" class="([^"]+)">/);
  assert(costLabel, `${language}: effective-cost label is missing.`);
  assert.match(costLabel[1], /text-white/, `${language}: effective-cost label is unreadable on the dark surface.`);

  const costHint = html.match(/<p id="effective-costs-hint" class="([^"]+)">/);
  assert(costHint, `${language}: effective-cost hint is missing.`);
  assert.match(costHint[1], /text-slate-300/, `${language}: effective-cost hint is unreadable on the dark surface.`);
  dom.window.close();
}

assert.match(de, /169\.920&nbsp;€/);
assert.match(de, /17\.969,04&nbsp;€/);
assert.match(de, /187\.889,04&nbsp;€/);
assert.match(de, /20,88 %/);
assert.match(de, /6,26 %/);
assert.match(de, /74,87&nbsp;€/);
assert.match(de, /Im gewählten Modell stehen 708&nbsp;€ Vorsorgebeitrag einer möglichen zusätzlichen SV-Belastung von 74,87&nbsp;€ gegenüber\./);
assert.match(de, /10 % − 2 % = 8 % Modellrendite/);
assert.match(de, /Historischer 15-Jahres-Wert/);
assert.match(de, /11,10 % p\. a\./);
assert.match(de, /9,10 % nach der gewählten Kostenannahme/);
assert.match(de, /äquivalente Monatsrendite/);
assert.match(de, /Die gewählte vereinfachte Renditeminderung ist berücksichtigt/);
assert.match(de, /monatliche 4-%-Modellauszahlung vor Abgaben/);
assert.match(de, /3\.324(?:&nbsp;|\u00a0)€/);
assert.match(de, /2\.327(?:&nbsp;|\u00a0)€/);
assert.match(de, /keine garantierte oder lebenslange Tarif-Rente/i);
assert.match(de, /Bundesfinanzministerium · Leistungsphase/);
assert.match(de, /§ 229 SGB V · Versorgungsbezüge/);
assert.match(de, /durchschnittlicher Zusatzbeitrag von 2,9 %/);
assert.match(de, /modellierter Gesamtaufwand pro Jahr/);
assert.match(de, /§ 3 Nr\. 63 EStG/);
assert.match(de, /zwölf gleich hohe Monatsbeiträge/);
assert.match(de, /Deutsche Rentenversicherung/);
assert.match(de, /Gesetze im Internet · Rechengrößen 2027/);
assert.match(de, /Bundesgesundheitsministerium · GKV/);
assert.match(de, /Bundesgesundheitsministerium · Pflegeversicherung/);

assert.match(en, /€169,920/);
assert.match(en, /€17,969\.04/);
assert.match(en, /€187,889\.04/);
assert.match(en, /In the selected model, a €708 pension contribution is set against a potential additional social charge of €74\.87\./);
assert.match(en, /10% − 2% = 8% model return/);
assert.match(en, /Historical 15-year value/);
assert.match(en, /11\.10% p\.a\./);
assert.match(en, /9\.10% after the selected 2-percentage-point cost assumption/);
assert.match(en, /equivalent monthly return/);
assert.match(en, /monthly 4% model withdrawal before deductions/);
assert.match(en, /€3,324/);
assert.match(en, /€2,327/);
assert.match(en, /not a guaranteed or lifelong tariff pension/i);
assert.match(en, /Federal Ministry of Finance · benefit phase/);
assert.match(en, /Section 229 SGB V · pension benefits/);
assert.match(en, /modelled total annual employer cost/);
assert.match(en, /Section 3 no\. 63 EStG/);
assert.match(en, /twelve equal monthly contributions/);
assert.match(en, /German Pension Insurance/);
assert.match(en, /Federal law portal · 2027 reference values/);
assert.match(en, /Federal Ministry of Health · statutory health insurance/);
assert.match(en, /Federal Ministry of Health · long-term care insurance/);

console.log('Rendered bAV employer calculator contract passed.');
