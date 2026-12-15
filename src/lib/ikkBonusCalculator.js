export const capActivityCount = (value, max) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || !Number.isFinite(max)) return 0;
  return Math.max(0, Math.min(max, Math.floor(numericValue)));
};

// subsidyCap: Höchstbetrag des Zuschusses je Jahr (IKK classic ab 2027: 500 EUR),
// null ohne Deckel. uncappedSubsidyPotential zeigt, was ohne Deckel herauskäme.
export const calculateIkkBonus = ({
  activityDefs,
  selectedActivities,
  hasRegularActivity,
  subsidyCap = null,
}) => {
  const totals = activityDefs.reduce((sums, activity) => {
    if (activity.category === 'status' && !hasRegularActivity) return sums;

    const units = activity.countable
      ? capActivityCount(selectedActivities[activity.id], activity.max)
      : (selectedActivities[activity.id] ? 1 : 0);

    sums.totalCashBonus += units * activity.cash;
    sums.totalSubsidyPotential += units * activity.subsidy;
    return sums;
  }, { totalCashBonus: 0, totalSubsidyPotential: 0 });

  if (!Number.isFinite(subsidyCap)) return totals;
  return {
    ...totals,
    totalSubsidyPotential: Math.min(totals.totalSubsidyPotential, subsidyCap),
    uncappedSubsidyPotential: totals.totalSubsidyPotential,
  };
};
