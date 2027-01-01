import { useState } from "react";
import { Check, Download, KeyRound, ShieldCheck, Sliders, User } from "lucide-react";
import CurrencySelector from "./CurrencySelector.jsx";
import { DEFAULT_CURRENCY, formatCurrency, formatDate, getCurrencySymbol, isCurrencyCode, roundCurrencyAmount } from "../utils/format.js";
import { FALLBACK_RATE_DATA, convertCurrencyAmount } from "../utils/exchangeRates.js";
import { supabase } from "../lib/supabase.js";

export default function SettingsView({ userName, userEmail, subscriptions = [], currency, rates = FALLBACK_RATE_DATA.rates, exchangeRateDate = FALLBACK_RATE_DATA.asOf }) {
  const [workspaceName, setWorkspaceName] = useState(() => localStorage.getItem("cadence_workspace_"+userEmail) || `${userName}'s Workspace`);
  const [monthlyBudget, setMonthlyBudget] = useState(() => localStorage.getItem("cadence_budget_"+userEmail) || "500");
  const [budgetCurrency, setBudgetCurrency] = useState(() => {
    const savedCurrency = localStorage.getItem("cadence_budget_currency_"+userEmail);
    return isCurrencyCode(savedCurrency) ? savedCurrency : DEFAULT_CURRENCY;
  });
  const [savedToast, setSavedToast] = useState("");
  const [resetMsg, setResetMsg] = useState("");

  const activeMonthlySpend = subscriptions
    .filter((s) => s.status !== "Paused")
    .reduce((sum, s) => sum + (s.billingCycle === "Yearly" ? Number(s.amount || 0) / 12 : Number(s.amount || 0)), 0);

  const displayBudget = convertCurrencyAmount(Number(monthlyBudget) || 0, budgetCurrency, currency, rates);
  const budgetNum = Math.max(displayBudget, 1);
  const budgetPct = Math.min(100, Math.round((activeMonthlySpend / budgetNum) * 100));

  const changeBudgetCurrency = (nextCurrency) => {
    const convertedBudget = convertCurrencyAmount(Number(monthlyBudget) || 0, budgetCurrency, nextCurrency, rates);
    setMonthlyBudget(String(roundCurrencyAmount(convertedBudget, nextCurrency)));
    setBudgetCurrency(nextCurrency);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    localStorage.setItem("cadence_workspace_"+userEmail, workspaceName.trim() || `${userName}'s Workspace`);
    localStorage.setItem("cadence_budget_"+userEmail, String(Number(monthlyBudget) || 0));
    localStorage.setItem("cadence_budget_currency_"+userEmail, budgetCurrency);
    if (supabase) {
      await supabase.auth.updateUser({ data: { workspace_name: workspaceName.trim() } });
    }
    setSavedToast("Settings saved");
    setTimeout(() => setSavedToast(""), 2500);
  };

  const handlePasswordReset = async () => {
    if (!supabase || !userEmail) return;
    const { error } = await supabase.auth.resetPasswordForEmail(userEmail, { redirectTo: window.location.origin });
    setResetMsg(error ? error.message : `Password reset link sent to ${userEmail}`);
  };

  const handleExportCsv = () => {
    const headers = ["Name", "Category", `Display amount (${currency})`, "Base amount", "Billing currency", "Billing Cycle", "Next Charge", "Status"];
    const rows = subscriptions.map((s) =>
      [s.name, s.category, s.amount, s.baseAmount ?? s.amount, s.billingCurrency ?? DEFAULT_CURRENCY, s.billingCycle, s.nextCharge, s.status]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cadence-subscriptions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-5 px-4 pt-6 pb-8 sm:px-7 lg:px-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">WORKSPACE & ACCOUNT</p>
          <h2 className="mt-0.5 text-lg font-semibold text-gray-900">Settings</h2>
        </div>
        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <Check size={13} /> {savedToast}
            </span>
          )}
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-indigo-700">
            Save changes
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <User size={15} className="text-indigo-600" />
            <h3 className="text-xs font-semibold text-gray-900">Profile & Workspace</h3>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">Account email</label>
            <input type="text" value={userEmail} disabled className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">Workspace name</label>
            <input type="text" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:border-indigo-500 focus:outline-none" />
          </div>
          <div className="pt-2 border-t border-gray-100">
            <button type="button" onClick={handlePasswordReset} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
              <KeyRound size={13} /> Send password reset email
            </button>
            {resetMsg && <p className="mt-2 text-[11px] text-indigo-600">{resetMsg}</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders size={15} className="text-indigo-600" />
            <h3 className="text-xs font-semibold text-gray-900">Monthly Budget & Currency</h3>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">Monthly spending target ({getCurrencySymbol(budgetCurrency)})</label>
            <input type="number" min="0" step="10" value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:border-indigo-500 focus:outline-none" />
          </div>
          <div className="form-field">
            <span>Budget currency</span>
            <CurrencySelector
              currency={budgetCurrency}
              onChange={changeBudgetCurrency}
              label="Budget currency"
            />
          </div>
          <div className="rounded-xl bg-gray-50 p-3 space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-600">Current monthly run-rate</span>
              <span className="min-w-0 break-all text-right font-semibold text-gray-900">{formatCurrency(activeMonthlySpend, currency)} / {formatCurrency(displayBudget, currency)}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div style={{ width: `${budgetPct}%`, backgroundColor: budgetPct > 90 ? "#EF4444" : "#4F46E5" }} className="h-full rounded-full transition-all" />
            </div>
          </div>
          <p className="text-[11px] text-gray-500">Display currency: <strong className="text-gray-800">{currency} ({getCurrencySymbol(currency)})</strong></p>
          <p className="text-[10px] leading-4 text-gray-400">Exchange rates dated {formatDate(exchangeRateDate)}.</p>
          <p className="text-[10px] leading-4 text-gray-400">Subscription and budget amounts stay stored in their billing currencies and convert for display using exchange rates.</p>
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="mt-0.5 text-emerald-600" />
          <div>
            <h3 className="text-xs font-semibold text-gray-900">Export & Data Portability</h3>
            <p className="mt-0.5 text-[11px] text-gray-500">Download all {subscriptions.length} tracked subscriptions from Supabase as a clean CSV spreadsheet.</p>
          </div>
        </div>
        <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
          <Download size={14} /> Export CSV
        </button>
      </section>
    </form>
  );
}
