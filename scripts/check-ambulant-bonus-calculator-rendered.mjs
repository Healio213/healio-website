import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { createServer } from 'vite';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({
  root: rootDir,
  logLevel: 'silent',
  plugins: [{
    name: 'test-vercel-insights-stub',
    resolveId(id) {
      return id === '/_vercel/insights/script.js' ? '\0test-vercel-insights-stub' : null;
    },
    load(id) {
      return id === '\0test-vercel-insights-stub' ? '' : null;
    },
    transformIndexHtml(html) {
      return html.replace('<script defer src="/_vercel/insights/script.js"></script>', '');
    },
    configureServer(viteServer) {
      viteServer.middlewares.use('/_vercel/insights/script.js', (_request, response) => {
        response.statusCode = 204;
        response.end();
      });
    },
  }],
  server: {
    host: '127.0.0.1',
    port: 0,
    watch: { ignored: ['**/dist/**'] },
  },
});

let browser;

try {
  await server.listen();
  const address = server.httpServer?.address();
  assert(address && typeof address !== 'string', 'Vite test server did not expose a local port.');

  browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const openBonusCalculator = async () => {
    await page.waitForSelector('#bonus-rechner summary');
    assert.equal(await page.$eval('#bonus-rechner details', (details) => details.open), false, 'The bonus calculator starts collapsed.');
    await page.click('#bonus-rechner summary');
    await page.waitForSelector('#bonus-calculator', { visible: true });
    assert(await page.$eval('#bonus-calculator', (calculator) => calculator.closest('details').open), 'Opening the summary must reveal the bonus calculator.');
  };
  await page.goto(`http://127.0.0.1:${address.port}/ambulant`, { waitUntil: 'domcontentloaded' });
  await openBonusCalculator();
  await page.waitForSelector('button[aria-label="Schutzimpfung: Anzahl erhöhen"]');

  const exerciseCounter = async ({ incrementLabel, attempts }) => {
    const interactionFound = await page.evaluate(({ incrementLabel: label, attempts: clickCount }) => {
      const reset = [...document.querySelectorAll('button')]
        .find((button) => button.textContent.trim() === 'Auswahl zurücksetzen');
      const increment = document.querySelector(`button[aria-label="${label}"]`);

      if (!reset || !increment) return false;

      reset.click();
      for (let index = 0; index < clickCount; index += 1) increment.click();
      return true;
    }, { incrementLabel, attempts });

    assert(interactionFound, `Counter controls not found for ${incrementLabel}.`);
    await new Promise((resolve) => setTimeout(resolve, 100));

    return page.evaluate((label) => {
      const increment = document.querySelector(`button[aria-label="${label}"]`);
      const subsidyLabel = [...document.querySelectorAll('span')]
        .find((node) => node.textContent.trim() === 'Erreichtes Zuschusspotenzial:');

      return {
        count: Number(increment?.previousElementSibling?.textContent.trim()),
        disabled: Boolean(increment?.disabled),
        maxText: increment?.nextElementSibling?.textContent.trim() || '',
        subsidyPotential: subsidyLabel?.parentElement?.lastElementChild?.textContent.trim() || '',
      };
    }, incrementLabel);
  };

  const vaccinations = await exerciseCounter({
    incrementLabel: 'Schutzimpfung: Anzahl erhöhen',
    attempts: 20,
  });
  const childCheckups = await exerciseCounter({
    incrementLabel: 'U-Untersuchungen (U1-U11): Anzahl erhöhen',
    attempts: 20,
  });
  // Werte ab 2027 (81. Satzungsnachtrag, Stand 15.12.2026 nach Franks Vorgabe 10.12.2026): Schutzimpfung
  // 10 EUR Geldbonus, also 30 EUR Zuschuss je Impfung.
  assert.deepEqual({ vaccinations, childCheckups }, {
    vaccinations: {
      count: 8,
      disabled: true,
      maxText: 'max. 8',
      subsidyPotential: '240 €',
    },
    childCheckups: {
      count: 12,
      disabled: true,
      maxText: 'max. 12',
      subsidyPotential: '360 €',
    },
  }, 'Countable bonus activities must stop at their documented UI and calculation caps.');

  // Die vollständige Mutterschaftsvorsorge zählt ab 2027 als ein Posten (100 EUR, 300 EUR Zuschuss).
  const maternity = await page.evaluate(() => {
    const reset = [...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Auswahl zurücksetzen');
    reset?.click();
    const toggle = [...document.querySelectorAll('[role="checkbox"]')]
      .find((node) => (node.getAttribute('aria-label') || '').startsWith('Vollständige Mutterschaftsvorsorge.'));
    toggle?.click();
    return {
      counter: Boolean(document.querySelector('button[aria-label^="Vollständige Mutterschaftsvorsorge: Anzahl"], button[aria-label^="Mutterschaftsvorsorge: Anzahl"]')),
      label: toggle?.getAttribute('aria-label') || '',
    };
  });
  await new Promise((resolve) => setTimeout(resolve, 100));
  const maternitySubsidy = await page.evaluate(() => [...document.querySelectorAll('span')]
    .find((node) => node.textContent.trim() === 'Erreichtes Zuschusspotenzial:')?.parentElement?.lastElementChild?.textContent.trim() || '');
  assert.equal(maternity.counter, false, 'Maternity care is one item from 2027, not a counter.');
  assert.match(maternity.label, /100 Geldbonus, 300 Zuschuss/);
  assert.equal(maternitySubsidy, '300 €');

  const readDentalBonusCard = async ({ route, amount, cta }) => {
    await page.goto(`http://127.0.0.1:${address.port}${route}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((expectedAmount) => (
      [...document.querySelectorAll('strong')]
        .some((node) => node.textContent.trim() === expectedAmount)
    ), {}, amount);
    await openBonusCalculator();

    return page.evaluate(({ expectedAmount, expectedCta }) => {
      const amountNode = [...document.querySelectorAll('strong')]
        .find((node) => node.textContent.trim() === expectedAmount);
      const ctaNode = [...document.querySelectorAll('a')]
        .find((node) => node.textContent.replace(/\s+/g, ' ').trim() === expectedCta);

      return {
        cardText: amountNode?.parentElement?.innerText.replace(/\s+/g, ' ').trim() || '',
        ctaHref: ctaNode?.getAttribute('href') || '',
      };
    }, { expectedAmount: amount, expectedCta: cta });
  };

  const germanDentalBonus = await readDentalBonusCard({
    route: '/zahn',
    amount: '500 EUR',
    cta: 'Zahn-Check starten',
  });
  assert.match(germanDentalBonus.cardText, /Höchstbetrag laut Satzung ab 2027 · passende Nachweise · anerkannte Eigenkosten/);
  assert.doesNotMatch(germanDentalBonus.cardText, /810|1\.155|400 bis 700/);
  assert.match(germanDentalBonus.cardText, /tatsächlich erreichbare.*hängt von den aktuellen Bonusbedingungen ab/i);
  const germanDentalTarget = new URL(germanDentalBonus.ctaHref, `http://127.0.0.1:${address.port}/zahn`);
  assert.equal(germanDentalTarget.pathname, '/zahn', 'The German dental bonus CTA must stay on its route.');
  assert.equal(germanDentalTarget.hash, '#zahn-check', 'The German dental bonus CTA must keep opening the dental check.');

  const englishDentalBonus = await readDentalBonusCard({
    route: '/en/dental',
    amount: '€500',
    cta: 'Start the dental check',
  });
  assert.match(englishDentalBonus.cardText, /Maximum under the statutes from 2027 · suitable evidence · recognised out-of-pocket costs/);
  assert.match(englishDentalBonus.cardText, /actually available depends on the current bonus terms/i);
  const englishDentalTarget = new URL(englishDentalBonus.ctaHref, `http://127.0.0.1:${address.port}/en/dental`);
  assert.equal(englishDentalTarget.pathname, '/en/dental', 'The English dental bonus CTA must stay on its route.');
  assert.equal(englishDentalTarget.hash, '#zahn-check', 'The English dental bonus CTA must keep opening the dental check.');

  console.log('Rendered bonus caps and dental assumptions passed.');
} finally {
  await browser?.close();
  await server.close();
}
