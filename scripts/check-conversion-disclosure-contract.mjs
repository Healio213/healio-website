import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { runInNewContext } from 'node:vm';
import { parse } from '@babel/parser';
import traverseModule from '@babel/traverse';
import { sanitizeReferrer } from '../src/lib/referrer.js';
import { getDentalContent } from '../src/components/sections/dental/dentalContent.js';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const expect = (condition, message) => {
  if (!condition) {
    console.error(`Conversion-Disclosure-Contract verletzt: ${message}`);
    process.exit(1);
  }
};
const traverse = traverseModule.default || traverseModule;
const jsxAttribute = (node, name) => node.attributes.find((item) => item.type === 'JSXAttribute' && item.name.name === name)?.value;
const componentNodes = (source, name) => {
  const nodes = [];
  traverse(parse(source, { sourceType: 'module', plugins: ['jsx'] }), {
    JSXOpeningElement(elementPath) {
      if (elementPath.node.name.type === 'JSXIdentifier' && elementPath.node.name.name === name) nodes.push(elementPath);
    },
  });
  return nodes;
};
const germanOnlyComponent = (source, name) => {
  const nodes = componentNodes(source, name);
  return nodes.length === 1 && nodes.every((elementPath) => Boolean(elementPath.findParent((parent) => {
    if (!parent.isLogicalExpression({ operator: '&&' }) || elementPath.node.start < parent.node.right.start) return false;
    const test = source.slice(parent.node.left.start, parent.node.left.end);
    return runInNewContext(test, { lang: 'de', language: 'de' }, { timeout: 1000 }) === true
      && runInNewContext(test, { lang: 'en', language: 'en' }, { timeout: 1000 }) === false;
  })));
};
const hasSingleVariant = (source, name, variant) => {
  const nodes = componentNodes(source, name);
  return nodes.length === 1 && jsxAttribute(nodes[0].node, 'variant')?.value === variant;
};

const ambulantPage = read('src/pages/AmbulantPage.jsx');
const ambulantHero = read('src/components/sections/ambulant/AmbulantHero.jsx');
const ambulantFlow = read('src/components/sections/ambulant/AmbulantConversionFlow.jsx');
const bonusCalculator = read('src/components/sections/ambulant/AmbulantBonusCalculator.jsx');
const bonusCalculatorDe = read('src/i18n/locales/de/ambulant.json');
const dentalPage = read('src/pages/ZahnPage.jsx');
const dentalCheck = read('src/components/sections/dental/DentalZahnCheck.jsx');
const dentalContent = read('src/components/sections/dental/dentalContent.js');
const inpatientPage = read('src/pages/StationaerPage.jsx');
const inpatientSelector = read('src/components/sections/stationaer/StationaerTariffSelector.jsx');
const inpatientTwoWays = read('src/components/sections/shared/ZweiWegeFinanzierung.jsx');
const inpatientDe = read('src/i18n/locales/de/stationaer.json');
const veterinaryPage = read('src/pages/VeterinaryHomePage.jsx');
const veterinarySelector = read('src/components/sections/veterinary/TariffSelection.jsx');
const veterinaryForm = read('src/components/sections/VeterinaryContactForm.jsx');
const veterinaryDe = read('src/i18n/locales/de/veterinary.json');
const friendlyIcons = read('src/components/ui/healioSoftClayIcons.js');
const header = read('src/components/Header.jsx');
const sdkUrl = read('src/lib/sdk-url.js');

