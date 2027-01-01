export const DEFAULT_CURRENCY = "GBP";

export const CURRENCIES = [
  { code: "GBP", name: "British pound", locale: "en-GB" },
  { code: "USD", name: "US dollar", locale: "en-US" },
  { code: "EUR", name: "Euro", locale: "en-IE" },
  { code: "INR", name: "Indian rupee", locale: "en-IN" },
  { code: "CAD", name: "Canadian dollar", locale: "en-CA" },
  { code: "AUD", name: "Australian dollar", locale: "en-AU" },
  { code: "JPY", name: "Japanese yen", locale: "en-JP" },
  { code: "AED", name: "UAE dirham", locale: "en-AE" },
  { code: "SGD", name: "Singapore dollar", locale: "en-SG" },
  { code: "NZD", name: "New Zealand dollar", locale: "en-NZ" },
  { code: "CHF", name: "Swiss franc", locale: "de-CH" },
  { code: "CNY", name: "Chinese yuan", locale: "zh-CN" },
  { code: "HKD", name: "Hong Kong dollar", locale: "en-HK" },
  { code: "BRL", name: "Brazilian real", locale: "pt-BR" },
  { code: "MXN", name: "Mexican peso", locale: "es-MX" },
  { code: "ZAR", name: "South African rand", locale: "en-ZA" },
  { code: "SEK", name: "Swedish krona", locale: "sv-SE" },
  { code: "NOK", name: "Norwegian krone", locale: "nb-NO" },
  { code: "DKK", name: "Danish krone", locale: "da-DK" },
  { code: "KRW", name: "South Korean won", locale: "ko-KR" },
  { code: "SAR", name: "Saudi riyal", locale: "en-SA" },
];

const currencySymbols = {
  CAD: "CA$",
  AUD: "A$",
  SGD: "S$",
  NZD: "NZ$",
  HKD: "HK$",
};

const currenciesByCode = new Map(CURRENCIES.map((currency) => [currency.code, currency]));

export function isCurrencyCode(value) {
  return currenciesByCode.has(value);
}

function getCurrency(value) {
  const currency = currenciesByCode.get(value);
  if (!currency) throw new RangeError(`Unsupported currency: ${value}`);
  return currency;
}

export function getCurrencySymbol(code = DEFAULT_CURRENCY) {
  const currency = getCurrency(code);
  if (currencySymbols[code]) return currencySymbols[code];
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: code,
  }).formatToParts(0).find((part) => part.type === "currency").value;
}

export function getCurrencyFractionDigits(code = DEFAULT_CURRENCY) {
  const currency = getCurrency(code);
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: code,
  }).resolvedOptions().maximumFractionDigits;
}

export function roundCurrencyAmount(value, code = DEFAULT_CURRENCY) {
  return Number(Number(value).toFixed(getCurrencyFractionDigits(code)));
}

export function formatCurrency(value, code = DEFAULT_CURRENCY) {
  const currency = getCurrency(code);
  const symbol = getCurrencySymbol(code);
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: code,
  }).formatToParts(value).map((part) => part.type === "currency" ? symbol : part.value).join("");
}

export function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatUserName(email) {
  const localPart = email?.split("@", 1)[0]?.trim();
  if (!localPart) return "there";

  const name = localPart
    .replace(/[._+-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");

  return name || "there";
}
