import { Bell, Menu, Plus, Search } from "lucide-react";

export default function TopHeader({ pageTitle, search, onSearch, onAdd, onMenuOpen, addDisabled = false }) {
  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-4 border-b border-gray-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
      <div className="flex min-w-0 items-center gap-3">
        <button className="icon-button lg:hidden" aria-label="Open navigation menu" onClick={onMenuOpen}><Menu size={19} /></button>
        <h1 className="truncate text-[15px] font-semibold text-gray-900">{pageTitle}</h1>
      </div>
      <div className="flex items-center gap-2.5 sm:gap-3">
        <label className="search-field">
          <Search size={16} className="shrink-0 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search subscriptions..."
            aria-label="Search subscriptions"
          />
          <kbd className="hidden rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400 md:block">⌘ K</kbd>
        </label>
        <button className="icon-button relative" aria-label="Notifications (1 unread)">
          <Bell size={18} />
          <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
        </button>
        <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[13px]" onClick={onAdd} disabled={addDisabled}>
          <Plus size={16} strokeWidth={2.2} />
          <span className="hidden sm:inline">Add Subscription</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}
