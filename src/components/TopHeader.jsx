import { useEffect, useRef, useState } from "react";
import { Bell, CalendarClock, CheckCircle2, Menu, Plus, Search } from "lucide-react";
import { formatCurrency, formatDate } from "../utils/format.js";

export default function TopHeader({
  pageTitle,
  search,
  onSearch,
  onAdd,
  onMenuOpen,
  addDisabled = false,
  subscriptions = [],
  onSelectSubscription,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const inputRef = useRef(null);
  const popoverRef = useRef(null);

  const today = new Date(new Date().toISOString().slice(0, 10));
  const twoWeeksOut = new Date(today);
  twoWeeksOut.setDate(today.getDate() + 14);

  const alerts = subscriptions.filter((sub) => {
    if (sub.status === "Paused") return false;
    const chargeDate = new Date(sub.nextCharge);
    const isSoon = chargeDate >= today && chargeDate <= twoWeeksOut;
    return Boolean(sub.reminderEnabled) || isSoon;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") setNotifOpen(false);
    };
    const onClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-4 border-b border-gray-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
      <div className="flex min-w-0 items-center gap-3">
        <button className="icon-button lg:hidden" aria-label="Open navigation menu" onClick={onMenuOpen}>
          <Menu size={19} />
        </button>
        <h1 className="truncate text-[15px] font-semibold text-gray-900">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <label className="search-field">
          <Search size={16} className="shrink-0 text-gray-400" />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search subscriptions..."
            aria-label="Search subscriptions"
          />
          <kbd className="hidden rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400 md:block">Ctrl K</kbd>
        </label>

        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="icon-button relative"
            aria-label={`Notifications (${alerts.length})`}
          >
            <Bell size={18} />
            {alerts.length > 0 && (
              <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg z-30">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-xs font-semibold text-gray-900">Renewal Reminders</span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                  {alerts.length} active
                </span>
              </div>

              {alerts.length === 0 ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <CheckCircle2 size={20} className="text-emerald-500 mb-1.5" />
                  <p className="text-xs font-medium text-gray-800">All caught up</p>
                  <p className="mt-0.5 text-[11px] text-gray-500">No upcoming renewal alerts right now.</p>
                </div>
              ) : (
                <ul className="mt-2 max-h-64 divide-y divide-gray-100 overflow-y-auto">
                  {alerts.map((sub) => (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onSelectSubscription?.(sub.id);
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-gray-900">{sub.name}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-500">
                            <CalendarClock size={11} /> Next charge: {formatDate(sub.nextCharge)}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-gray-900">
                          {formatCurrency(sub.amount)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[13px]"
          onClick={onAdd}
          disabled={addDisabled}
        >
          <Plus size={16} strokeWidth={2.2} />
          <span className="hidden sm:inline">Add Subscription</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}
