import { ChevronDown } from "lucide-react";
import { CURRENCIES, getCurrencySymbol } from "../utils/format.js";

export default function CurrencySelector({ currency, onChange, compact = false, label = "Display currency" }) {
  const symbol = getCurrencySymbol(currency);
  const current = CURRENCIES.find((item) => item.code === currency);

  return (
    <label
      className={`relative inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white text-[11px] font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 ${
        compact ? "h-9 w-10 sm:w-[78px]" : "h-10 w-full"
      }`}
      title={`${current.name} (${symbol})`}
    >
      {compact ? (
        <>
          <span className="sm:hidden">{symbol}</span>
          <span className="hidden sm:inline">{currency}</span>
        </>
      ) : (
        <span>{currency} ({symbol})</span>
      )}
      <ChevronDown size={12} className="shrink-0 text-gray-400" aria-hidden="true" />
      <select
        aria-label={`${label}, currently ${current.name}`}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={currency}
        onChange={(event) => onChange(event.target.value)}
      >
        {CURRENCIES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.code} — {item.name} ({getCurrencySymbol(item.code)})
          </option>
        ))}
      </select>
    </label>
  );
}
