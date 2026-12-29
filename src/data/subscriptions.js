export const categoryColors = {
  Software: "#4F46E5",
  Cloud: "#06B6D4",
  Entertainment: "#F59E0B",
  Utilities: "#10B981",
};

export function monthlyAmount(subscription) {
  const amount = Number(subscription.amount) || 0;
  return subscription.billingCycle === "Yearly" ? amount / 12 : amount;
}

export function categoryTotals(subscriptions) {
  return Object.entries(categoryColors).map(([name, color]) => ({
    name,
    color,
    amount: subscriptions
      .filter((subscription) => subscription.status === "Active" && subscription.category === name)
      .reduce((sum, subscription) => sum + monthlyAmount(subscription), 0),
  }));
}

export function getMonthlySpend(subscriptions) {
  return subscriptions
    .filter((subscription) => subscription.status === "Active")
    .reduce((sum, subscription) => sum + monthlyAmount(subscription), 0);
}

export function getActiveCount(subscriptions) {
  return subscriptions.filter((subscription) => subscription.status === "Active").length;
}

export function getTrialCount(subscriptions) {
  return subscriptions.filter((subscription) => subscription.status === "Trial Ending").length;
}

export function getUpcomingRenewalSummary(subscriptions, today = new Date().toISOString().slice(0, 10)) {
  const endDate = new Date(`${today}T00:00:00Z`);
  endDate.setUTCDate(endDate.getUTCDate() + 7);
  const end = endDate.toISOString().slice(0, 10);
  const upcoming = subscriptions.filter((subscription) =>
    subscription.status !== "Paused" &&
    subscription.nextCharge >= today &&
    subscription.nextCharge <= end
  );
  return {
    count: upcoming.length,
    amount: upcoming.reduce((sum, subscription) => sum + Number(subscription.amount), 0),
  };
}

export function isUpcomingDate(dateString, withinDays = 14, today = new Date().toISOString().slice(0, 10)) {
  const endDate = new Date(`${today}T00:00:00Z`);
  endDate.setUTCDate(endDate.getUTCDate() + withinDays);
  return dateString >= today && dateString <= endDate.toISOString().slice(0, 10);
}
