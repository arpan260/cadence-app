const monthly = (id, name, category, amount, nextCharge, extra = {}) => ({
  id,
  name,
  category,
  amount,
  billingCycle: "Monthly",
  nextCharge,
  status: "Active",
  reminderEnabled: false,
  isUpcoming: false,
  ...extra,
});

export const initialSubscriptions = [
  monthly("figma", "Figma Pro", "Software", 15, "2026-12-30", { isUpcoming: true }),
  monthly("aws", "AWS Cloud", "Cloud", 18, "2027-01-02", { isUpcoming: true }),
  monthly("notion", "Notion Plus", "Software", 35, "2027-01-20"),
  monthly("adobe", "Adobe Creative Cloud", "Software", 24, "2027-01-22"),
  monthly("linear", "Linear", "Software", 19, "2027-01-25"),
  monthly("github", "GitHub Team", "Software", 14, "2027-01-26"),
  monthly("slack", "Slack Pro", "Software", 21, "2027-01-28"),
  monthly("vercel", "Vercel Pro", "Cloud", 18, "2027-02-02"),
  monthly("digitalocean", "DigitalOcean", "Cloud", 18, "2027-02-04"),
  monthly("cloudflare", "Cloudflare", "Cloud", 18, "2027-02-06"),
  monthly("youtube", "YouTube Premium", "Entertainment", 20, "2027-02-08"),
  monthly("hulu", "Hulu", "Entertainment", 18, "2027-02-10"),
  monthly("disney", "Disney+", "Entertainment", 16, "2027-02-12"),
  monthly("internet", "Studio Internet", "Utilities", 30.5, "2027-02-15"),
  {
    id: "netflix",
    name: "Netflix",
    category: "Entertainment",
    amount: 15.99,
    billingCycle: "Monthly",
    nextCharge: "2027-01-04",
    status: "Trial Ending",
    reminderEnabled: false,
    isUpcoming: true,
  },
  {
    id: "miro-trial",
    name: "Miro Trial",
    category: "Software",
    amount: 12.99,
    billingCycle: "Monthly",
    nextCharge: "2027-01-08",
    status: "Trial Ending",
    reminderEnabled: false,
    isUpcoming: false,
  },
  {
    id: "spotify",
    name: "Spotify Duo",
    category: "Entertainment",
    amount: 179.88,
    billingCycle: "Yearly",
    nextCharge: "2027-01-12",
    status: "Paused",
    reminderEnabled: false,
    isUpcoming: true,
  },
];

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
