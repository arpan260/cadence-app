import { CURRENCIES, isCurrencyCode } from "./format.js";

export const EXCHANGE_RATE_CACHE_KEY = "cadence_exchange_rates_v1";
export const EXCHANGE_RATE_API_URL = "https://open.er-api.com/v6/latest/EUR";

export const FALLBACK_RATE_DATA = {
  base: "EUR",
  asOf: "2027-01-01",
  rates: {
    EUR: 1,
    GBP: 0.833141,
    USD: 1.057219,
    INR: 98.915136,
    CAD: 1.526528,
    AUD: 1.633159,
    JPY: 172.044762,
    AED: 3.882609,
    SGD: 1.37721,
    NZD: 1.981576,
    CHF: 0.922004,
    CNY: 7.052809,
    HKD: 8.303432,
    BRL: 6.05177,
    MXN: 21.151112,
    ZAR: 19.072992,
    SEK: 11.22954,
    NOK: 10.59171,
    DKK: 7.475756,
    KRW: 1405.898923,
    SAR: 3.964542,
  },
};

function isCompleteRateData(data) {
  return data?.base === "EUR" &&
    typeof data.asOf === "string" &&
    !Number.isNaN(Date.parse(data.asOf)) &&
    CURRENCIES.every((currency) => Number.isFinite(data.rates?.[currency.code]) && data.rates[currency.code] > 0);
}

export function normalizeExchangeRateResponse(responseData) {
  if (responseData?.result !== "success" || responseData.base_code !== "EUR") {
    throw new Error("Exchange-rate provider returned an unsupported response.");
  }

  const updatedAt = Date.parse(responseData.time_last_update_utc);
  const data = {
    base: "EUR",
    asOf: Number.isFinite(updatedAt) ? new Date(updatedAt).toISOString().slice(0, 10) : "",
    rates: { EUR: 1, ...responseData.rates },
  };

  if (!isCompleteRateData(data)) {
    throw new Error("Exchange-rate provider did not return every supported currency.");
  }

  return data;
}

export async function fetchExchangeRates() {
  const response = await fetch(EXCHANGE_RATE_API_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`Exchange-rate request failed (HTTP ${response.status}).`);
  return normalizeExchangeRateResponse(await response.json());
}

export function loadCachedExchangeRates() {
  let raw;
  try {
    raw = localStorage.getItem(EXCHANGE_RATE_CACHE_KEY);
  } catch (error) {
    return {
      data: null,
      warning: `Exchange-rate cache is unavailable: ${error.message || "Browser storage is disabled."}`,
    };
  }
  if (!raw) return { data: null, warning: "" };

  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { data: null, warning: "The saved exchange-rate cache was unreadable." };
  }

  if (!isCompleteRateData(data)) {
    return { data: null, warning: "The saved exchange-rate cache was incomplete." };
  }

  return { data, warning: "" };
}

export function convertCurrencyAmount(amount, fromCurrency, toCurrency, rates) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) throw new TypeError("Amount must be a finite number.");
  if (!isCurrencyCode(fromCurrency) || !isCurrencyCode(toCurrency)) {
    throw new RangeError("Cannot convert an unsupported currency.");
  }
  if (fromCurrency === toCurrency) return numericAmount;

  const fromRate = rates?.[fromCurrency];
  const toRate = rates?.[toCurrency];
  if (!Number.isFinite(fromRate) || fromRate <= 0 || !Number.isFinite(toRate) || toRate <= 0) {
    throw new RangeError(`Exchange rates are unavailable for ${fromCurrency} to ${toCurrency}.`);
  }

  return numericAmount * (toRate / fromRate);
}