// Ambulant: Bedarf, Tarif und KassenBoost bleiben ein einziger linearer Weg.
expect(/href=\{fromBonusTopic \? '#tarifwahl' : '#budget-kompass'\}/.test(ambulantHero), 'Der normale Ambulant-Hero führt in den Budget-Kompass, der Themenanschluss direkt zur Tarifwahl.');
expect(/<AmbulantHero\s+fromBonusTopic=\{fromBonusTopic\}\s*\/>[\s\S]*?<AmbulantConversionFlow\s+fromBonusTopic=\{fromBonusTopic\}\s+geburtsjahrEingabe=\{geburtsjahrEingabe\}\s+setGeburtsjahrEingabe=\{setGeburtsjahrEingabe\}\s*\/>/.test(ambulantPage), 'Ambulant braucht einen durchgängig optionalen Themenanschluss in Hero und Funnel und denselben Jahrgang in Tarifwahl und Bonusrechner.');
expect(ambulantFlow.indexOf('<ExplainerVideoCard') < ambulantFlow.indexOf('id="budget-kompass"'), 'Ambulant muss das Erklärvideo vor dem Budget-Kompass zeigen.');
expect(germanOnlyComponent(ambulantFlow, 'ExplainerVideoCard'), 'Das deutsche Ambulant-Video darf auf der englischen Route keinen Abschnitt rendern.');
expect(ambulantFlow.indexOf('id="budget-kompass"') < ambulantFlow.indexOf('id="tarifwahl"'), 'Auf Ambulant muss die Bedarfseinordnung vor der Tarifwahl stehen.');
const ambulantSections = [];
traverse(parse(ambulantFlow, { sourceType: 'module', plugins: ['jsx'] }), {
  JSXOpeningElement({ node }) {
    if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'section') return;
    const attr = (name) => node.attributes.find((item) => item.type === 'JSXAttribute' && item.name.name === name)?.value;
    const classValue = attr('className');
    ambulantSections.push({
      start: node.start, id: attr('id')?.value,
      classes: classValue?.type === 'StringLiteral' ? classValue.value.split(/\s+/) : [],
    });
  },
});
const tariffSections = ambulantSections.filter((section) => section.id === 'tarifwahl');
// Frank 01.11.2026: Der eigene KassenBoost-Werbeblock entfällt auch am Desktop.
// Finanzierungswege und IKK-Strecke sind zu einem Abschnitt zusammengelegt:
// Nach der Tarifwahl steht nur noch die IKK-Strecke, keine Zwei-Wege-Karten.
const ikkMatch = /<div className="([^"]+)">\s*<AmbulantIKKWechsel variant="ambulant"/.exec(ambulantFlow);
expect(tariffSections.length === 1 && ikkMatch, 'Tarifwahl und IKK-Strecke müssen als eindeutige Abschnitte vorhanden sein.');
expect(!/<ZweiWegeFinanzierung/.test(ambulantFlow), 'Ambulant zeigt die Finanzierungswege nicht zusätzlich zur IKK-Strecke.');
expect(!ambulantSections.some((section) => section.classes.includes('bg-[#071722]')), 'Ambulant zeigt keinen zusätzlichen KassenBoost-Werbeblock mehr.');
const mobileOrder = (section) => {
  const token = section.classes.find((item) => /^order-(?:\d+|\[\d+\])$/.test(item));
  return token ? Number(token.match(/\d+/)[0]) : null;
};
const ikkBlock = { start: ikkMatch?.index ?? -1, classes: ikkMatch ? ikkMatch[1].split(/\s+/) : [] };
expect(tariffSections[0].start < ikkBlock.start
  && mobileOrder(tariffSections[0]) !== null && mobileOrder(ikkBlock) !== null
  && mobileOrder(tariffSections[0]) < mobileOrder(ikkBlock),
'Der Kassenwechsel darf sowohl im Quelltext als auch in der mobilen CSS-Reihenfolge erst nach der Tarifwahl erklärt werden.');
// Rote Linie (Healio/CONTENT-ROTE-LINIE-B2C.md): Der Bonus kann den Beitrag
// „ganz oder teilweise“ ausgleichen, nie pauschal „bis zu 100 %“ oder
// „Hol dir deinen Beitrag zurück“.
expect(/ganz oder teilweise/i.test(read('src/components/sections/ambulant/AmbulantAufEinenBlick.jsx')), 'Ambulant muss die mögliche Beitragsentlastung als „ganz oder teilweise“ nennen.');
expect(!/bis zu 100 %[^'\n]{0,40}ausgleich|Bis zu 100 % können möglich|Ja, bis zu 100 %|Hol dir deinen Beitrag zurück|up to 100%[^'\n]{0,40}(?:offset|premium)/i.test(ambulantFlow), 'Ambulant darf die Beitragsentlastung nicht pauschal mit bis zu 100 Prozent bewerben.');
expect(/Wie viel, hängt von deiner Kasse/i.test(read('src/components/sections/ambulant/AmbulantAufEinenBlick.jsx')), 'Der Bonus-Hinweis braucht die persönliche Berechnungsgrundlage in Sichtnähe.');
expect(!/AmbulantIKKWechsel|KassenBoostChoiceHint|AmbulantBonusCalculator/.test(ambulantPage), 'Ambulant darf keine alte IKK- oder Doppelrechner-Strecke mehr rendern.');

