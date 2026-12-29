function formatISODate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getChargeForMonth(subscription, year, month) {
  if (subscription.status === "Paused" || !subscription.nextCharge) return null;

  const [baseYear, baseMonth, baseDay] = subscription.nextCharge.split("-").map(Number);
  if (![baseYear, baseMonth, baseDay].every(Number.isFinite) || baseMonth < 1 || baseMonth > 12) return null;

  if (subscription.billingCycle === "Yearly") {
    if (year !== baseYear || month !== baseMonth - 1) return null;
    return {
      date: subscription.nextCharge,
      amount: Number(subscription.amount),
      subscription,
    };
  }

  if (subscription.billingCycle !== "Monthly" || year * 12 + month < baseYear * 12 + baseMonth - 1) return null;

  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(baseDay, lastDay);
  const date = formatISODate(year, month, day);
  if (date < subscription.nextCharge) return null;

  return {
    date,
    amount: Number(subscription.amount),
    subscription,
  };
}

export function getMonthCharges(subscriptions, year, month) {
  return subscriptions
    .map((subscription) => getChargeForMonth(subscription, year, month))
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date) || a.subscription.name.localeCompare(b.subscription.name));
}
