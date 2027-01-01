import assert from 'node:assert/strict';
import {
  BAV_PAYOUT_MODEL,
  calculateAnnualizedReturn,
  calculateBavScenarios,
  calculateEmployerBavLeverage,
  calculateEmployerPlan,
  calculateIllustrativeMonthlyWithdrawal,
} from '../src/lib/bavEmployerLeverage.js';

const round = (value, digits = 2) => Number(value.toFixed(digits));

const leverage = calculateEmployerBavLeverage({
  monthlyContribution: 708,
  svFreeAmount: 354,
  employeeSocialRate: 0.2115,
});

assert.equal(leverage.svLiableAmount, 354);
assert.equal(round(leverage.employeeNetImpact), 74.87);
assert.equal(round(leverage.leverageFactor), 9.46);

const referencePlan = calculateEmployerPlan({
  employeeCount: 20,
  participationRate: 100,
  averageMonthlyGross: 3750,
  monthlyContribution: 708,
  annualRevenue: 3_000_000,
});

assert.equal(referencePlan.participantCount, 20);
assert.equal(referencePlan.annualBavContributionTotal, 169_920);
assert.equal(round(referencePlan.employerSocialContributionsAnnualTotal), 17_969.04);
assert.equal(round(referencePlan.employerAnnualCostTotal), 187_889.04);
assert.equal(round(referencePlan.employerCostPercentOfPayroll), 20.88);
assert.equal(round(referencePlan.employerCostPercentOfRevenue), 6.26);
assert.equal(round(referencePlan.employeeNetImpactMonthly), 74.87);
assert.equal(referencePlan.assessmentBaseRvAvMonthly, 354);
assert.equal(referencePlan.assessmentBaseKvPvMonthly, 354);

const splitHeadroom = calculateEmployerPlan({
  employeeCount: 1,
  participationRate: 100,
  averageMonthlyGross: 6250,
  monthlyContribution: 708,
  annualRevenue: 600_000,
});

assert.equal(splitHeadroom.assessmentBaseRvAvMonthly, 354);
assert.equal(splitHeadroom.assessmentBaseKvPvMonthly, 125);
assert.equal(round(splitHeadroom.employeeNetImpactMonthly, 5), 50.7115);

const pensionOnlyHeadroom = calculateEmployerPlan({
  employeeCount: 1,
  participationRate: 100,
  averageMonthlyGross: 8800,
  monthlyContribution: 708,
  annualRevenue: 600_000,
});

assert.equal(pensionOnlyHeadroom.assessmentBaseRvAvMonthly, 50);
assert.equal(pensionOnlyHeadroom.assessmentBaseKvPvMonthly, 0);
assert.equal(round(pensionOnlyHeadroom.employeeNetImpactMonthly), 5.3);

const noHeadroom = calculateEmployerPlan({
  employeeCount: 1,
  participationRate: 100,
  averageMonthlyGross: 9000,
  monthlyContribution: 708,
  annualRevenue: 600_000,
});

assert.equal(noHeadroom.employeeNetImpactMonthly, 0);
assert.equal(noHeadroom.employerSocialContributionsAnnualTotal, 0);

const doubledRevenue = calculateEmployerPlan({
  employeeCount: 20,
  participationRate: 100,
  averageMonthlyGross: 3750,
  monthlyContribution: 708,
  annualRevenue: 6_000_000,
});

assert.equal(doubledRevenue.annualBavContributionTotal, referencePlan.annualBavContributionTotal);
assert.equal(doubledRevenue.employerAnnualCostTotal, referencePlan.employerAnnualCostTotal);
assert.equal(
  round(doubledRevenue.employerCostPercentOfRevenue, 6),
  round(referencePlan.employerCostPercentOfRevenue / 2, 6),
);

const expectedScenarioCapital = {
  25: { 4: 274_615.03, 6: 360_264.47, 8: 478_812.59, 10: 643_565.6, 11.1: 760_364.6 },
  30: { 4: 347_814.55, 6: 485_171.56, 8: 689_955.18, 10: 997_253.82, 11.1: 1_228_330.66 },
  35: { 4: 428_632.73, 6: 637_140.14, 8: 972_511.61, 10: 1_516_937.84, 11.1: 1_951_663.38 },
};

