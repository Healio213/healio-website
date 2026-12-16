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
