import { calculateIkkBonus } from './ikkBonusCalculator.js';
import { IKK_ZUSCHUSS_DECKEL } from './ikkBonusStand.js';

// IKK classic ab Bonusjahr 2027 (81st statute amendment, see ikkBonusStand.js):
// complete maternity care counts once with 100 EUR (300 EUR subsidy), dental
// 10 EUR, subsidy capped at 500 EUR per year. Frank 15.12.2026: the example
// uses these values from now on. This is a limited illustration, not a fund
// comparison or an award decision.
export const PREGNANCY_BONUS_ITEMS = [
  { id: 'checkups', cash: 100, subsidy: 300 },
  { id: 'course', cash: 25, subsidy: 75, category: 'regular' },
  { id: 'studio', cash: 25, subsidy: 75, category: 'regular' },
  { id: 'bmi', cash: 25, subsidy: 75, category: 'status' },
  { id: 'bloodPressure', cash: 25, subsidy: 75, category: 'status' },
  { id: 'dentalFirst', cash: 10, subsidy: 30 },
  { id: 'dentalSecond', cash: 10, subsidy: 30 },
];

export const PREGNANCY_SUBSIDY_CAP = IKK_ZUSCHUSS_DECKEL;

export function calculatePregnancyBonus(selection = {}, eligiblePaidPremium) {
  const selectedActivities = {};
  for (const item of PREGNANCY_BONUS_ITEMS) {
    const raw = selection[item.id];
    selectedActivities[item.id] = item.countable
      ? (Number.isSafeInteger(Number(raw)) && Number(raw) >= 0
        && Number.isSafeInteger(Number(raw) * item.subsidy * 100 + 33000) ? Number(raw) : 0)
      : raw === true;
  }
  const hasRegularActivity = selectedActivities.course || selectedActivities.studio;
  const blockedStatus = !hasRegularActivity && (selectedActivities.bmi || selectedActivities.bloodPressure);
  const totals = calculateIkkBonus({
    activityDefs: PREGNANCY_BONUS_ITEMS,
    selectedActivities: selection.sameYear === true ? selectedActivities : {},
    hasRegularActivity,
    subsidyCap: PREGNANCY_SUBSIDY_CAP,
  });
  const text = String(eligiblePaidPremium ?? '').trim();
  const validPremium = /^\d+(?:[.,]\d{1,2})?$/.test(text);
  const parsed = Number(text.replace(',', '.'));
  const cents = validPremium && Number.isSafeInteger(Math.round(parsed * 100))
    ? Math.round(parsed * 100) : null;
  const potential = totals.totalSubsidyPotential;
  const appliedCents = cents === null ? null : Math.min(potential * 100, cents);
  return {
    cash: totals.totalCashBonus,
    potential,
    applied: appliedCents === null ? null : appliedCents / 100,
    remaining: appliedCents === null ? null : (cents - appliedCents) / 100,
    blockedStatus: Boolean(blockedStatus),
  };
}

const CLICK_ID_PARAMS = ['gclid', 'gbraid', 'wbraid'];
const CLICK_ID_PATTERN = /^[A-Za-z0-9_-]{10,200}$/;

// Never forward arbitrary query parameters, calculated amounts or answers.
// The only exception is a valid ad click ID (Frank 05.10.2026): it lets
// /ambulant attribute an opened application to the ad without this page
// ever loading Google Ads. Campaign codes (utm_*) stay behind, because the
// campaign name can name the pregnancy topic.
export function getPregnancyOnwardPath(search = '') {
  const params = new URLSearchParams(search);
  const source = params.get('src') === 'reel-f05' ? 'reel-f05' : 'bonus-check';
  const onward = new URLSearchParams({ src: source });
  CLICK_ID_PARAMS.forEach((key) => {
    const value = params.get(key) || '';
    if (CLICK_ID_PATTERN.test(value)) onward.set(key, value);
  });
  return `/ambulant?${onward.toString()}#tarifwahl`;
}
