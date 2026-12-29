import { ArrowRight, BarChart3, CalendarDays, CreditCard, Settings } from "lucide-react";

const pageDetails = {
  Subscriptions: {
    icon: CreditCard,
    title: "Your subscriptions, in one place.",
    description: "Review your workspace services, billing cadence, and renewal status. Search from the header to find a subscription quickly.",
  },
  Analytics: {
    icon: BarChart3,
    title: "A clearer view of recurring spend.",
    description: "Category trends and month-over-month insights will live here. Your current breakdown is available on the Overview dashboard.",
  },
  Calendar: {
    icon: CalendarDays,
    title: "Renewals at a glance.",
    description: "Plan ahead with an upcoming billing calendar. Your next charges are summarized on the Overview dashboard.",
  },
  Settings: {
    icon: Settings,
    title: "Workspace settings.",
    description: "Manage Studio North preferences and team access from one place. More controls are coming soon.",
  },
};

export default function PlaceholderPage({ page, onBack }) {
  const detail = pageDetails[page] ?? pageDetails.Subscriptions;
  const Icon = detail.icon;
  return (
    <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[1000px] items-center justify-center px-5 py-10">
      <div className="max-w-md text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Icon size={23} /></span>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600">Studio North workspace</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-gray-950">{detail.title}</h2>
        <p className="mt-3 text-sm leading-6 text-gray-500">{detail.description}</p>
        <button onClick={onBack} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700">Back to overview <ArrowRight size={14} /></button>
      </div>
    </div>
  );
}