// Gemeinsamer Bonusrechner: Werte ab 2027 (81. Satzungsnachtrag, Franks Entscheidung
// 15.12.2026) trennen Geldbonus und Zuschuss fachlich sauber.
expect(/cash:\s*10,\s*subsidy:\s*30/.test(bonusCalculator) && /cash:\s*25,\s*subsidy:\s*75/.test(bonusCalculator), 'Der Bonusrechner muss Geldbonus und dreifachen Zuschuss getrennt modellieren.');
expect(/\{ id: 'mutterschaft', cash: 100, subsidy: 300 \}/.test(bonusCalculator), 'Die vollständige Mutterschaftsvorsorge zählt ab 2027 als ein Posten (100 EUR Geldbonus, 300 EUR Zuschuss).');
expect(/subsidyCap:\s*IKK_ZUSCHUSS_DECKEL/.test(bonusCalculator), 'Der Zuschuss muss auf den Höchstbetrag laut Satzung (500 EUR im Jahr) gedeckelt sein.');
expect(/category:\s*'status'/.test(bonusCalculator) && /!hasRegularActivity/.test(bonusCalculator), 'Statuswerte dürfen nur zusammen mit einer regelmäßigen Aktivität zählen.');
expect(/Math\.min\(totalSubsidyPotential,\s*jahresbeitrag\)/.test(bonusCalculator), 'Der Versicherungszuschuss muss auf den nachgewiesenen Jahresbeitrag gedeckelt sein.');
expect(!/nettoErgebnis|resultPlus/.test(bonusCalculator), 'Ein nicht auszahlbarer Zuschussüberschuss darf nicht als Plus erscheinen.');
expect(/Geldbonus und Zuschuss sind Alternativen/.test(bonusCalculatorDe), 'Die Entweder-oder-Logik muss direkt am Rechner erklärt werden.');
// Deckt der Zuschuss den Beitrag, zeigt der Rechner einen bedingten Satz statt „0 €“ als effektive Kosten.
expect(/const bonusDecktBeispiel = effektivKosten === 0 && anrechenbarerZuschuss > 0;/.test(bonusCalculator) && /\{!bonusDecktBeispiel && \(/.test(bonusCalculator), 'Der Bonusrechner darf bei gedecktem Beitrag keine „0 €“ als effektive Kosten zeigen.');
expect(/"effectiveZeroNote": "Dein Bonus kann den Beitrag in diesem Beispiel ausgleichen, die Höhe hängt von deinen Aktivitäten ab\."/.test(bonusCalculatorDe), 'Statt „0 €“ braucht der Rechner den bedingten Satz mit Abhängigkeit von den Aktivitäten.');

// Zahn: ein lokaler Check, zwei Wege (Franks Entscheidung 05.10.2026): UKV ZahnPRIVAT
// für alle Situationen ohne angeratene Behandlung, auch 1 bis 3 fehlende Zähne mit
// Zuschlag je Zahn, und die Bayerische nur mit ZAHN Sofort für den Sofortschutz.
expect(dentalPage.indexOf('<DentalVideoSection />') < dentalPage.indexOf('<DentalZahnCheck />'), 'Zahn muss das Erklärvideo vor dem Zahn-Check zeigen.');
expect(germanOnlyComponent(dentalPage, 'DentalVideoSection'), 'Das deutsche Zahn-Video darf auf der englischen Route keinen Abschnitt rendern.');
expect(dentalPage.indexOf('<DentalZahnCheck />') < dentalPage.indexOf('id="kassenbonus"'), 'Der Zahn-Check muss vor der Bonusbrücke stehen.');
expect(/routes:\s*\['UKV ZahnPRIVAT', 'Bayerische mit ZAHN Sofort'\]/.test(dentalContent), 'Der Zahn-Check muss genau die zwei Wege UKV ZahnPRIVAT und Bayerische mit ZAHN Sofort enthalten.');
// Der unveränderte UKV-Link wählt keinen Tarif vor. Die Orientierung aus dem
// lokalen Check muss deshalb vor dem Rechnerknopf bis zur manuellen Auswahl
// reichen, in jedem UKV-Ergebnis und in beiden Sprachen.
for (const lang of ['de', 'en']) {
  const check = getDentalContent(lang).check;
  expect(Object.keys(check.results).length === 10, `Der Zahn-Check hat zehn Ergebniswege, neun bisherige und die Bayerische ohne ZAHN Sofort (${lang}).`);
  const ukvResults = Object.values(check.results).filter((result) => result.ctaType === 'ukv');
  expect(ukvResults.length === 6, `Alle sechs UKV-Ergebniswege bleiben erhalten (${lang}).`);
  for (const result of ukvResults) {
    expect(typeof result.calculatorHint === 'string' && result.calculatorHint.includes('ZahnPRIVAT'), `UKV braucht einen verständlichen Tarif-Auswahlhinweis (${lang}).`);
    // Befund 3 (12.11.2026): Nur die zwei Ergebnisse mit genau einem Tarif öffnen die UKV-Strecke
    // mit vorgewähltem Tarif (Kennung belegt, live geprüft). Alle anderen bleiben bei der manuellen Auswahl.
    const single = result === check.results.ukvLeistung || result === check.results.ukvPreis;
    expect(single
      ? (lang === 'de' ? /schon ausgewählt/ : /already selected/).test(result.calculatorHint)
      : (lang === 'de' ? /kein Tarif vorausgewählt/ : /No plan is preselected/).test(result.calculatorHint), `Der Hinweis passt zur tatsächlichen Tarifvorauswahl (${lang}).`);
  }
  expect(check.results.ukvLeistung.calculatorHint.includes('ZahnPRIVAT 100') && check.results.ukvPreis.calculatorHint.includes('ZahnPRIVAT 75'), `Der genannte Tarif wird in die Rechner-Übergabe übernommen (${lang}).`);
}
expect(/ukvLeistung: UKV_ZAHN_100_URL/.test(dentalCheck) && /ukvPreis: UKV_ZAHN_75_URL/.test(dentalCheck), 'Die Ergebnisse mit genau einem Tarif nutzen die UKV-Links mit vorgewähltem Tarif.');
expect(dentalCheck.indexOf('id="zahn-calculator-handoff"') < dentalCheck.indexOf('href={CTA_HREF_BY_RESULT[resultKey]'), 'Der UKV-Tarif-Auswahlhinweis steht vor dem externen Rechnerknopf.');
expect(/aria-describedby=\{result\.ctaType === 'ukv' \? 'zahn-calculator-handoff' : undefined\}/.test(dentalCheck), 'Der UKV-Knopf verweist auch für Hilfstechnologien auf den Auswahlhinweis.');
expect(/1 bis 3 fehlenden, noch nicht ersetzten Zähnen/.test(dentalContent), 'Der UKV-Lückenweg muss die Grenze von ein bis drei fehlenden Zähnen erklären.');
expect(/6,10 EUR[^']*9,00 EUR[^']*10,90 EUR/.test(dentalContent), 'Der UKV-Lückenweg muss die geprüften Zuschläge je Zahn nennen.');
// UKV-Lückenregel (Maklerbetreuer, 05.10.2026): Heil- und Kostenplan oder Anratung in den
// letzten 2 Jahren schließt genau diese Behandlung aus, liegt das länger zurück, ist sie
// wieder versichert. Ob der bloße Wunsch nach einem Lückenschluss schadet, hat die UKV nicht
// bestätigt, deshalb steht dazu nichts im öffentlichen Text. Der Kontakt bleibt nur als Ergänzung, nie als einzige Aussage.
const zahnDe = read('src/i18n/locales/de/zahn.json');
const zahnEn = read('src/i18n/locales/en/zahn.json');
const seoRoutesSource = read('scripts/seo-routes.mjs');
const nitaKnowledge = read('public/mia-knowledge-base.txt');
const fehlenderZahnRatgeber = read('src/content/ratgeber/zahnzusatzversicherung-fehlender-zahn.js');
expect(/Eine ältere Empfehlung macht eine aktuell beabsichtigte oder laufende Versorgung nicht automatisch versichert\./.test(dentalContent), 'Das UKV-Lückenergebnis muss den aktuellen Behandlungsstand trotz älterer Empfehlung prüfen lassen.');
expect(/An older recommendation does not automatically cover restoration that is currently intended or underway\./.test(dentalContent), 'Das englische UKV-Lückenergebnis braucht dieselbe fachliche Abgrenzung.');
expect(/Wurde die Versorgung der Lücke in den letzten 2 Jahren angeraten, ist sie aktuell beabsichtigt oder läuft sie schon, ist genau diese Behandlung nicht versichert\./.test(dentalContent), 'Die UKV-Lückenkarte muss Rückblick und aktuell beabsichtigte oder laufende Versorgung unterscheiden.');
for (const [file, source] of Object.entries({ 'dentalContent.js': dentalContent, 'de/zahn.json': zahnDe, 'en/zahn.json': zahnEn, 'seo-routes.mjs': seoRoutesSource, 'mia-knowledge-base.txt': nitaKnowledge, 'Ratgeber fehlender Zahn': fehlenderZahnRatgeber })) {
  expect(!/(?:bloße Wunsch|irgendwann schließen lassen möchtest|ist kein Hindernis|is no obstacle|genau dieses Implantat)/.test(source), `${file} darf keine unbestätigte Aussage zum Wunsch nach Lückenschluss und kein Implantat-only-Beispiel enthalten.`);
}
expect(/contactLabel: 'Fragen zu deiner Lücke\? Sprich vorher mit uns'/.test(dentalContent) && /result\.contactLabel/.test(dentalCheck) && /getPath\('kontakt'\)/.test(dentalCheck), 'Der UKV-Lückenweg behält den Kontakt als Ergänzung zur Regel.');
const oldGapContactOnly = /(?:schon geplant oder (?:wurde sie dir )?empfohlen, sprich vor dem Antrag mit uns|schon geplant\? Sprich vorher mit uns|already planned or (?:has been )?recommended, talk to us before applying|already planned\? Talk to us first)/i;
for (const [file, source] of Object.entries({ 'dentalContent.js': dentalContent, 'de/zahn.json': zahnDe, 'en/zahn.json': zahnEn, 'seo-routes.mjs': seoRoutesSource, 'mia-knowledge-base.txt': nitaKnowledge, 'Ratgeber fehlender Zahn': fehlenderZahnRatgeber })) {
  expect(!oldGapContactOnly.test(source), `${file} darf bei geplanter Lückenversorgung nicht mehr nur auf das Gespräch verweisen, die 2-Jahres-Regel gehört dazu.`);
}
const gapFaqAnswer = dentalContent.match(/q: 'Kann ich mich mit fehlenden Zähnen noch versichern\?',\s*a: '([^']+)'/)?.[1];
expect(Boolean(gapFaqAnswer) && /aktuell beabsichtigt oder läuft/.test(gapFaqAnswer) && /Eine ältere Empfehlung allein garantiert keine Deckung/.test(gapFaqAnswer), 'Die Zahn-FAQ zu fehlenden Zähnen darf aus einer älteren Empfehlung keine automatische Deckung ableiten.');
expect(Boolean(gapFaqAnswer) && seoRoutesSource.includes(`name: 'Kann ich mich mit fehlenden Zähnen noch versichern?', acceptedAnswer: { '@type': 'Answer', text: '${gapFaqAnswer}' }`), 'Das FAQ-Schema auf /zahn muss die Lücken-Antwort wortgleich zur sichtbaren FAQ tragen.');
// UKV-Antrag 6.2.2: Empfehlungen haben eine Rückblickfrist, beabsichtigte und
// laufende Behandlungen werden unabhängig davon abgefragt.
expect(/text: 'Hat dein Zahnarzt in den letzten 2 Jahren eine Behandlung empfohlen\? Ist aktuell eine beabsichtigt oder läuft sie schon\?'/.test(dentalContent) && /text: 'Has your dentist recommended treatment in the last 2 years\? Is any treatment currently intended or underway\?'/.test(dentalContent), 'Frage 1 des Zahn-Checks muss Rückblick und aktuellen Behandlungsstand in DE und EN abfragen.');
expect(/question\.rules/.test(dentalCheck) && /title: 'Vor mehr als 2 Jahren empfohlen\?'/.test(dentalContent), 'Frage 1 behält den sichtbaren Regelkasten zu älteren Empfehlungen.');
// Angeratenes Zahnziehen (Konzept Antragsstrecke 12.10.2026, Risiko 7): Die Bayerische lehnt bei
// angeratener Extraktion ab, ohne Ausnahme für Weisheitszähne. Die Antwort „ziehen“ in Frage 2
// beendet den Check deshalb sofort in der persönlichen Klärung, nie im Sofort-Weg.
expect(/ziehen: \{ label: 'Noch nicht, aber ein Zahn soll gezogen werden'/.test(dentalContent) && /ziehen: \{ label: 'Not yet, but a tooth needs to be extracted'/.test(dentalContent), 'Frage 2 braucht in DE und EN die Antwort zum angeratenen Zahnziehen.');
for (const lang of ['de', 'en']) {
  const { q1, q2 } = getDentalContent(lang).check.questions;
  expect(Object.keys(q2.options).join(',') === 'keine,ziehen,wenige,viele', `Frage 2 behält die Antwort zum Zahnziehen an zweiter Stelle (${lang}).`);
  expect((lang === 'de' ? /Das gilt auch für Weisheitszähne\./ : /This includes wisdom teeth\./).test(q2.options.ziehen?.sub || ''), `Die Antwort zum Zahnziehen schließt Weisheitszähne ausdrücklich ein (${lang}).`);
  expect((lang === 'de' ? /^Etwa Krone, Füllung, Implantat oder das Ziehen eines Zahns\./ : /^For example a crown, filling, implant or a tooth extraction\./).test(q1.hint), `Der Hinweis zu Frage 1 nennt das Ziehen eines Zahns als Behandlung (${lang}).`);
}
const dentalComputeSource = dentalCheck.slice(dentalCheck.indexOf('const computeResult = '), dentalCheck.indexOf('const CTA_HREFS'));
const dentalCompute = runInNewContext(`${dentalComputeSource}\ncomputeResult;`, {}, { timeout: 1000 });
const dentalIsDoneSource = dentalCheck.match(/const isDone =([\s\S]*?);\n/)?.[1];
const dentalIsDone = (answers, path, currentQuestionId) => runInNewContext(dentalIsDoneSource, { answers, path, currentQuestionId }, { timeout: 1000 });
for (const q1 of ['ja', 'nein']) {
  for (const q3 of [undefined, 'nein']) {
    const answers = q3 ? { q1, q2: 'ziehen', q3 } : { q1, q2: 'ziehen' };
    expect(dentalCompute(answers) === 'sonderKomplex', `Angeratenes Zahnziehen führt in die persönliche Klärung (q1=${q1}${q3 ? `, q3=${q3}` : ''}).`);
  }
  expect(Boolean(dentalIsDoneSource) && dentalIsDone({ q1, q2: 'ziehen' }, ['q1', 'q2'], 'q3') === true, `Nach „ziehen“ endet der Check sofort, ohne Frage 3 (q1=${q1}).`);
}
expect(dentalCompute({ q1: 'ja', q2: 'keine', q3: 'nein' }) === 'sofort', 'Der Sofort-Weg der Bayerischen bleibt für Behandlung ohne Lücke und ohne Vorgeschichte erhalten.');
// Frank 04.11.2026: Dritte Antwort in Frage 1 für eine schon abgerechnete Behandlung.
// Sie führt nie in den Sofort-Weg und seit 12.11.2026 auch nie zur UKV (deren Antragsfrage
// GF0073 fragt nach Empfehlungen der letzten 2 Jahre): Bayerische ohne ZAHN Sofort, bei Lücke
// oder Vorgeschichte das Gespräch.
for (const lang of ['de', 'en']) {
  const { q1 } = getDentalContent(lang).check.questions;
  expect(Object.keys(q1.options).join(',') === 'ja,fertig,nein', `Frage 1 hat die drei Antworten Ja, schon abgerechnet und Nein (${lang}).`);
  expect(Boolean(getDentalContent(lang).check.nachBehandlung), `Das UKV-Ergebnis hat den Hinweis zur abgerechneten Behandlung (${lang}).`);
}
expect(getDentalContent('de').check.questions.q1.options.fertig?.label === 'Ja, aber schon fertig behandelt und abgerechnet', 'Die dritte Antwort steht in Franks Wortlaut.');
expect(/Was nach Versicherungsbeginn neu nötig wird, ist versichert/.test(getDentalContent('de').check.nachBehandlung), 'Der Hinweis sagt, dass nur Neues versichert ist.');
for (const [answers, expected] of [
  [{ q1: 'fertig', q2: 'keine', q3: 'nein' }, 'bayerischeOhneSofort'],
  [{ q1: 'fertig', q2: 'keine', q3: 'nein', q4: 'leistung' }, 'bayerischeOhneSofort'],
  [{ q1: 'fertig', q2: 'keine', q3: 'nein', q4: 'preis' }, 'bayerischeOhneSofort'],
  [{ q1: 'fertig', q2: 'wenige' }, 'sonderKomplex'],
  [{ q1: 'fertig', q2: 'keine', q3: 'ja' }, 'sonderKomplex'],
  [{ q1: 'fertig', q2: 'viele' }, 'sonderViele'],
  [{ q1: 'fertig', q2: 'ziehen' }, 'sonderKomplex'],
]) {
  expect(dentalCompute(answers) === expected, `Schon abgerechnet führt zu ${expected}, nie zum Sofort-Weg und nie zur UKV (${JSON.stringify(answers)}).`);
}
expect(!/^ukv/.test(dentalCompute({ q1: 'fertig', q2: 'keine', q3: 'nein' })), 'Schon abgerechnet führt nie zur UKV.');
expect(dentalIsDone({ q1: 'fertig', q2: 'keine', q3: 'nein' }, ['q1', 'q2', 'q3'], undefined) === true, 'Schon abgerechnet endet nach Frage 3 ohne Frage 4.');
for (const lang of ['de', 'en']) {
  const r = getDentalContent(lang).check.results.bayerischeOhneSofort;
  expect(r && r.ctaType === 'bayerische' && !/ZAHN Sofort berechnen|calculate & apply/.test(r.ctaLabel || '') && !/Gesundheitsfragen/.test(JSON.stringify(r)), `Ergebnis Bayerische ohne ZAHN Sofort: Bayerische-Knopf, keine Behauptung zu fehlenden Gesundheitsfragen (${lang}).`);
}
expect(/answers\.q1 === 'nein' && answers\.q2 === 'keine' && answers\.q3 === 'nein'/.test(dentalCheck), 'Frage 4 (Tarifwunsch) wird bei schon abgerechneter Behandlung nicht gestellt.');
expect(dentalIsDone({ q1: 'fertig', q2: 'wenige' }, ['q1', 'q2'], 'q3') === true, 'Schon abgerechnet und 1 bis 3 fehlende Zähne endet wie „Nein“ im UKV-Lückenweg.');
expect(/textNachBehandlung/.test(dentalCheck) && /content\.nachBehandlung\b/.test(dentalCheck), 'Der Zahn-Check zeigt bei schon abgerechneter Behandlung Hinweis und passenden Ergebnistext.');
expect(/Es fehlen keine Zähne, es soll kein Zahn gezogen werden und es gibt keine Zahn-Vorgeschichte/.test(dentalContent) && /no missing teeth, no tooth due to be extracted and no dental history/.test(dentalContent), 'Die Wegekarte der Bayerischen nennt in DE und EN das angeratene Zahnziehen als Ausschluss.');
// Kieferorthopädie (UKV-Antrag 4.4) kennt keine 2-Jahres-Grenze: Wo ältere Empfehlungen als
// versichert gelten, steht die Ausnahme Zahnspange dabei, ebenso im Familien-Ergebnis.
expect((dentalContent.match(/Ausnahme Zahnspange: Da zählt auch eine ältere Empfehlung\./g) || []).length >= 3 && (dentalContent.match(/Exception: for braces, an older recommendation still counts\./g) || []).length >= 3, 'Regelkasten und FAQ zu älteren Empfehlungen brauchen in DE und EN die Ausnahme Zahnspange.');
expect(/Bei Zahnspangen zählt auch eine ältere Empfehlung\./.test(dentalContent) && /Braces have no 2-year lookback limit\./.test(dentalContent), 'Die UKV-Wegekarte braucht die gesonderte Zahnspangen-Regel in DE und EN.');
expect(/warning: 'Ist eine Zahnspange für dein Kind notwendig, angeraten, beabsichtigt oder läuft sie bereits/.test(dentalContent) && /warning: 'If braces for your child are necessary, recommended, intended or underway/.test(dentalContent), 'Das Familien-Ergebnis muss die eigene UKV-Kieferorthopädiefrage wiedergeben.');
// Ob UKV-Antrag 4.2 schon abgerechnete Behandlungen der letzten 2 Jahre erfasst, ist offen.
expect(!/(?:fertige Behandlungen mit Rechnung|schon abgerechnete Behandlungen|finished treatment with an invoice|treatments already invoiced)/.test(dentalContent), 'Der Zahn-Check darf nicht behaupten, dass abgerechnete Behandlungen für die Behandlungsfrage nicht zählen.');
for (const question of ['Es wurde schon eine Behandlung angeraten. Ist es zu spät?', 'Mein Zahnarzt hat vor mehr als 2 Jahren etwas empfohlen. Bin ich trotzdem versichert?']) {
  const escaped = question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const answer = dentalContent.match(new RegExp(`q: '${escaped}',\\s*a: '([^']+)'`))?.[1];
  expect(Boolean(answer) && /2 Jahre/.test(answer) && seoRoutesSource.includes(`name: '${question}', acceptedAnswer: { '@type': 'Answer', text: '${answer}' }`), `Das FAQ-Schema auf /zahn muss „${question}“ wortgleich zur sichtbaren FAQ tragen.`);
}
expect(/Eine ältere Empfehlung macht eine aktuell beabsichtigte oder laufende Versorgung nicht automatisch versichert\./.test(zahnDe) && /An older recommendation does not automatically cover treatment currently intended or underway\./.test(zahnEn), 'Auch die übrigen Zahntexte dürfen ältere Empfehlungen nicht als automatische Deckung darstellen.');
const nitaZahn = nitaKnowledge.slice(nitaKnowledge.indexOf('## Zahnzusatzversicherung'), nitaKnowledge.indexOf('## Für wen ist HEALIO geeignet?'));
expect(/Eine ältere Empfehlung macht eine aktuell beabsichtigte oder laufende Behandlung nicht automatisch versichert\./.test(nitaZahn), 'Nita muss ältere Empfehlungen von aktuell beabsichtigten und laufenden Behandlungen unterscheiden.');
expect(/aktuellen Zustand und die Angaben im Antrag/.test(nitaZahn), 'Nita lässt die UKV anhand des aktuellen Zustands und der vollständigen Angaben entscheiden.');
expect(!/sagt Nita nicht, wie die UKV dann entscheidet/.test(nitaKnowledge), 'Nita darf die 2-Jahres-Regel nicht mehr verschweigen.');
expect(/es soll kein Zahn gezogen werden und es gibt keine Zahn-Vorgeschichte: die Bayerische mit ZAHN Sofort\./.test(nitaZahn) && /Ist das Ziehen eines Zahns angeraten, auch eines Weisheitszahns, nimmt die Bayerische ebenfalls nicht an; das klärt Healio persönlich\./.test(nitaZahn), 'Nita darf bei angeratenem Zahnziehen nicht den Sofort-Weg der Bayerischen nahelegen.');
// Interna bleiben intern: Zuschlag und Vergütung gehören nie in öffentliche Zahntexte.
for (const [file, source] of Object.entries({ 'dentalContent.js': dentalContent, 'de/zahn.json': zahnDe, 'en/zahn.json': zahnEn, 'mia-knowledge-base.txt': nitaKnowledge, 'Ratgeber fehlender Zahn': fehlenderZahnRatgeber })) {
  expect(!/verprovision|Provision|Courtage|commission/i.test(source), `${file} darf keine Vergütung oder Courtage nennen.`);
}
expect(!/lkh|landeskrankenhilfe|zahnupgrade/i.test(`${dentalContent}\n${dentalCheck}\n${dentalPage}`), 'Die LKH darf auf der Zahnseite nicht mehr angeboten werden.');
expect(!/ZAHN Prestige/.test(`${dentalContent}\n${dentalPage}`), 'ZAHN Prestige ist kein eigener Zahn-Weg mehr; die Bayerische bleibt nur für den Sofortschutz.');
expect(/getPath\('kassenboost'\)/.test(dentalPage), 'Die Zahn-Bonusbrücke muss in KassenBoost statt in einen direkten Kassenwechsel führen.');
expect(!/bis zu 100 %[^'\n]{0,40}ausgleich|up to 100%[^'\n]{0,40}(?:offset|premium)/i.test(`${dentalContent}\n${dentalPage}`), 'Zahn darf die Beitragsentlastung nur als „ganz oder teilweise“ nennen, nie pauschal bis zu 100 Prozent.');
expect(!/KassenBoostChoiceHint|Testimonials/.test(dentalPage), 'Zahn darf keine alte Hinweis- oder Testimonials-Doppelstrecke rendern.');
// Brücken-Strecke auf Franks Wunsch (29.09.2026) zurück: genau einmal, als Zahn-Variante und erst nach Bonusbrücke und Bonusrechner.
expect(hasSingleVariant(dentalPage, 'AmbulantIKKWechsel', 'zahn'), 'Zahn zeigt die Brücken-Strecke genau einmal als Zahn-Variante.');
expect(dentalPage.indexOf('<CompactBonusFeature') < dentalPage.indexOf('<AmbulantIKKWechsel') && dentalPage.indexOf('id="kassenbonus"') < dentalPage.indexOf('<AmbulantIKKWechsel'), 'Die Zahn-Brücken-Strecke steht erst nach Bonusbrücke und Bonusrechner.');

// Stationär: SP2, SP1 und SPU werden getrennt; SPU trägt die konkrete Modellrechnung, ohne 0-EUR-Versprechen (Frank 03.10.2026).
expect(inpatientPage.indexOf('<ExplainerVideoCard') < inpatientPage.indexOf('<StationaerTariffSelector />'), 'Stationär muss das Erklärvideo vor der Tarifwahl zeigen.');
expect(germanOnlyComponent(inpatientPage, 'ExplainerVideoCard'), 'Das deutsche Stationär-Video darf auf der englischen Route keinen Abschnitt rendern.');
// Frank 01.11.2026: Die Bonusbrücke entfällt; Zwei Wege übernimmt den KassenBoost-Link auch mobil.
expect(!/StationaerBonusBridge/.test(inpatientPage), 'Stationär zeigt keine zusätzliche Bonusbrücke mehr.');
expect(/<StationaerTariffSelector\s*\/>[\s\S]*?<ZweiWegeFinanzierung produkt="stationaer" mobileSwipe \/>/.test(inpatientPage), 'Stationär zeigt die Finanzierungswege nach der Tarifwahl und mit sichtbarem KassenBoost-Link.');
expect(/SP2/.test(inpatientDe) && /SP1/.test(inpatientDe) && /SPU/.test(inpatientDe), 'Stationär muss SP2, SP1 und SPU sichtbar unterscheiden.');
expect(/Nur nach Unfall|Unfallschutz/i.test(inpatientDe), 'SPU muss sichtbar als Unfallschutz gekennzeichnet sein.');
expect(/7,00\s*EUR/.test(inpatientDe) && /84,00\s*EUR/.test(inpatientDe), 'Die konkrete Modellrechnung muss das aktuelle SPU-Beispiel transparent abbilden.');
expect(!/"0 EUR"|Effektiver Restbeitrag|kein effektiver Restbeitrag/.test(inpatientDe), 'Stationär darf keinen effektiven Restbeitrag von 0 EUR versprechen.');
// Rote Linie: bei SP1/SP2 gleicht der Bonus „teilweise“ aus, ganz nur beim SPU.
expect(/"lead": "Bei SP1 und SP2 gleicht dein Bonus den Beitrag meist teilweise aus, beim günstigen SPU oft ganz\./.test(inpatientDe), 'Die Stationär-Bonusbrücke nennt für SP1/SP2 „teilweise“, ganz nur beim SPU.');
expect(!/effektiven Tarifbeitrag bis zu 100 %|Bis zu 100 % Beitragsentlastung/.test(inpatientDe) && !/teilweise oder bis zu 100 %/.test(inpatientPage), 'Stationär darf die Beitragsentlastung nicht pauschal mit bis zu 100 Prozent bewerben.');
expect(/nach dem Bonusjahr/.test(inpatientDe) && /nachgewiesenen Jahresbeitrags/.test(inpatientDe), 'Das SPU-Beispiel braucht Kostendeckel und Zeitversatz in Sichtnähe.');
expect(/33,41\s*EUR/.test(inpatientDe) && /50,72\s*EUR/.test(inpatientDe), 'Stationär muss die aktuellen SDK-Beispielbeiträge für SP2 und SP1 bei Eintrittsalter 30 nennen.');
expect(!/6,84|82,08|32,82|49,78|10,49|44,91|69,74/.test(inpatientDe), 'Stationär darf keine veralteten oder unbelegten Preisbeispiele enthalten.');
expect(/kassenboost/.test(inpatientTwoWays), 'Die Stationär-Finanzierungswege müssen in KassenBoost führen.');
expect(!/AmbulantBonusCalculator|KassenBoostChoiceHint/.test(inpatientPage), 'Stationär darf keinen ambulanten Doppelrechner und keinen alten KassenBoost-Hinweis rendern.');
// Brücken-Strecke auf Franks Wunsch (29.09.2026) zurück: genau einmal, als Stationär-Variante und erst nach Bonusbrücke und Bonusrechner.
expect(hasSingleVariant(inpatientPage, 'AmbulantIKKWechsel', 'stationaer'), 'Stationär zeigt die Brücken-Strecke genau einmal als Stationär-Variante.');
expect(inpatientPage.indexOf('<ZweiWegeFinanzierung') < inpatientPage.indexOf('<AmbulantIKKWechsel') && inpatientPage.indexOf('<CompactBonusFeature') < inpatientPage.indexOf('<AmbulantIKKWechsel'), 'Die Stationär-Brücken-Strecke steht erst nach Finanzierungswegen und Bonusrechner.');

// Tier: Hund, Katze und Pferd mit wahrheitsgemäßer Tarifprüfung statt Pseudorechner.
expect(/animalType:\s*''/.test(veterinaryPage) && /coverage:\s*''/.test(veterinaryPage), 'Die Tierseite muss das gewählte Profil bis zum Formular halten.');
expect(/value:\s*'dog'/.test(veterinarySelector) && /value:\s*'cat'/.test(veterinarySelector) && /value:\s*'horse'/.test(veterinarySelector), 'Die Tierauswahl muss Hund, Katze und Pferd enthalten.');
expect(/selection\.animalType === 'horse'/.test(veterinarySelector), 'Pferd braucht einen eigenen Bedarfspfad.');
expect(/Unverbindliche Tarifprüfung|tariff review/i.test(`${veterinaryForm}\n${veterinaryDe}`), 'Das Tierformular muss eine Tarifprüfung statt eines falschen Beitragsrechners versprechen.');
expect(!/PawPrint/.test(veterinarySelector) && !/PawPrint/.test(veterinaryForm), 'Die Tierstrecke darf keine funktionslose Pfoten- oder Tierpasskarte mehr zeigen.');
expect(/kind="mandate"/.test(veterinaryForm) && /kind="comparison"/.test(veterinaryForm), 'Prüfauftrag und Auftragsgrenze brauchen semantisch passende Healio-3D-Icons.');
expect(/mandate:\s*'\/images\/friendly-icons\/tariff-review-advisor-v1\.webp'/.test(friendlyIcons), 'Die persönliche Prüfbeauftragung muss im gemeinsamen FriendlyIcon-System registriert bleiben.');
expect(/reviewOrderAccepted:\s*false/.test(veterinaryForm) && /name="reviewOrderAccepted"[\s\S]*?required/.test(veterinaryForm), 'Die persönliche Tarifprüfung braucht einen eigenen, nicht vorangekreuzten Pflichtauftrag.');
expect(/Prüf- und Beratungsauftrag: erteilt/.test(veterinaryForm) && /REVIEW_ORDER_VERSION/.test(veterinaryForm) && /Auftrag erteilt am:/.test(veterinaryForm), 'Der Tier-Prüfauftrag muss mit Fassung und Zeitpunkt in der Anfrage dokumentiert werden.');
expect(/getPath\('erstinformation'\)/.test(veterinaryForm) && /getPath\('agb'\)/.test(veterinaryForm), 'Erstinformation und Makler-AGB müssen unmittelbar vor dem Tier-Prüfauftrag erreichbar sein.');
expect(/noch kein Versicherungsantrag/i.test(veterinaryDe) && /keine Abschluss-, Änderungs- oder Kündigungsvollmacht/i.test(veterinaryDe), 'Der Tier-Prüfauftrag muss klar von Versicherungsantrag und Maklervollmacht getrennt bleiben.');

// Gemeinsame technische Leitplanken.
expect(/subLinks:[\s\S]*?getPath\('kassenbonus'\)/.test(header) && /KASSENBOOST_COMPARE_URL/.test(header), 'KassenBoost und Kassenbonus müssen weiterhin in der Hauptnavigation erreichbar sein.');
expect(sanitizeReferrer('HP-praxis_123') === 'HP-praxis_123', 'Gültige Partnercodes müssen erhalten bleiben.');
expect(sanitizeReferrer('🚀') === null, 'Unicode darf die SDK-URL nicht zum Absturz bringen.');
expect(sanitizeReferrer(`HP-${'a'.repeat(65)}`) === null, 'Überlange Partnercodes müssen verworfen werden.');
expect(sanitizeReferrer('HP%0Aevil') === null, 'Nicht freigegebene Zeichen müssen verworfen werden.');
expect(!/@\/hooks\//.test(sdkUrl), 'Die reine SDK-URL-Hilfe darf keinen React-Hook importieren.');
expect(/German form/i.test(read('src/i18n/locales/en/ambulant.json')), 'Die englische Ambulant-Seite muss die deutschsprachige Abschlussstrecke benennen.');

// 15.12.2026: Wo „IKK-Bonus sichern“ wirbt (gemeinsamer Abschnitt auf /ambulant, /zahn, /stationaer), steht die Gegenrechnung Zusatzbeitrag.
expect(/data-ikk-zusatzbeitrag/.test(read('src/components/sections/ambulant/AmbulantIKKWechsel.jsx')) && /Rechne den Zusatzbeitrag mit ein/.test(read('src/i18n/locales/de/ambulant.json')), 'Der IKK-Wechsel-Abschnitt braucht den Satz zur Gegenrechnung des Zusatzbeitrags.');

console.log('Conversion-Disclosure-Contract erfüllt: vier klare Produktfunnels, starke Bonuschance und sichtbare Bedingungen.');
