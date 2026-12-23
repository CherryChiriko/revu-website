// Prices, limits and plan contents come from the app, so the two can't disagree.
// Edit ../revu-app/src/data/plans.js (numbers, feature lists) and its src/locales/*.json (plans.*).
// Amounts are numbers; they are formatted per locale with Intl (see lib/format.js).
// NOTE: prices are in USD. Switching currency per locale is a business decision
// (real EUR price points, Stripe price IDs), not a formatting one.
export {
  plans,
  PLAN_CURRENCY as CURRENCY,
  ANNUAL_SAVINGS,
  FREE_IMPORT_LIMIT,
} from "@app/data/plans";
