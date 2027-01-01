import { ArrowRight, BarChart3, CalendarDays, ShieldCheck, Wallet } from "lucide-react";
import CurrencySelector from "./CurrencySelector.jsx";
import { getCurrencySymbol } from "../utils/format.js";

const features = [
  {
    icon: Wallet,
    title: "Know what subscriptions cost",
    description: "See your monthly run rate, upcoming renewals, and recurring commitments in one overview.",
  },
  {
    icon: BarChart3,
    title: "Understand your spending",
    description: "Explore category totals and projected costs to make more informed decisions.",
  },
  {
    icon: CalendarDays,
    title: "Stay ahead of renewals",
    description: "Review scheduled charges in a monthly calendar and keep important dates in view.",
  },
  {
    icon: ShieldCheck,
    title: "Keep your workspace private",
    description: "Your subscription records are scoped to your account with database access policies.",
  },
];

export default function LandingPage({ hasSession = false, currency = "GBP", onCurrencyChange, currencyError = "" }) {
  const workspaceHref = hasSession ? "/app" : "/login";

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900">
      <header className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="/" className="flex items-center gap-2.5" aria-label="Cadence home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <span className="cadence-mark" aria-hidden="true"><i /><i /><i /></span>
          </span>
          <span className="text-[19px] font-bold tracking-[-0.06em] text-gray-950">Cadence</span>
        </a>
        <nav className="flex items-center gap-5">
          <a href="#features" className="hidden text-xs font-medium text-gray-600 hover:text-gray-950 sm:inline">Features</a>
          <a href="/privacy" className="hidden text-xs font-medium text-gray-600 hover:text-gray-950 sm:inline">Privacy</a>
          <CurrencySelector currency={currency} onChange={onCurrencyChange} compact />
          <a href={workspaceHref} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700">
            {hasSession ? "Open workspace" : "Sign in"}
            <ArrowRight size={14} />
          </a>
        </nav>
      </header>

      <main>
        {currencyError && <p className="mx-auto max-w-6xl px-5 text-xs text-rose-700 sm:px-8" role="alert">{currencyError}</p>}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-16 lg:pb-28 lg:pt-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              Subscription workspace
            </p>
            <h1 className="mt-6 max-w-xl text-[42px] font-semibold leading-[1.08] tracking-[-0.055em] text-gray-950 sm:text-[56px]">
              Your recurring costs, <span className="text-indigo-600">in rhythm.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-600 sm:text-[15px]">
              Cadence brings subscriptions, renewal dates, and spending insights together, so you can see what is coming up and stay in control.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={workspaceHref} className="inline-flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700">
                {hasSession ? "Open your workspace" : "Get started"}
                <ArrowRight size={15} />
              </a>
              <a href="#features" className="inline-flex h-11 items-center rounded-lg border border-gray-200 bg-white px-5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50">
                Explore features
              </a>
            </div>
            <p className="mt-4 text-[10px] text-gray-400">Sign in securely with Google or your email.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -inset-5 rounded-[32px] bg-indigo-100/60 blur-2xl" aria-hidden="true" />
            <div className="relative rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(31,41,55,0.28)] sm:p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-gray-400">Workspace preview</p>
                  <h2 className="mt-1 text-sm font-semibold text-gray-900">Your subscriptions, at a glance</h2>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><BarChart3 size={17} /></span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5">
                  <p className="text-[9px] font-medium text-gray-500">Monthly spend</p>
                  <p className="mt-2 text-xl font-semibold tracking-tight text-gray-950">{getCurrencySymbol(currency)}—</p>
                  <p className="mt-1 text-[9px] text-gray-400">Your recurring run rate</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5">
                  <p className="text-[9px] font-medium text-gray-500">Next renewal</p>
                  <p className="mt-2 text-xl font-semibold tracking-tight text-gray-950">—</p>
                  <p className="mt-1 text-[9px] text-gray-400">The next date on your calendar</p>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-gray-100 p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold text-gray-800">Renewal timeline</p>
                  <span className="text-[9px] text-gray-400">Monthly view</span>
                </div>
                <div className="mt-4 flex h-[74px] items-end justify-between gap-2 px-1" aria-hidden="true">
                  {[34, 52, 40, 68, 47, 82, 57, 72, 43, 62, 49, 77].map((height, index) => (
                    <span key={index} className={`w-full rounded-t-[4px] ${index === 5 ? "bg-indigo-500" : "bg-indigo-100"}`} style={{ height: `${height}%` }} />
                  ))}
                </div>
                <div className="mt-2 flex justify-between px-1 text-[8px] text-gray-400">
                  <span>01</span><span>05</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
                </div>
              </div>
              <p className="mt-3 text-center text-[9px] text-gray-400">A preview — your workspace starts with your data.</p>
            </div>
          </div>
        </section>

        <section id="features" className="border-y border-gray-200 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-indigo-600">Made for recurring expenses</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-gray-950 sm:text-3xl">The whole picture, in one calm workspace.</h2>
              <p className="mt-3 text-xs leading-6 text-gray-500">From the next renewal to the yearly total, keep the details organized and easy to understand.</p>
            </div>
            <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-xl border border-gray-200 bg-white p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Icon size={17} /></span>
                  <h3 className="mt-4 text-xs font-semibold text-gray-900">{title}</h3>
                  <p className="mt-2 text-[10px] leading-5 text-gray-500">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 py-14 sm:flex-row sm:items-center sm:px-8 sm:py-16">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.035em] text-gray-950">Ready to get in sync?</h2>
            <p className="mt-1.5 text-xs text-gray-500">Sign in to organize your recurring expenses in Cadence.</p>
          </div>
          <a href={workspaceHref} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700">
            {hasSession ? "Open workspace" : "Continue to sign in"} <ArrowRight size={14} />
          </a>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-5 text-[10px] text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Cadence</span>
          <div className="flex items-center gap-4">
            <a href="/privacy" className="hover:text-gray-900">Privacy policy</a>
            <a href="mailto:support@cadence.app" className="hover:text-gray-900">Contact support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
