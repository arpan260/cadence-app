import {
  BarChart3,
  CalendarDays,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import CurrencySelector from "./CurrencySelector.jsx";
import InstallAppButton from "./InstallAppButton.jsx";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Subscriptions", icon: CreditCard },
  { label: "Analytics", icon: BarChart3 },
  { label: "Calendar", icon: CalendarDays },
  { label: "Settings", icon: Settings },
];

export default function Sidebar({ activePage, activeCount, userName, userEmail, install, signingOut, onSignOut, onNavigate, isOpen, onClose, currency, onCurrencyChange }) {
  const initials = userName.split(/\s+/).map((part) => part.charAt(0)).join("").slice(0, 2).toUpperCase();
  return (
    <>
      {isOpen && (
        <button
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          aria-label="Close navigation menu"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar-panel fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-5">
          <a className="flex items-center gap-2.5" href="#overview" onClick={(event) => { event.preventDefault(); onNavigate("Overview"); }}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <span className="cadence-mark" aria-hidden="true"><i /><i /><i /></span>
            </span>
            <span className="text-[19px] font-bold tracking-[-0.06em] text-gray-950">Cadence</span>
          </a>
          <button className="icon-button lg:hidden" aria-label="Close menu" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="mx-3 mt-4 flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-100 text-xs font-bold text-violet-700">{initials}</span>
          <span className="min-w-0 flex-1">
            <span className="block break-words text-[12px] font-semibold text-gray-900">{userName}&apos;s Workspace</span>
            <span className="mt-0.5 block truncate text-[11px] text-gray-500">Personal plan</span>
          </span>
        </div>

        <div className="px-3 pt-8">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Workspace</p>
          <nav className="space-y-1" aria-label="Workspace navigation">
            {navigation.map(({ label, icon: Icon }) => {
              const active = activePage === label;
              return (
                <button
                  key={label}
                  onClick={() => { onNavigate(label); onClose(); }}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${active ? "bg-indigo-50 text-indigo-600" : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"}`}
                >
                  <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                  {label}
                  {label === "Subscriptions" && <span className={`ml-auto rounded-md px-1.5 py-0.5 text-[10px] ${active ? "bg-white/80 text-indigo-600" : "bg-gray-100 text-gray-500"}`}>{activeCount}</span>}
                </button>
              );
            })}
          </nav>
          <div className="mt-5 border-t border-gray-100 px-3 pt-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Display currency</p>
            <CurrencySelector currency={currency} onChange={onCurrencyChange} />
          </div>
        </div>

        <div className="mt-auto px-3 pb-3">
          <button type="button" onClick={() => window.alert("Cadence Help & Shortcuts:\n• Press Ctrl+K (or Cmd+K) to search subscriptions\n• Click any subscription row to edit, pause, or delete\n• Need support? Email support@cadence.app")} className="mb-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-800">
            <CircleHelp size={16} /> Help &amp; support
          </button>
          <InstallAppButton install={install} />
          <div className="flex items-center gap-3 border-t border-gray-100 px-2 pt-4">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="break-words text-[11px] font-semibold text-gray-900">{userName}</p>
              <p className="mt-0.5 break-all text-[10px] text-gray-500" title={userEmail}>{userEmail}</p>
            </div>
            <button onClick={onSignOut} disabled={signingOut} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50" aria-label="Sign out" title="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
