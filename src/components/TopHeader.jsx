import { useEffect, useRef, useState } from "react";
import { Bell, CalendarClock, CheckCircle2, Menu, Plus, Search, X } from "lucide-react";
import CurrencySelector from "./CurrencySelector.jsx";
import { formatCurrency, formatDate } from "../utils/format.js";

export default function TopHeader({
  pageTitle,
  search,
  onSearch,
  onAdd,
  onMenuOpen,
  addDisabled = false,
  subscriptions = [],
  currency,
  onCurrencyChange,
  onSelectSubscription,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef(null);
  const notifRef = useRef(null);
  const searchRef = useRef(null);

  const today = new Date(new Date().toISOString().slice(0, 10));
  const twoWeeksOut = new Date(today);
  twoWeeksOut.setDate(today.getDate() + 14);

  const alerts = subscriptions.filter((sub) => {
    if (sub.status === "Paused") return false;
    const chargeDate = new Date(sub.nextCharge);
    const isSoon = chargeDate >= today && chargeDate <= twoWeeksOut;
    return Boolean(sub.reminderEnabled) || isSoon;
  });

  const query = search.trim().toLowerCase();
  const matches = query
    ? subscriptions.filter(
        (sub) =>
          sub.name.toLowerCase().includes(query) ||
          (sub.category || "").toLowerCase().includes(query)
      )
    : [];

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchFocused(true);
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setNotifOpen(false);
        setSearchOpen(false);
        setSearchFocused(false);
        inputRef.current?.blur();
      }
    };
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setSearchFocused(false);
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
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-2 border-b border-gray-200 bg-white/95 px-3 backdrop-blur sm:gap-4 sm:px-7 lg:px-9">
      <div className={`flex min-w-0 items-center gap-2 sm:gap-3 ${searchFocused ? "invisible sm:visible" : ""}`}>
        <button className="icon-button lg:hidden" aria-label="Open navigation menu" onClick={onMenuOpen}>
          <Menu size={19} />
        </button>
        <h1 className="truncate text-[15px] font-semibold text-gray-900">{pageTitle}</h1>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
        <div
          className={`min-w-0 ${searchFocused ? "absolute inset-x-3 top-[19px] z-50 sm:static sm:inset-auto sm:z-auto" : "relative"}`}
          ref={searchRef}
        >
          <label className={`search-field ${searchFocused ? "search-field-expanded" : ""}`}>
            <Search size={16} className="shrink-0 text-gray-400" />
            <input
              ref={inputRef}
              type="search"
              value={search}
              onFocus={() => {
                setSearchFocused(true);
                setSearchOpen(true);
              }}
              onChange={(event) => {
                onSearch(event.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search"
              aria-label="Search subscriptions"
            />
          </label>
          {searchFocused && (
            <button
              type="button"
              onClick={() => {
                setSearchFocused(false);
                setSearchOpen(false);
                inputRef.current?.blur();
              }}
              className="absolute right-2 top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 sm:hidden"
              aria-label="Close search"
            >
              <X size={15} />
            </button>
          )}

          {searchOpen && query.length > 0 && (
            <div className="fixed left-4 right-4 top-[84px] z-[60] w-auto rounded-2xl border border-gray-200 bg-white p-2.5 shadow-lg sm:absolute sm:left-0 sm:right-auto sm:top-full sm:mt-2 sm:w-80">
              <div className="flex items-center justify-between border-b border-gray-100 pb-1.5 px-1">
                <span className="text-[11px] font-semibold text-gray-900">Matching Subscriptions</span>
                <span className="text-[10px] font-medium text-gray-500">{matches.length} found</span>
              </div>
              {matches.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-gray-500">No subscriptions match "{search}"</p>
              ) : (
                <ul className="mt-1.5 max-h-60 divide-y divide-gray-100 overflow-y-auto">
                  {matches.map((sub) => (
                    <li key={sub.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchFocused(false);
                          onSelectSubscription?.(sub.id);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-gray-50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="min-w-0 break-words text-xs font-medium text-gray-900">{sub.name}</p>
                          <p className="text-[10px] text-gray-500">{sub.category} · {sub.status}</p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-gray-900">
                          {formatCurrency(sub.amount, currency)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <CurrencySelector currency={currency} onChange={onCurrencyChange} compact />

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="icon-button relative shrink-0"
            aria-label={`Notifications (${alerts.length})`}
          >
            <Bell size={18} />
            {alerts.length > 0 && (
              <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            )}
          </button>

          {notifOpen && (
            <div className="fixed left-4 right-4 top-[84px] z-[60] w-auto rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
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
                        <div className="min-w-0 flex-1">
                          <p className="min-w-0 break-words text-xs font-medium text-gray-900">{sub.name}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-500">
                            <CalendarClock size={11} /> Next charge: {formatDate(sub.nextCharge)}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-gray-900">
                          {formatCurrency(sub.amount, currency)}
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
          aria-label="Add subscription"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[13px]"
          onClick={onAdd}
          disabled={addDisabled}
        >
          <Plus size={16} strokeWidth={2.2} />
          <span className="sr-only sm:not-sr-only">Add Subscription</span>
        </button>
      </div>
    </header>
  );
}
