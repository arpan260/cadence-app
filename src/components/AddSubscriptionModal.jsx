import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { SERVICE_PRESETS, getServicePresentation } from "../data/servicePresets.js";
import CurrencySelector from "./CurrencySelector.jsx";
import ServiceIcon from "./ServiceIcon.jsx";
import { getCurrencySymbol, roundCurrencyAmount } from "../utils/format.js";
import { convertCurrencyAmount } from "../utils/exchangeRates.js";

const categoryStyles = {
  Software: "bg-indigo-50 text-indigo-700",
  Cloud: "bg-cyan-50 text-cyan-700",
  Entertainment: "bg-amber-50 text-amber-700",
  Utilities: "bg-emerald-50 text-emerald-700",
};

const emptyForm = (currency) => ({
  name: "",
  category: "Software",
  amount: "",
  billingCurrency: currency,
  billingCycle: "Monthly",
  nextCharge: "",
  status: "Active",
});

export default function AddSubscriptionModal({ open, onClose, onAdd, currency = "GBP", rates }) {
  const [form, setForm] = useState(() => emptyForm(currency));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serviceSuggestionsOpen, setServiceSuggestionsOpen] = useState(false);
  const serviceFieldRef = useRef(null);
  const serviceQuery = form.name.trim().toLowerCase();
  const filteredPresets = useMemo(() => SERVICE_PRESETS.filter((preset) =>
    !serviceQuery ||
    preset.name.toLowerCase().includes(serviceQuery) ||
    preset.category.toLowerCase().includes(serviceQuery) ||
    preset.aliases?.some((alias) => alias.toLowerCase().includes(serviceQuery)),
  ).slice(0, 8), [serviceQuery]);
  const customPresentation = getServicePresentation(form.name, form.category);
  const exactPresetMatch = SERVICE_PRESETS.some((preset) =>
    [preset.name, ...(preset.aliases ?? [])].some((name) => name.toLowerCase() === serviceQuery),
  );

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, submitting]);

  useEffect(() => {
    if (!open) {
      setForm(emptyForm(currency));
      setError("");
      setServiceSuggestionsOpen(false);
    }
  }, [open, currency]);

  useEffect(() => {
    if (!serviceSuggestionsOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (serviceFieldRef.current && !serviceFieldRef.current.contains(event.target)) {
        setServiceSuggestionsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [serviceSuggestionsOpen]);

  if (!open) return null;

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.name.trim() || !form.nextCharge || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a service name, valid amount, and next charge date.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onAdd({
        ...form,
        name: form.name.trim(),
        amount,
        id: `subscription-${Date.now()}`,
        reminderEnabled: false,
        isNew: true,
        isUpcoming: true,
      });
      onClose();
    } catch (requestError) {
      setError(`Could not add subscription: ${requestError.message || "Please try again."}`);
    } finally {
      setSubmitting(false);
    }
  };

  const selectFields = [
    { name: "category", label: "Category", options: ["Software", "Cloud", "Entertainment", "Utilities"] },
    { name: "billingCycle", label: "Billing cycle", options: ["Monthly", "Yearly"] },
    { name: "status", label: "Status", options: ["Active", "Trial Ending", "Paused"] },
  ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (!submitting && event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="max-h-[calc(100dvh-2rem)] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="text-[18px] font-semibold tracking-tight text-gray-950">Add subscription</h2>
            <p className="mt-1 text-xs text-gray-500">Enter the amount in the service&apos;s billing currency.</p>
          </div>
          <button onClick={onClose} disabled={submitting} className="icon-button -mr-1 -mt-1 disabled:opacity-50" aria-label="Close dialog"><X size={17} /></button>
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div className="form-field relative" ref={serviceFieldRef}>
            <label htmlFor="subscription-service-name" className="mb-[7px] block text-[11px] font-semibold text-gray-700">
              Service name
            </label>
            <input
              id="subscription-service-name"
              autoFocus
              autoComplete="off"
              name="name"
              value={form.name}
              onFocus={() => setServiceSuggestionsOpen(true)}
              onChange={(event) => {
                update(event);
                setServiceSuggestionsOpen(true);
              }}
              aria-autocomplete="list"
              aria-controls="service-preset-list"
              aria-expanded={serviceSuggestionsOpen}
              placeholder="Search or enter a service"
            />
            {serviceSuggestionsOpen && (
              <div id="service-preset-list" role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
                {filteredPresets.map((preset) => {
                  const { color } = getServicePresentation(preset.name, preset.category);
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      role="option"
                      aria-selected={preset.name.toLowerCase() === serviceQuery}
                      onClick={() => {
                        setForm((current) => ({ ...current, name: preset.name, category: preset.category }));
                        setServiceSuggestionsOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition hover:bg-gray-50"
                    >
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${color}`} aria-hidden="true">
                        <ServiceIcon name={preset.name} category={preset.category} size={16} />
                      </span>
                      <span className="min-w-0 flex-1 break-words text-[11px] font-medium text-gray-800">{preset.name}</span>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-medium ${categoryStyles[preset.category]}`}>
                        {preset.category}
                      </span>
                    </button>
                  );
                })}
                {serviceQuery && !exactPresetMatch && (
                  <div className="border-t border-gray-100 pt-1.5">
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => setServiceSuggestionsOpen(false)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition hover:bg-gray-50"
                    >
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${customPresentation.color}`} aria-hidden="true">
                        <ServiceIcon name={form.name} category={form.category} size={16} />
                      </span>
                      <span className="min-w-0 flex-1 break-words text-[11px] text-gray-700">Use “{form.name}” as a custom service</span>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-medium ${categoryStyles[form.category]}`}>
                        {form.category}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-field">
              <span>Amount</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">{getCurrencySymbol(form.billingCurrency)}</span>
                <input className="!pl-9" style={{ paddingLeft: "2.25rem" }} name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={update} placeholder="0.00" />
              </div>
            </label>
            <div className="form-field">
              <span>Billing currency</span>
              <CurrencySelector
                currency={form.billingCurrency}
                onChange={(billingCurrency) => setForm((current) => ({
                  ...current,
                  amount: current.amount
                    ? String(roundCurrencyAmount(convertCurrencyAmount(Number(current.amount), current.billingCurrency, billingCurrency, rates), billingCurrency))
                    : current.amount,
                  billingCurrency,
                }))}
                label="Subscription billing currency"
              />
            </div>
            {selectFields.map((field) => (
              <label className="form-field" key={field.name}>
                <span>{field.label}</span>
                <select name={field.name} value={form[field.name]} onChange={update}>{field.options.map((option) => <option key={option}>{option}</option>)}</select>
              </label>
            ))}
            <label className="form-field">
              <span>Next charge date</span>
              <input name="nextCharge" type="date" value={form.nextCharge} onChange={update} />
            </label>
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700" role="alert">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button className="h-10 rounded-lg border border-gray-200 px-4 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50" type="button" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="h-10 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={submitting}>{submitting ? "Saving…" : "Add subscription"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
