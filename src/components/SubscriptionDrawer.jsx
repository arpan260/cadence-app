import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Pause,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { getServicePresentation } from "../data/servicePresets.js";
import CurrencySelector from "./CurrencySelector.jsx";
import ServiceIcon from "./ServiceIcon.jsx";
import { formatCurrency, formatDate, getCurrencySymbol, roundCurrencyAmount } from "../utils/format.js";
import { convertCurrencyAmount } from "../utils/exchangeRates.js";

const categoryStyles = {
  Software: "bg-indigo-50 text-indigo-700",
  Cloud: "bg-cyan-50 text-cyan-700",
  Entertainment: "bg-amber-50 text-amber-700",
  Utilities: "bg-emerald-50 text-emerald-700",
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  "Trial Ending": "bg-amber-50 text-amber-700",
  Paused: "bg-gray-100 text-gray-600",
};

function getInvoiceHistory(subscription) {
  const [year, month, day] = subscription.nextCharge.split("-").map(Number);
  const isPast = new Date(subscription.nextCharge) < new Date(new Date().toISOString().slice(0, 10)); return (isPast ? [0] : []).map((cyclesAgo) => {
    const date = new Date(Date.UTC(year, month - 1, 1));
    if (subscription.billingCycle === "Yearly") {
      date.setUTCFullYear(year - cyclesAgo);
    } else {
      date.setUTCMonth(month - 1 - cyclesAgo);
    }
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    date.setUTCDate(Math.min(day, lastDay));
    return {
      id: `${subscription.id}-${cyclesAgo}`,
      date: date.toISOString().slice(0, 10),
      amount: Number(subscription.amount),
    };
  });
}

