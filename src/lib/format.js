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

// A length of time in the largest unit that stays readable: 14 days, 6 months, 1.6 years.
export const formatDays = (days, locale) => {
  const [value, unit, digits] =
    days < 60
      ? [days, "day", 0]
      : days < 365
        ? [days / 30.4, "month", 0]
        : [days / 365, "year", 1];
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: "long",
    maximumFractionDigits: digits,
  }).format(value);
};
