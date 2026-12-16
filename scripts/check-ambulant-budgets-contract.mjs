/**
 * Prüfvertrag Tarifbudgets SDK Ambulant 100 (Franks Bestätigung 15.12.2026):
 * 3.000 EUR = 1.000 Naturheilverfahren + 500 Sehhilfen + 500 Vorsorge
 * + 1.000 Hilfsmittel und Zuzahlungen, je zwei Kalenderjahre. Der Kassenbonus
 * gehört nicht dazu. Geprüft werden das Modul und die Stellen, die die
 * Teilbeträge nennen und auf das Modul umgestellt sind.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SDK_AMBULANT_BUDGETS, SDK_AMBULANT_BUDGET_SUMME, betragDe } from '../src/data/sdkAmbulantBudgets.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lies = (datei) => fs.readFileSync(path.join(root, datei), 'utf8');

assert.deepEqual({ ...SDK_AMBULANT_BUDGETS }, { naturheilverfahren: 1000, sehhilfen: 500, vorsorge: 500, hilfsmittelZuzahlungen: 1000 });
assert.equal(SDK_AMBULANT_BUDGET_SUMME, 3000);
assert.equal(betragDe(SDK_AMBULANT_BUDGET_SUMME), '3.000');
assert.equal(betragDe(500), '500');
assert.ok(Object.isFrozen(SDK_AMBULANT_BUDGETS));

const teile = '1.000 EUR für Naturheilverfahren, 500 EUR für Sehhilfen, 500 EUR für Vorsorge, Impfungen';

// FAQ auf /ambulant (sichtbarer, vorgerenderter Text)
const { AMBULANT_FAQS } = await import(pathToFileURL(path.join(root, 'src/components/sections/ambulant/ambulantFaqs.js')).href);
const faqText = JSON.stringify(AMBULANT_FAQS.de ?? AMBULANT_FAQS);
assert.ok(faqText.includes('Die 3.000 EUR sind die Summe aus vier getrennten Erstattungsbudgets'));
assert.ok(faqText.includes(teile));
assert.ok(faqText.includes('sowie 1.000 EUR für Hilfsmittel und gesetzliche Zuzahlungen'));
assert.match(lies('src/components/sections/ambulant/ambulantFaqs.js'), /sdkAmbulantBudgets\.js/);

// Funnel-Seite
const funnel = lies('src/components/BenefitFunnelPage.jsx');
assert.match(funnel, /sdkAmbulantBudgets/);
assert.match(funnel, /betragDe\(SDK_AMBULANT_BUDGET_SUMME\)\} EUR Gesundheitsbudget/);
assert.doesNotMatch(funnel, /bis zu 3\.000 EUR Gesundheitsbudget/, 'keine fest eingetragene Summe an der umgestellten Stelle');
assert.match(funnel, /Das Bonusbeispiel ist davon getrennt: Ein anerkannter Bonuszuschuss kann den Beitrag mitfinanzieren, erhöht aber nicht die Leistungstöpfe\./);

// Mail 1
const mails = await import(pathToFileURL(path.join(root, 'shared/check-bonus-mails.js')).href);
const mail = mails.baueSerienmail(1, { vorname: 'Test Person', abmeldeUrl: 'u', jetzt: 1 });
assert.ok(mail.text.includes('bis zu 1.000 Euro in zwei Kalenderjahren'));
assert.match(lies('shared/check-bonus-mails.js'), /SDK_AMBULANT_BUDGETS\.naturheilverfahren/);

// Der Bonus gehört nicht in die Summe
assert.doesNotMatch(lies('src/data/sdkAmbulantBudgets.js'), /bonus\s*:/i);

console.log('Tarifbudgets SDK Ambulant 100: Summe 3.000 aus vier Teilbeträgen, FAQ, Funnel-Seite und Mail 1 stimmen mit dem Modul überein.');

// Schwangerschafts-Kachel (Franks Entscheidung 16.12.2026): Tarifbudget (500 EUR Vorsorge)
// und Kassenleistungen der IKK classic (555 EUR) werden getrennt genannt, nie addiert.
// Die 555 EUR sind Kassenleistungen, kein Kassenbonus.
const findeSchwangerschaft = (o) => {
  for (const [k, v] of Object.entries(o)) {
    if (k === 'schwangerschaft' && v && typeof v === 'object' && 'hint' in v) return v;
    if (v && typeof v === 'object') { const r = findeSchwangerschaft(v); if (r) return r; }
  }
  return null;
};
for (const sprache of ['de', 'en']) {
  const block = findeSchwangerschaft(JSON.parse(lies(`src/i18n/locales/${sprache}/ambulant.json`)));
  assert.ok(block, `${sprache}: Block schwangerschaft vorhanden`);
  const alles = [block.desc, block.budget, block.hint].join(' ');
  assert.doesNotMatch(alles, /über 1\.000|Gesamtleistung|Gesamtrechnung|Schwangerschafts-Budget|over €\s?1,000|total benefits|total budget/i, `${sprache}: keine Summe aus Tarif und Kasse`);
  assert.doesNotMatch(alles, /Bonus|bonus/, `${sprache}: die 555 EUR sind Kassenleistungen, kein Bonus`);
  assert.match(alles, /500/);
  assert.match(alles, /555/);
  assert.match(alles, /IKK classic/);
}
const sDe = findeSchwangerschaft(JSON.parse(lies('src/i18n/locales/de/ambulant.json')));
assert.equal(sDe.desc, 'Aus dem Tarif: 500 € Vorsorge-Budget. Von der IKK classic: eigene Leistungen bis zu 555 €.');
assert.equal(sDe.budget, 'Tarif: 500 € Vorsorge | IKK classic: 250 € Hebamme, 100 € Mineralstoffe, 100 € Vorsorge');
console.log('Schwangerschafts-Kachel: Tarif und Kasse getrennt.');
