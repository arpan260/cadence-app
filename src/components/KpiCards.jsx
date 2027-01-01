import { ArrowDownRight, CreditCard, ReceiptText, Wallet } from "lucide-react";
import { formatCurrency } from "../utils/format.js";

const cardDetails = [
  { title: "Total Monthly Spend", icon: Wallet, tone: "indigo" },
  { title: "Upcoming Renewals (7 Days)", icon: ReceiptText, tone: "cyan" },
  { title: "Active Subscriptions", icon: CreditCard, tone: "violet" },
];

export default function KpiCards({ monthlySpend, upcomingCount, upcomingAmount, activeCount, trialCount, currency }) {
  const values = [
    { value: formatCurrency(monthlySpend, currency), detail: null },
    { value: `${upcomingCount} bills`, detail: `${formatCurrency(upcomingAmount, currency)} total due` },
    { value: `${activeCount} active`, detail: `${trialCount} trials ending soon` },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Workspace summary">
      {cardDetails.map(({ title, icon: Icon, tone }, index) => (
        <article className="surface-card p-5" key={title}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-[12px] font-medium text-gray-500">{title}</p>
            <span className={`grid h-8 w-8 place-items-center rounded-lg ${tone === "indigo" ? "bg-indigo-50 text-indigo-600" : tone === "cyan" ? "bg-cyan-50 text-cyan-600" : "bg-violet-50 text-violet-600"}`}>
              <Icon size={16} strokeWidth={1.9} />
            </span>
          </div>
          <p className="mt-3 text-[25px] font-semibold tracking-[-0.055em] text-gray-900">{values[index].value}</p>
          {index === 0 ? (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
              <ArrowDownRight size={12} /> 4.2% vs last month
            </span>
          ) : (
            <p className={`mt-2 text-[11px] ${index === 2 ? "text-gray-500" : "text-gray-500"}`}>
              {index === 2 && <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-amber-400 align-middle" />}
              {values[index].detail}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
