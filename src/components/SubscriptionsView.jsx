import { useState } from "react";
import { Cloud, Film, Figma, MoreHorizontal, Music2, Palette, Plus, Zap } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/format.js";

const categoryStyles = {
  Software: "bg-indigo-50 text-indigo-700",
  Cloud: "bg-cyan-50 text-cyan-700",
  Entertainment: "bg-amber-50 text-amber-700",
  Utilities: "bg-emerald-50 text-emerald-700",
};

const serviceIcons = {
  "Figma Pro": { Icon: Figma, color: "bg-violet-50 text-violet-600" },
  "AWS Cloud": { Icon: Cloud, color: "bg-orange-50 text-orange-600" },
  Netflix: { Icon: Film, color: "bg-rose-50 text-rose-600" },
  "Spotify Duo": { Icon: Music2, color: "bg-emerald-50 text-emerald-600" },
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  "Trial Ending": "bg-amber-50 text-amber-700",
  Paused: "bg-gray-100 text-gray-600",
};

const FILTERS = ["All", "Active", "Trial Ending", "Paused"];

export default function SubscriptionsView({ subscriptions = [], search = "", onSelectSubscription, onAdd }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const query = search.trim().toLowerCase();

  const filteredSubscriptions = subscriptions
    .filter((sub) => statusFilter === "All" || sub.status === statusFilter)
    .filter((sub) => !query || `${sub.name} ${sub.category} ${sub.status}`.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name));

  const monthlyTotal = filteredSubscriptions
    .filter((s) => s.status !== "Paused")
    .reduce((sum, s) => sum + (s.billingCycle === "Yearly" ? Number(s.amount || 0) / 12 : Number(s.amount || 0)), 0);

  return (
    <div className="space-y-5 px-4 pt-6 pb-8 sm:px-7 lg:px-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">ALL WORKSPACE SERVICES</p>
          <h2 className="mt-0.5 text-lg font-semibold text-gray-900">Subscriptions ({subscriptions.length})</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white p-1 shadow-2xs">
          {FILTERS.map((tab) => {
            const count = tab === "All" ? subscriptions.length : subscriptions.filter((s) => s.status === tab).length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active ? "bg-indigo-600 text-white shadow-xs" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {tab} <span className={`ml-1 text-[10px] ${active ? "text-indigo-100" : "text-gray-400"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="surface-card min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div>
            <h3 className="text-[14px] font-semibold text-gray-900">Directory</h3>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Click any service row to inspect details, toggle renewal reminders, edit, or delete.
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Filtered Monthly Run-Rate</p>
            <p className="text-sm font-semibold text-gray-900">{formatCurrency(monthlyTotal)} / mo</p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                {["Service", "Category", "Billing cycle", "Next charge", "Amount", "Status"].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.07em] text-gray-400 first:pl-5"
                  >
                    {heading}
                  </th>
                ))}
                <th className="w-8 px-3 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredSubscriptions.map((subscription) => {
                const service = serviceIcons[subscription.name] ?? {
                  Icon: subscription.category === "Cloud" ? Cloud : subscription.category === "Utilities" ? Zap : Palette,
                  color: "bg-indigo-50 text-indigo-600",
                };
                const ServiceIcon = service.Icon;
                return (
                  <tr
                    key={subscription.id}
                    tabIndex={0}
                    aria-label={`View details for ${subscription.name}`}
                    onClick={() => onSelectSubscription(subscription.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectSubscription(subscription.id);
                      }
                    }}
                    className="cursor-pointer border-b border-gray-100 last:border-b-0 hover:bg-gray-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-500"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-5 pr-4" data-label="Service">
                      <div className="flex items-center gap-2.5">
                        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${service.color}`}>
                          <ServiceIcon size={14} strokeWidth={2} />
                        </span>
                        <span className="min-w-0 break-words text-[11px] font-semibold text-gray-800">{subscription.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5" data-label="Category">
                      <span className={`rounded-full px-2 py-1 text-[9px] font-medium ${categoryStyles[subscription.category] ?? "bg-gray-100 text-gray-600"}`}>
                        {subscription.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-gray-500" data-label="Billing cycle">
                      {subscription.billingCycle}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-gray-500" data-label="Next charge">
                      {formatDate(subscription.nextCharge)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[10px] font-semibold text-gray-800" data-label="Amount">
                      {formatCurrency(subscription.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5" data-label="Status">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-medium ${statusStyles[subscription.status] ?? statusStyles.Active}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${subscription.status === "Active" ? "bg-emerald-500" : subscription.status === "Trial Ending" ? "bg-amber-500" : "bg-gray-400"}`} />
                        {subscription.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5" data-label="Actions">
                      <button
                        type="button"
                        aria-label={`More options for ${subscription.name}`}
                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredSubscriptions.length === 0 && (
                <tr>
                  <td className="px-5 py-10 text-center text-xs text-gray-500" colSpan={7}>
                    {subscriptions.length === 0 ? (
                      <div className="space-y-2">
                        <p>No subscriptions tracked yet.</p>
                        <button
                          type="button"
                          onClick={onAdd}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                          <Plus size={13} /> Add your first subscription
                        </button>
                      </div>
                    ) : (
                      "No subscriptions match this filter."
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-[9px] text-gray-400">
          <span>
            {filteredSubscriptions.length} subscription{filteredSubscriptions.length === 1 ? "" : "s"} shown
          </span>
          <span>All amounts in GBP</span>
        </div>
      </section>
    </div>
  );
}
