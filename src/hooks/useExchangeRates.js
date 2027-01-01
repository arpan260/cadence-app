import { useEffect, useState } from "react";
import {
  EXCHANGE_RATE_CACHE_KEY,
  FALLBACK_RATE_DATA,
  fetchExchangeRates,
  loadCachedExchangeRates,
} from "../utils/exchangeRates.js";

function createInitialState() {
  const cached = loadCachedExchangeRates();
  if (cached.data) return { data: cached.data, source: "saved", warning: "" };
  return {
    data: FALLBACK_RATE_DATA,
    source: "built-in fallback",
    warning: cached.warning,
  };
}

export default function useExchangeRates(enabled) {
  const [state, setState] = useState(createInitialState);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;

    fetchExchangeRates().then((data) => {
      let warning = "";
      try {
        localStorage.setItem(EXCHANGE_RATE_CACHE_KEY, JSON.stringify(data));
      } catch (error) {
        warning = `Latest rates loaded but could not be cached for offline use: ${error.message || "Storage is unavailable."}`;
      }
      if (active) setState({ data, source: "live", warning });
    }).catch((error) => {
      if (!active) return;
      setState((current) => ({
        ...current,
        warning: `Live exchange rates are unavailable. Using ${current.source} rates from ${current.data.asOf}. ${error.message || "Check your connection."}`,
      }));
    });

    return () => { active = false; };
  }, [enabled]);

  return state;
}