export default function SubscriptionDrawer({
  subscription,
  onClose,
  onUpdate,
  onToggleStatus,
  onToggleReminder,
  onDelete,
  currency = "GBP",
  rates,
}) {
  const open = Boolean(subscription);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const toastTimer = useRef(null);

  useEffect(() => {
    setEditing(false);
    setDraft(null);
    setConfirmDelete(false);
    setToast("");
    setActionError("");
    setActionPending(false);
  }, [subscription?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const invoices = useMemo(
    () => subscription ? getInvoiceHistory(subscription) : [],
    [subscription],
  );

  const notifyReceipt = (invoice) => {
    if (subscription && invoice) {
      const receiptNumber = `CAD-${String(subscription.id || "001").slice(0, 6).toUpperCase()}-${invoice.date}`;
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${receiptNumber}</title><style>body{font-family:system-ui,sans-serif;background:#f9fafb;padding:40px;color:#111827}.card{max-width:480px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:32px}.badge{background:#ecfdf5;color:#047857;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px}.row{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #f3f4f6;font-size:14px}.total{display:flex;justify-content:space-between;padding-top:16px;font-size:18px;font-weight:700}button{margin-top:24px;width:100%;background:#4f46e5;color:#fff;border:none;padding:12px;border-radius:10px;font-weight:600;cursor:pointer}@media print{button{display:none}}</style></head><body><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><strong>Cadence</strong><span class="badge">Paid</span></div><h2 style="margin:20px 0 4px">Payment Receipt</h2><p style="margin:0 0 24px;color:#6b7280;font-size:13px">Receipt #${receiptNumber}</p><div class="row"><span style="color:#6b7280">Service</span><strong>${subscription.name}</strong></div><div class="row"><span style="color:#6b7280">Category</span><span>${subscription.category}</span></div><div class="row"><span style="color:#6b7280">Billing cycle</span><span>${subscription.billingCycle}</span></div><div class="row"><span style="color:#6b7280">Payment date</span><span>${formatDate(invoice.date)}</span></div><div class="row"><span style="color:#6b7280">Payment method</span><span>Auto-pay active</span></div><div class="total"><span>Amount paid (${currency})</span><span>${formatCurrency(invoice.amount, currency)}</span></div><button onclick="window.print()">Print / Save as PDF</button></div></body></html>`;
      const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cadence-receipt-${subscription.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${invoice.date}.html`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast("Receipt downloaded");
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  const beginEditing = () => {
    setActionError("");
    setDraft({
      amount: String(subscription.baseAmount),
      billingCurrency: subscription.billingCurrency,
      billingCycle: subscription.billingCycle,
      nextCharge: subscription.nextCharge,
    });
    setConfirmDelete(false);
    setEditing(true);
  };

  const runAction = async (action, message) => {
    setActionError("");
    setActionPending(true);
    try {
      await action();
      return true;
    } catch (error) {
      setActionError(`${message}: ${error.message || "Please try again."}`);
      return false;
    } finally {
      setActionPending(false);
    }
  };

  const saveChanges = async (event) => {
    event.preventDefault();
    const amount = Number(draft.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !draft.nextCharge) {
      setActionError("Enter a valid amount and next charge date.");
      return;
    }
    const saved = await runAction(() => onUpdate(subscription.id, {
      amount,
      billingCurrency: draft.billingCurrency,
      billingCycle: draft.billingCycle,
      nextCharge: draft.nextCharge,
    }), "Could not save changes");
    if (saved) {
      setEditing(false);
      setDraft(null);
    }
  };

  const confirmRemoval = async () => {
    const deleted = await runAction(() => onDelete(subscription.id), "Could not delete subscription");
    if (deleted) onClose();
  };

  const service = subscription ? getServicePresentation(subscription.name, subscription.category) : null;

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        className={`absolute inset-0 bg-slate-950/30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        tabIndex={open ? 0 : -1}
        aria-label="Close subscription details"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscription-drawer-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col border-l border-gray-200 bg-white shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {subscription && service && (
          <>
            <header className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
              <span className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl ${service.color}`}>
                <ServiceIcon name={subscription.name} category={subscription.category} size={19} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="subscription-drawer-title" className="break-words text-[17px] font-semibold tracking-tight text-gray-950">{subscription.name}</h2>
                  <span className={`rounded-full px-2 py-1 text-[9px] font-medium ${categoryStyles[subscription.category] ?? "bg-gray-100 text-gray-600"}`}>{subscription.category}</span>
                </div>
                <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium ${statusStyles[subscription.status] ?? statusStyles.Active}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${subscription.status === "Active" ? "bg-emerald-500" : subscription.status === "Trial Ending" ? "bg-amber-500" : "bg-gray-400"}`} />
                  {subscription.status}
                </span>
              </div>
              <button onClick={onClose} className="icon-button -mr-1 -mt-1" aria-label="Close details"><X size={18} /></button>
            </header>

            <div className="drawer-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              <section className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-gray-900">Billing summary</h3>
                  {!editing && (
                    <button onClick={beginEditing} className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700">Edit details</button>
                  )}
                </div>
                {editing ? (
                  <form className="space-y-3" onSubmit={saveChanges}>
                    <label className="form-field">
                      <span>Amount</span>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">{getCurrencySymbol(draft.billingCurrency)}</span>
                        <input className="pl-7" style={{paddingLeft:"2.25rem"}} type="number" min="0.01" step="0.01" value={draft.amount} onChange={(event) => setDraft((current) => ({ ...current, amount: event.target.value }))} autoFocus />
                      </div>
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="form-field">
                        <span>Billing currency</span>
                        <CurrencySelector
                          currency={draft.billingCurrency}
                          onChange={(billingCurrency) => setDraft((current) => ({
                            ...current,
                            amount: String(roundCurrencyAmount(convertCurrencyAmount(Number(current.amount), current.billingCurrency, billingCurrency, rates), billingCurrency)),
                            billingCurrency,
                          }))}
                          label="Subscription billing currency"
                        />
                      </div>
                      <label className="form-field">
                        <span>Billing cycle</span>
                        <select value={draft.billingCycle} onChange={(event) => setDraft((current) => ({ ...current, billingCycle: event.target.value }))}>
                          <option>Monthly</option>
                          <option>Yearly</option>
                        </select>
                      </label>
                      <label className="form-field">
                        <span>Next charge date</span>
                        <input type="date" value={draft.nextCharge} onChange={(event) => setDraft((current) => ({ ...current, nextCharge: event.target.value }))} />
                      </label>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button type="button" className="h-9 rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-gray-600 hover:bg-white disabled:opacity-50" onClick={() => { setEditing(false); setDraft(null); }} disabled={actionPending}>Cancel</button>
                      <button type="submit" className="h-9 rounded-lg bg-indigo-600 px-3.5 text-[11px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-50" disabled={actionPending}>{actionPending ? "Savingâ€¦" : "Save changes"}</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-end justify-between gap-3 border-b border-gray-200 pb-4">
                      <div>
                        <p className="text-[10px] text-gray-500">Subscription amount</p>
                        <p className="mt-1 text-[27px] font-semibold tracking-[-0.06em] text-gray-950">{formatCurrency(subscription.amount, currency)}</p>
                        <p className="mt-1 text-[10px] text-gray-500">Billed as {formatCurrency(subscription.baseAmount, subscription.billingCurrency)} {subscription.billingCurrency}</p>
                      </div>
                      <span className="mb-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[10px] font-medium text-gray-600">{subscription.billingCycle}</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
                      <div>
                        <dt className="text-[10px] text-gray-500">Next renewal</dt>
                        <dd className="mt-1 text-[11px] font-semibold text-gray-800">{formatDate(subscription.nextCharge)}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-gray-500">Payment method</dt>
                        <dd className="mt-1 text-[11px] font-semibold text-gray-800">Auto-pay active</dd>
                      </div>
                    </dl>
                  </>
                )}
              </section>

              <section className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 px-4 py-3.5">
                <div>
                  <h3 className="text-[11px] font-semibold text-gray-900">Remind me 3 days before renewal</h3><p className="mt-1 text-[10px] text-gray-500">A heads-up before the next charge.</p></div><button type="button" role="switch" aria-checked={Boolean(subscription.reminderEnabled)} aria-label="Remind me 3 days before renewal" onClick={()=>runAction(()=>onToggleReminder(subscription.id),"Could not update reminder")} disabled={actionPending} style={{backgroundColor:subscription.reminderEnabled?'#2563EB':'#9CA3AF',width:'56px',height:'26px',padding:'3px',borderRadius:'9999px',border:'none',display:'inline-flex',alignItems:'center',position:'relative',cursor:'pointer',transition:'background-color 0.2s'}}><span style={{color:'#FFFFFF',fontSize:'10px',fontWeight:700,letterSpacing:'0.04em',width:'100%',textAlign:subscription.reminderEnabled?'left':'right',paddingLeft:subscription.reminderEnabled?'7px':'0px',paddingRight:subscription.reminderEnabled?'0px':'7px',userSelect:'none'}}>{subscription.reminderEnabled?'ON':'OFF'}</span><span style={{position:'absolute',top:'3px',left:subscription.reminderEnabled?'33px':'3px',width:'20px',height:'20px',borderRadius:'9999px',backgroundColor:'#FFFFFF',boxShadow:'0 1px 2px rgba(0,0,0,0.2)',transition:'left 0.2s'}} /></button></section>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-gray-900">Billing history</h3>
                    <p className="mt-1 text-[10px] text-gray-500">Your last three invoices.</p>
                  </div>
                  <span className="rounded-md bg-gray-100 px-2 py-1 text-[9px] font-medium text-gray-500">{currency}</span>
                </div>
                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                  {invoices.map((invoice, index) => (
                    <div className="flex items-center gap-3 px-3.5 py-3" key={invoice.id}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-[9px] font-semibold text-gray-500">{String(index + 1).padStart(2, "0")}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-gray-800">{formatDate(invoice.date)}</p>
                        <p className="mt-0.5 text-[9px] text-gray-400">Paid Â· Auto-pay active</p>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-800">{formatCurrency(invoice.amount, currency)}</span>
                      <button onClick={() => notifyReceipt(invoice)} className="rounded-md p-1.5 text-gray-400 transition hover:bg-indigo-50 hover:text-indigo-600" aria-label={`Download receipt for ${formatDate(invoice.date)}`}>
                        <Download size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <footer className="border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
              {actionError && <p className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] leading-4 text-rose-700" role="alert">{actionError}</p>}
              {confirmDelete ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <p className="text-[11px] font-semibold text-rose-800">Delete {subscription.name}?</p>
                  <p className="mt-1 text-[10px] text-rose-700">This will remove it from this workspace.</p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button className="h-8 rounded-md border border-rose-200 bg-white px-3 text-[10px] font-semibold text-gray-600 disabled:opacity-50" onClick={() => setConfirmDelete(false)} disabled={actionPending}>Keep subscription</button>
                    <button className="h-8 rounded-md bg-rose-600 px-3 text-[10px] font-semibold text-white hover:bg-rose-700 disabled:opacity-50" onClick={confirmRemoval} disabled={actionPending}>{actionPending ? "Deletingâ€¦" : "Delete"}</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <button
                    onClick={() => runAction(() => onToggleStatus(subscription.id), "Could not change status")}
                    disabled={actionPending}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {subscription.status === "Paused" ? <Play size={14} /> : <Pause size={14} />}
                    {subscription.status === "Paused" ? "Resume subscription" : "Pause subscription"}
                  </button>
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50" onClick={() => setConfirmDelete(true)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </footer>
          </>
        )}
      </aside>
      {toast && open && (
        <div className="pointer-events-none absolute bottom-5 right-5 z-10 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-[11px] font-medium text-gray-700 shadow-lg" role="status">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={12} /></span>
          {toast}
        </div>
      )}
    </div>
  );
}

