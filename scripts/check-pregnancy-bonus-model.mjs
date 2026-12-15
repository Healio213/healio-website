import assert from 'node:assert/strict';
import { test } from 'node:test';

const model = await import('../src/lib/pregnancyBonus.js').catch(() => ({}));
// Werte ab Bonusjahr 2027 (81. Satzungsnachtrag, Stand 15.12.2026 nach Franks Vorgabe 10.12.2026):
// vollständige Mutterschaftsvorsorge pauschal 100 EUR (300 EUR Zuschuss), Zahnvorsorge
// je 10 EUR (30 EUR), Zuschuss höchstens 500 EUR im Jahr.
const full = { checkups: true, course: true, studio: true, bmi: true, bloodPressure: true, dentalFirst: true, dentalSecond: true, sameYear: true };

test('the personal check starts with no assumed activities or premium', () => {
  assert.equal(typeof model.calculatePregnancyBonus, 'function', 'Missing personal bonus model');
  assert.deepEqual(model.calculatePregnancyBonus(), { cash: 0, potential: 0, applied: null, remaining: null, blockedStatus: false });
});
test('complete maternity care and six eligible items give 220 cash, subsidy capped at 500', () => {
  const result = model.calculatePregnancyBonus(full, '800');
  assert.deepEqual(result, { cash: 220, potential: 500, applied: 500, remaining: 300, blockedStatus: false });
  assert.equal(model.PREGNANCY_SUBSIDY_CAP, 500);
});
test('a partial year premium caps subsidy without paying unused potential as cash', () => {
  const result = model.calculatePregnancyBonus(full, '132,39');
  assert.equal(result.applied, 132.39);
  assert.equal(result.remaining, 0);
  assert.equal(result.cash, 220);
  assert.equal(model.calculatePregnancyBonus(full, '0').applied, 0);
});
test('partial activity selection and missing regular activity alter the result', () => {
  assert.equal(model.calculatePregnancyBonus({ checkups: true, sameYear: true }).potential, 300);
  assert.equal(model.calculatePregnancyBonus({ checkups: true, course: true, bloodPressure: true, dentalFirst: true, sameYear: true }).potential, 480);
  assert.deepEqual(model.calculatePregnancyBonus({ checkups: true, bmi: true, bloodPressure: true, sameYear: true }), { cash: 100, potential: 300, applied: null, remaining: null, blockedStatus: true });
});
test('unconfirmed bonus year and malformed selections cannot create an entitlement', () => {
  assert.equal(model.calculatePregnancyBonus({ ...full, sameYear: false }).potential, 0);
  for (const checkups of [-1, 1.5, Infinity, 10, 'true', 'broken']) {
    assert.equal(model.calculatePregnancyBonus({ checkups, sameYear: true }).potential, 0);
  }
  for (const premium of ['', null, undefined, '-1', 'abc', '1e9', '10.999']) {
    assert.equal(model.calculatePregnancyBonus(full, premium).applied, null);
  }
});
test('only the neutral known source survives the onward link, never input data', () => {
  assert.equal(model.getPregnancyOnwardPath('?src=reel-f05&checkups=10&email=private'), '/ambulant?src=reel-f05#tarifwahl');
  assert.equal(model.getPregnancyOnwardPath('?src=schwanger&bonus=630'), '/ambulant?src=bonus-check#tarifwahl');
  // Nur eine gültige Klick-Kennung der Anzeige darf mit (Frank 05.10.2026),
  // nie Kampagnencodes, Herkunftscodes oder Antworten.
  assert.equal(
    model.getPregnancyOnwardPath('?gclid=TestKlick_1234567890&utm_campaign=GOOG_Search_Schwanger_2026-09&ref=gads-s1&checkups=8'),
    '/ambulant?src=bonus-check&gclid=TestKlick_1234567890#tarifwahl',
  );
  assert.equal(
    model.getPregnancyOnwardPath('?src=reel-f05&gbraid=TestBraid_1234567890&wbraid=TestWbraid_123456789'),
    '/ambulant?src=reel-f05&gbraid=TestBraid_1234567890&wbraid=TestWbraid_123456789#tarifwahl',
  );
  assert.equal(model.getPregnancyOnwardPath('?gclid=x%22%3E%3Cscript'), '/ambulant?src=bonus-check#tarifwahl');
});
