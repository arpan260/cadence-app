import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/format.js";
import { getMonthCharges } from "../utils/recurrence.js";

const categoryStyles = {
  Software: "border-indigo-100 bg-indigo-50 text-indigo-700",
  Cloud: "border-cyan-100 bg-cyan-50 text-cyan-700",
  Entertainment: "border-amber-100 bg-amber-50 text-amber-700",
  Utilities: "border-emerald-100 bg-emerald-50 text-emerald-700",
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDateKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function getCalendarDays(year, month) {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const start = new Date(Date.UTC(year, month, 1 - firstDay.getUTCDay()));
  return Array.from({ length: 42 }, (_value, offset) => new Date(Date.UTC(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate() + offset,
  )));
}

export default function CalendarView({ subscriptions, currency, onSelectSubscription }) {
  const [month, setMonth] = useState(() => new Date(Date.UTC(2026, 11, 1)));
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const days = useMemo(() => getCalendarDays(year, monthIndex), [year, monthIndex]);
  const charges = useMemo(() => getMonthCharges(subscriptions, year, monthIndex), [subscriptions, year, monthIndex]);
  const chargesByDate = useMemo(() => charges.reduce((grouped, charge) => {
    const list = grouped.get(charge.date) ?? [];
    grouped.set(charge.date, [...list, charge]);
    return grouped;
  }, new Map()), [charges]);
  const totalDue = charges.reduce((sum, charge) => sum + charge.amount, 0);
  const todayKey = getDateKey(new Date());
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(month);

  const shiftMonth = (amount) => setMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + amount, 1)));
  const goToToday = () => {
    const today = new Date();
    setMonth(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)));
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-7 sm:px-7 lg:px-9 lg:pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-600">Renewal planner</p>
          <h2 className="mt-2 text-[23px] font-semibold tracking-[-0.05em] text-gray-950 sm:text-[26px]">Calendar</h2>
          <p className="mt-1.5 text-[12px] text-gray-500">See upcoming subscription charges and open a service for details.</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
          <button onClick={() => shiftMonth(-1)} className="icon-button !h-8 !w-8" aria-label="Previous month"><ChevronLeft size={16} /></button>
          <span className="min-w-[124px] text-center text-[11px] font-semibold text-gray-800">{monthLabel}</span>
          <button onClick={() => shiftMonth(1)} className="icon-button !h-8 !w-8" aria-label="Next month"><ChevronRight size={16} /></button>
          <button onClick={goToToday} className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100">
            <CalendarDays size={13} /> Today
          </button>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.8fr)]">
        <section className="surface-card min-w-0">
          <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/70">
            {weekDays.map((day) => <div key={day} className="py-2.5 text-center text-[9px] font-semibold uppercase tracking-wide text-gray-400 sm:py-3 sm:text-[10px]">{day}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {days.map((date) => {
              const dateKey = getDateKey(date);
              const inCurrentMonth = date.getUTCMonth() === monthIndex;
              const dayCharges = chargesByDate.get(dateKey) ?? [];
              const isToday = dateKey === todayKey;
              return (
                <div
                  key={dateKey}
                  className={`min-h-[82px] min-w-0 border-b border-r border-gray-100 p-1 last:border-r-0 sm:min-h-[112px] sm:p-2 ${inCurrentMonth ? "bg-white" : "bg-gray-50/70"}`}
                >
                  <div className="mb-1.5 flex justify-center sm:mb-2 sm:justify-start">
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] ${isToday ? "bg-indigo-600 font-semibold text-white" : inCurrentMonth ? "text-gray-700" : "text-gray-300"}`}>{date.getUTCDate()}</span>
                  </div>
                  <div className="space-y-1">
                    {dayCharges.map((charge) => (
                      <button
                        key={`${dateKey}-${charge.subscription.id}`}
                        onClick={() => onSelectSubscription(charge.subscription.id)}
                        title={`${charge.subscription.name} · ${formatCurrency(charge.amount, currency)}`}
                        aria-label={`Open ${charge.subscription.name}, ${formatCurrency(charge.amount, currency)}, due ${formatDate(charge.date)}`}
                        className={`flex w-full min-w-0 flex-col items-start overflow-hidden rounded border px-1 py-1 text-left text-[8px] leading-tight transition hover:brightness-[0.97] sm:flex-row sm:items-center sm:justify-between sm:gap-1 sm:px-1.5 sm:text-[9px] ${categoryStyles[charge.subscription.category] ?? "border-gray-200 bg-gray-50 text-gray-700"}`}
                      >
                        <span className="w-full break-words font-medium">{charge.subscription.name}</span>
                        <span className="max-w-full break-words font-semibold">{formatCurrency(charge.amount, currency)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gray-100 px-4 py-3">
            {Object.entries(categoryStyles).map(([category, style]) => (
              <span className="inline-flex items-center gap-1.5 text-[9px] text-gray-500" key={category}>
                <i className={`h-2 w-2 rounded-sm ${style.split(" ")[1]}`} />{category}
              </span>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="surface-card bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-gray-500">Total due this month</p>
                <p className="mt-2 text-[27px] font-semibold tracking-[-0.05em] text-gray-950">{formatCurrency(totalDue, currency)}</p>
                <p className="mt-1 text-[10px] text-gray-500">{charges.length} scheduled charge{charges.length === 1 ? "" : "s"} in {monthLabel}</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><CircleDollarSign size={17} /></span>
            </div>
          </section>

          <section className="surface-card p-5">
            <div className="mb-4">
              <h3 className="text-[13px] font-semibold text-gray-900">Scheduled renewals</h3>
              <p className="mt-1 text-[10px] text-gray-500">Chronological charges for {monthLabel}.</p>
            </div>
            {charges.length ? (
              <div className="divide-y divide-gray-100">
                {charges.map((charge) => (
                  <button
                    className="flex w-full items-center gap-3 py-3 text-left first:pt-0 last:pb-0"
                    key={`${charge.date}-${charge.subscription.id}`}
                    onClick={() => onSelectSubscription(charge.subscription.id)}
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[9px] font-semibold ${categoryStyles[charge.subscription.category] ?? "bg-gray-50 text-gray-600"}`}>
                      {new Date(`${charge.date}T00:00:00Z`).getUTCDate()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-[11px] font-semibold text-gray-800">{charge.subscription.name}</span>
                      <span className="mt-0.5 block text-[9px] text-gray-500">{formatDate(charge.date)} · {charge.subscription.billingCycle}</span>
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-gray-900">{formatCurrency(charge.amount, currency)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-gray-200 px-4 py-8 text-center">
                <p className="text-[11px] font-medium text-gray-600">No renewals scheduled</p>
                <p className="mt-1 text-[10px] text-gray-400">Choose another month to see recurring charges.</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
