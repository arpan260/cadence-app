import { CalendarDays, ChevronDown } from "lucide-react";
import KpiCards from "./KpiCards.jsx";
import RenewalsTable from "./RenewalsTable.jsx";
import CategoryChart from "./CategoryChart.jsx";

export default function Overview({ subscriptions, monthlySpend, upcomingCount, upcomingAmount, activeCount, trialCount, categoryBreakdown, search, userName, sampleLoading, onLoadSampleData, onViewCalendar, onSelectSubscription }) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-7 sm:px-7 lg:px-9 lg:pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-600">Tuesday, December 29, 2026</p>
          <h2 className="mt-2 text-[23px] font-semibold tracking-[-0.05em] text-gray-950 sm:text-[26px]">Good morning, {userName}</h2>
          <p className="mt-1.5 text-[12px] text-gray-500">Here’s what’s coming up across your workspace.</p>
        </div>
        <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[11px] font-medium text-gray-600 shadow-sm transition hover:border-gray-300 hover:bg-gray-50">
          <CalendarDays size={14} className="text-gray-400" />
          December 2026
          <ChevronDown size={13} className="ml-1 text-gray-400" />
        </button>
      </div>

      {subscriptions.length === 0 && (
        <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-xs font-semibold text-gray-900">Your workspace is ready</h2>
            <p className="mt-1 text-[11px] text-gray-600">Add a subscription or load realistic sample data to explore Cadence.</p>
          </div>
          <button
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-[11px] font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
            onClick={onLoadSampleData}
            disabled={sampleLoading}
          >
            {sampleLoading ? "Loading samples…" : "Load Sample Data"}
          </button>
        </section>
      )}

      <KpiCards monthlySpend={monthlySpend} upcomingCount={upcomingCount} upcomingAmount={upcomingAmount} activeCount={activeCount} trialCount={trialCount} />

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
        <RenewalsTable subscriptions={subscriptions} search={search} onViewCalendar={onViewCalendar} onSelectSubscription={onSelectSubscription} />
        <CategoryChart totals={categoryBreakdown} monthlySpend={monthlySpend} />
      </div>
    </div>
  );
}
