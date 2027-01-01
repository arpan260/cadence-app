import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
  name: "",
  category: "Software",
  amount: "",
  billingCycle: "Monthly",
  nextCharge: "",
  status: "Active",
};

export default function AddSubscriptionModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      setForm(emptyForm);
      setError("");
    }
  }, [open]);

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
            <p className="mt-1 text-xs text-gray-500">Add a recurring expense to your workspace.</p>
          </div>
          <button onClick={onClose} disabled={submitting} className="icon-button -mr-1 -mt-1 disabled:opacity-50" aria-label="Close dialog"><X size={17} /></button>
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="form-field">
            <span>Service name</span>
            <input autoFocus name="name" value={form.name} onChange={update} placeholder="e.g. Figma Pro" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-field">
              <span>Amount (GBP)</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">£</span>
                <input className="!pl-9" style={{ paddingLeft: "2.25rem" }} name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={update} placeholder="0.00" />
              </div>
            </label>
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
