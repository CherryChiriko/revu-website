// Locale-aware formatting helpers. Never hand-format prices or numbers.
export const formatPrice = (amount, currency, locale) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);

export const formatNumber = (n, locale) => new Intl.NumberFormat(locale).format(n);

export const formatPercent = (ratio, locale) =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(ratio);
