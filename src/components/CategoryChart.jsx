import { formatCurrency } from "../utils/format.js";

export default function CategoryChart({ totals, monthlySpend, currency }) {
  const circumference = 2 * Math.PI * 43;
  let runningOffset = 0;
  const segments = totals.map((category) => {
    const length = monthlySpend > 0 ? (category.amount / monthlySpend) * circumference : 0;
    const segment = { ...category, length, offset: runningOffset };
    runningOffset += length;
    return segment;
  });

  return (
    <section className="surface-card p-5">
      <div>
        <h2 className="text-[14px] font-semibold text-gray-900">Spending by Category</h2>
        <p className="mt-1 text-[11px] text-gray-500">Breakdown of your monthly recurring expenses.</p>
      </div>
      <div className="mx-auto mt-5 grid h-[164px] w-[164px] place-items-center">
        <svg className="col-start-1 row-start-1 h-full w-full -rotate-90" viewBox="0 0 100 100" role="img" aria-label="Monthly spending by category donut chart">
          <circle cx="50" cy="50" r="43" fill="none" stroke="#F1F5F9" strokeWidth="9" />
          {segments.map((segment) => (
            <circle
              key={segment.name}
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke={segment.color}
              strokeWidth="9"
              strokeDasharray={`${Math.max(0, segment.length - 1.5)} ${circumference}`}
              strokeDashoffset={-segment.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="col-start-1 row-start-1 text-center">
          <p className="text-[21px] font-semibold tracking-[-0.05em] text-gray-900">{formatCurrency(monthlySpend, currency)}</p>
          <p className="mt-0.5 text-[10px] text-gray-400">per month</p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {totals.map(({ name, color, amount }) => (
          <div key={name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[11px] text-gray-600"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{name}</span>
            <span className="max-w-[60%] break-all text-right text-[11px] font-semibold text-gray-800">{formatCurrency(amount, currency)}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 border-t border-gray-100 pt-3 text-[10px] text-gray-400">Active subscriptions only</p>
    </section>
  );
}