for (const years of [25, 30, 35]) {
  const scenarios = calculateBavScenarios({
    monthlyContribution: 708,
    years,
    annualRates: [11.1, 4, 10, 6, 8],
    effectiveCostRate: 2,
  });

  assert.deepEqual(scenarios.map((scenario) => scenario.grossAnnualRate), [4, 6, 8, 10, 11.1]);
  assert.equal(scenarios[0].contributionTotal, 708 * years * 12);

  for (const scenario of scenarios) {
    assert.equal(scenario.effectiveCostRate, 2);
    assert.equal(scenario.modelAnnualRate, scenario.grossAnnualRate - 2);
    assert.equal(
      round(scenario.projectedCapital),
      expectedScenarioCapital[years][scenario.grossAnnualRate],
    );
  }
}

const defaultScenario = calculateBavScenarios({
  monthlyContribution: 708,
  years: 30,
  annualRates: [10],
  effectiveCostRate: 2,
})[0];

assert.equal(defaultScenario.modelAnnualRate, 8);
assert.equal(round(defaultScenario.projectedCapital), 997_253.82);

const defaultPayout = calculateIllustrativeMonthlyWithdrawal({
  capital: defaultScenario.projectedCapital,
});

assert.equal(BAV_PAYOUT_MODEL.annualWithdrawalRate, 4);
assert.equal(BAV_PAYOUT_MODEL.modelDeductionRate, 30);
assert.equal(round(defaultPayout.grossMonthlyWithdrawal), 3_324.18);
assert.equal(round(defaultPayout.afterModelDeductionMonthly), 2_326.93);

const historicalFifteenYearReturn = calculateAnnualizedReturn({
  startValue: 100,
  endValue: 484.83,
  years: 15,
});
assert.equal(round(historicalFifteenYearReturn, 4), 11.0979);
assert.equal(round(historicalFifteenYearReturn), 11.1);

const historicalScenario = calculateBavScenarios({
  monthlyContribution: 708,
  years: 30,
  annualRates: [11.1],
  effectiveCostRate: 2,
})[0];
assert.equal(historicalScenario.modelAnnualRate, 9.1);
assert.equal(round(historicalScenario.projectedCapital), 1_228_330.66);

const technicalTwentyYearReference = calculateBavScenarios({
  monthlyContribution: 708,
  years: 20,
  annualRates: [6],
  effectiveCostRate: 2,
})[0];

assert.equal(technicalTwentyYearReference.modelAnnualRate, 4);
assert.equal(round(technicalTwentyYearReference.projectedCapital), 257_599.94);

assert.throws(
  () => calculateEmployerBavLeverage({ monthlyContribution: -1 }),
  RangeError,
);
assert.throws(
  () => calculateAnnualizedReturn({ startValue: 0, endValue: 484.83, years: 15 }),
  RangeError,
);
assert.throws(
  () => calculateEmployerPlan({
    employeeCount: 20,
    participationRate: 101,
    averageMonthlyGross: 3750,
    monthlyContribution: 708,
    annualRevenue: 3_000_000,
  }),
  RangeError,
);
assert.throws(
  () => calculateEmployerPlan({
    employeeCount: 20,
    participationRate: 100,
    averageMonthlyGross: 3750,
    monthlyContribution: 709,
    annualRevenue: 3_000_000,
  }),
  RangeError,
);
assert.throws(
  () => calculateBavScenarios({
    monthlyContribution: 708,
    years: -1,
    annualRates: [8],
    effectiveCostRate: 2,
  }),
  RangeError,
);
assert.throws(
  () => calculateBavScenarios({
    monthlyContribution: 708,
    years: 30,
    annualRates: [-1],
    effectiveCostRate: 2,
  }),
  RangeError,
);
assert.throws(
  () => calculateIllustrativeMonthlyWithdrawal({ capital: -1 }),
  RangeError,
);
assert.throws(
  () => calculateIllustrativeMonthlyWithdrawal({
    capital: 997_253.82,
    annualWithdrawalRate: 101,
  }),
  RangeError,
);
assert.throws(
  () => calculateIllustrativeMonthlyWithdrawal({
    capital: 997_253.82,
    modelDeductionRate: 101,
  }),
  RangeError,
);

console.log('bAV employer leverage contract passed.');
