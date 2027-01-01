import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined } from "lucide-react";
import { categoryColors } from "../data/subscriptions.js";
import { formatCurrency } from "../utils/format.js";
import { getMonthCharges } from "../utils/recurrence.js";

const categoryNames = Object.keys(categoryColors);

function getAnnualCost(subscription) {
  const amount = Number(subscription.amount) || 0;
  return subscription.billingCycle === "Yearly" ? amount : amount * 12;
}

function getProjectedMonths(subscriptions, now = new Date()) {
  return Array.from({ length: 6 }, (_value, offset) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
    const charges = getMonthCharges(subscriptions, date.getUTCFullYear(), date.getUTCMonth());
    const monthly = charges
      .filter((charge) => charge.subscription.billingCycle === "Monthly")
      .reduce((sum, charge) => sum + charge.amount, 0);
    const yearly = charges
      .filter((charge) => charge.subscription.billingCycle === "Yearly")
      .reduce((sum, charge) => sum + charge.amount, 0);
    return {
      label: new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date),
      year: date.getUTCFullYear(),
      monthly,
      yearly,
      total: monthly + yearly,
    };
  });
}

export default function AnalyticsView({ subscriptions, currency }) {
  const activeSubscriptions = useMemo(
    () => subscriptions.filter((subscription) => subscription.status === "Active"),
    [subscriptions],
  );
  const analytics = useMemo(() => {
    const annualSpend = activeSubscriptions.reduce((sum, subscription) => sum + getAnnualCost(subscription), 0);
    const categories = categoryNames.map((name) => ({
      name,
      color: categoryColors[name],
      amount: activeSubscriptions
        .filter((subscription) => subscription.category === name)
        .reduce((sum, subscription) => sum + getAnnualCost(subscription), 0),
    }));
    const highestCategory = categories.reduce((highest, category) => category.amount > highest.amount ? category : highest, categories[0]);
    const monthlyCommitment = activeSubscriptions
      .filter((subscription) => subscription.billingCycle === "Monthly")
      .reduce((sum, subscription) => sum + Number(subscription.amount) * 12, 0);
    const yearlyCommitment = activeSubscriptions
      .filter((subscription) => subscription.billingCycle === "Yearly")
      .reduce((sum, subscription) => sum + Number(subscription.amount), 0);
    return {
      annualSpend,
      categories,
      highestCategory,
      averageMonthly: activeSubscriptions.length ? annualSpend / activeSubscriptions.length / 12 : 0,
      monthlyCommitment,
      yearlyCommitment,
    };
  }, [activeSubscriptions]);
  const projectedMonths = useMemo(() => getProjectedMonths(subscriptions), [subscriptions]);
  const chartMax = Math.max(...projectedMonths.map((month) => month.total), 1);
  const monthlyShare = analytics.annualSpend ? analytics.monthlyCommitment / analytics.annualSpend * 100 : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-7 sm:px-7 lg:px-9 lg:pt-8">
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-600">Workspace insights</p>
        <h2 className="mt-2 text-[23px] font-semibold tracking-[-0.05em] text-gray-950 sm:text-[26px]">Analytics</h2>
        <p className="mt-1.5 text-[12px] text-gray-500">Understand your recurring commitments and upcoming spend.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="surface-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-500">Projected annual spend</p>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><ChartNoAxesCombined size={16} /></span>
          </div>
          <p className="mt-4 text-[26px] font-semibold tracking-[-0.05em] text-gray-950">{formatCurrency(analytics.annualSpend, currency)}</p>
          <p className="mt-1 text-[10px] text-gray-500">Monthly plans × 12 + yearly plans × 1</p>
        </section>
        <section className="surface-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-500">Highest spending category</p>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600"><ArrowUpRight size={16} /></span>
          </div>
          <p className="mt-4 text-[20px] font-semibold tracking-[-0.04em] text-gray-950">{analytics.highestCategory?.amount ? analytics.highestCategory.name : "No active spend"}</p>
          <p className="mt-1 text-[10px] text-gray-500">
            {formatCurrency(analytics.highestCategory?.amount ?? 0, currency)} · {analytics.annualSpend ? Math.round(analytics.highestCategory.amount / analytics.annualSpend * 100) : 0}% of annual total
          </p>
        </section>
        <section className="surface-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-500">Average monthly cost</p>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><ArrowDownRight size={16} /></span>
          </div>
          <p className="mt-4 text-[26px] font-semibold tracking-[-0.05em] text-gray-950">{formatCurrency(analytics.averageMonthly, currency)}</p>
          <p className="mt-1 text-[10px] text-gray-500">Per active subscription</p>
        </section>
      </div>

      <section className="surface-card mt-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[13px] font-semibold text-gray-900">6-month projected spend</h3>
            <p className="mt-1 text-[10px] text-gray-500">Scheduled charges from active and trial subscriptions.</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-gray-500">
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-indigo-500" /> Monthly</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-amber-400" /> Yearly renewal</span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-6 items-end gap-2 sm:gap-4">
          {projectedMonths.map((month) => {
            const monthlyHeight = month.monthly / chartMax * 180;
            const yearlyHeight = month.yearly / chartMax * 180;
            return (
              <div className="flex min-w-0 flex-col items-center" key={`${month.year}-${month.label}`}>
                <span className="mb-2 w-full break-all text-center text-[8px] font-medium leading-3 text-gray-500 sm:text-[9px]">{formatCurrency(month.total, currency)}</span>
                <div className="flex h-[180px] w-full items-end justify-center border-b border-gray-200 bg-[linear-gradient(to_top,#f3f4f6_1px,transparent_1px)] bg-[length:100%_25%]">
                  <div
                    className="flex w-8 max-w-full flex-col-reverse overflow-hidden rounded-t-md sm:w-12"
                    style={{ height: `${Math.max(monthlyHeight + yearlyHeight, month.total ? 4 : 0)}px` }}
                    role="img"
                    aria-label={`${month.label} ${month.year}: ${formatCurrency(month.total, currency)}, including ${formatCurrency(month.monthly, currency)} monthly and ${formatCurrency(month.yearly, currency)} yearly`}
                    title={`${month.label} ${month.year}: ${formatCurrency(month.total, currency)}`}
                  >
                    {month.monthly > 0 && <span className="block bg-indigo-500" style={{ height: `${monthlyHeight}px` }} />}
                    {month.yearly > 0 && <span className="block bg-amber-400" style={{ height: `${yearlyHeight}px` }} />}
                  </div>
                </div>
                <span className="mt-2 text-[10px] font-medium text-gray-600">{month.label}</span>
                <span className="text-[9px] text-gray-400">{month.year}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="surface-card p-5 sm:p-6">
          <div>
            <h3 className="text-[13px] font-semibold text-gray-900">Annual spend by category</h3>
            <p className="mt-1 text-[10px] text-gray-500">Based on active subscriptions and their billing cycles.</p>
          </div>
          <div className="mt-5 space-y-4">
            {analytics.categories.map((category) => (
              <div key={category.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[10px]">
                  <span className="flex items-center gap-2 font-medium text-gray-700"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: category.color }} />{category.name}</span>
                  <span className="max-w-[60%] break-all text-right text-gray-500">{formatCurrency(category.amount, currency)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full transition-all" style={{ width: `${analytics.annualSpend ? category.amount / analytics.annualSpend * 100 : 0}%`, backgroundColor: category.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div>
            <h3 className="text-[13px] font-semibold text-gray-900">Billing commitment</h3>
            <p className="mt-1 text-[10px] text-gray-500">Annualized share by billing cycle.</p>
          </div>
          <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`Monthly ${Math.round(monthlyShare)} percent, yearly ${Math.round(100 - monthlyShare)} percent`}>
            <span className="h-full bg-indigo-500 transition-all" style={{ width: `${monthlyShare}%` }} />
            <span className="h-full bg-cyan-500 transition-all" style={{ width: `${100 - monthlyShare}%` }} />
          </div>
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[11px] text-gray-600"><i className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />Monthly plans</span>
              <span className="text-right text-[11px] font-semibold text-gray-900">{formatCurrency(analytics.monthlyCommitment, currency)} <span className="font-normal text-gray-400">({Math.round(monthlyShare)}%)</span></span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[11px] text-gray-600"><i className="h-2.5 w-2.5 rounded-sm bg-cyan-500" />Yearly plans</span>
              <span className="text-right text-[11px] font-semibold text-gray-900">{formatCurrency(analytics.yearlyCommitment, currency)} <span className="font-normal text-gray-400">({Math.round(100 - monthlyShare)}%)</span></span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
