# REVU Launch & Profitability Plan (v2: based on the real app code)

_Marketing team: Growth, Content, Social and App Store Optimization. Revised 2026-12-11 after auditing `revu-app`. Competitor prices and the Google Play policy details need a final check before you act on them._

## 0. What the audit changed

| Finding in code | Impact | Fix |
|---|---|---|
| Android (Capacitor) app sells Pro/Lifetime through **Stripe Checkout** (`useUpgradeToPro.js`) | 🔴 **Launch blocker.** Google Play requires Play Billing for digital goods, so expect rejection or a takedown | Use **RevenueCat + Play Billing** on Android and keep Stripe on the web, routed by `Capacitor.isNativePlatform()`. Hide web prices in the Android build. Sync entitlements to Supabase |
| `supabase/functions/tts` calls Microsoft Edge's **unofficial** Read-aloud endpoint with a hardcoded token | 🔴 It can break at any time and may breach Microsoft's terms, so never sell anything built on it | Move to Azure or Google Cloud TTS. Cache each unique text+voice once in Supabase Storage, which costs about $0.0002 per card |
| Scheduling is **SM-2** (`utils/srs.js`), but the site says it "predicts exactly when you forget" | 🟠 The claim is false | Change the copy to "schedules reviews right before you're likely to forget". Then ship `ts-fsrs` **free for everyone** |
| An unreleased `'ai'` plan id is accepted by checkout | 🟠 Someone could buy a plan that doesn't exist | Remove it or guard it |
| Heatmap, analytics, XP, achievements, marketplace and audio are **already built** | 🟢 Stronger than the site suggests | Market them now. Move the *deeper* analytics behind Pro |
| hanzi-writer does stroke *tracing* plus a mistake count, not grading | 🟠 "Handwriting grading" would overclaim | Market it as "stroke practice with mistake tracking" |

## 1. Packaging & pricing (live in code, revised 2026-12-23)

Prices, limits and feature lists are defined once, in `revu-app/src/data/plans.js` (text: `plans.*` in its locale files). The website reads the same files.

| Tier | Price | Contents |
|---|---|---|
| **Free** | $0 | Unlimited self-made decks and cards, unlimited standard learning and reviews, full FSRS, 5 study modes, up to 5 new character cards/day (1 session) with unlimited character reviews, 200 imported cards/month (CSV, Excel and marketplace together), 1 Weak Cards session/week (up to 10 cards), stats, heatmap, streaks, XP |
| **Pro** | **$5.99/mo · $44.99/yr** (37% off) | Unlimited new characters, Weak Cards and imports; natural voice audio; extra themes, avatars, photo upload, deck covers |
| **Lifetime** | **$119** launch price | Everything in Pro, one payment. Raise it to about $149 once there are reviews |

**Not sold, because not built:** AI decks, handwriting grading, advanced analytics, HSK/JLPT coverage, unlimited first import. Add a feature to the plan list only when it ships.

**No cap on standard cards.** A review cap breaks FSRS timing, a new-card cap blocks the daily habit, and a total cap holds people's own work hostage. The import and character limits do the selling. 200 imports cover the whole official HSK 1 deck (150 cards).

**No "first 500" claim** until a real counter enforces it.

**Net per sale (about, before tax):** monthly $5.09 on Play (15%); annual $38.24; Lifetime $101.15. Stripe on the web keeps a little more. Check your own Play fee tier.

**Before selling at these prices:** create matching Stripe prices and update `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL` and `STRIPE_PRICE_LIFETIME`, then set the same prices on the Google Play products. The Android app shows Play's own localized prices, as Google requires.

**Next to test:** a 7-day trial on annual only.

## 2. 90-day build roadmap (revenue ÷ effort)

1. **Weeks 1–2:** RevenueCat + Play Billing, remove the `ai` plan, fix the SM-2 claim *(blockers)*
2. **Week 2:** replace edge-tts with cached Azure or Google TTS. Neural audio goes to Pro
3. **Week 3:** Pro analytics built from the existing page
4. **Week 3:** paywall moments on the day-7 streak (the daily character limit and the weekly Weak Cards session already have one). 7-day trial on annual
5. **Done:** Lifetime at $119, without a seat claim
6. **Weeks 4–5:** `ts-fsrs` swap and SM-2 data migration
7. **Weeks 5–6:** public, indexable marketplace deck pages (HSK 1–6, JLPT N5–N1). This is the free acquisition engine
8. **Weeks 6–8:** AI deck builder on the add-on, with server-side quotas
9. **Weeks 8–10:** referral program: give a month of Pro, get a month of Pro
10. **Weeks 10–12:** finish the French UI, Play listing A/B tests, offline audit

**Later (month 6+):** selling paid decks with a 70/30 split, and offline mode.

## 3. Messaging

**Positioning:** Anki-grade memory science in an app you want to open, built for Chinese & Japanese characters. Free stays generous.

**Pillars**
1. **Write it, don't just see it.** Stroke-order practice for hanzi and kanji.
2. **Zero-friction setup.** CSV/Excel import and a deck marketplace.
3. **Habits without guilt.** Streaks that freeze, XP, the heatmap.

**Hero:** "Flashcards for the language that actually sticks." with the subhead "Spaced repetition, stroke-order practice, and a streak that doesn't punish you. Free forever."

**Personas**
- **Anki switcher:** "Keep the algorithm, lose the 2008 UI."
- **HSK/JLPT student:** "Trace every stroke, walk into exam day ready."
- **Heritage learner:** "Five minutes a day, no guilt."

**Rules:** never trash Anki, and never claim AI, FSRS or "thousands of decks" before they exist.

## 4. Google Play listing (ASO)

- **Title:** `REVU Flashcards: Hanzi & Kanji`
- **Short description:** `Spaced repetition flashcards with stroke-order tracing for Chinese & Japanese.`
- **Keywords:** chinese/japanese flashcards, kanji, hanzi, stroke order, spaced repetition, srs, hsk, jlpt, learn chinese characters, kanji writing practice, flashcard maker, import csv flashcards, vocabulary trainer. "Anki alternative" goes in the description only
- **Screenshots, in order:**
  1. Stroke tracing
  2. Review with rating buttons
  3. Audio
  4. Weak Cards
  5. CSV mapping
  6. Marketplace ("HSK & JLPT decks", *not* "thousands")
  7. Frozen streak and heatmap
  8. XP and achievements
- **Feature graphic:** 学 being traced, with "REVU: Remember every character."
- **Promo video (30s):** the hook "Forgot that kanji again?", then tracing, review with audio, Excel import, the marketplace, the streak freezing, and the call to action
- **Review prompt:** use Play's In-App Review only after a good session at a 7-day streak, level 5, the first import or a 30-day streak. Never after a paywall
- **Closed test** (Play requires 12+ testers for 14 days on new personal accounts): recruit about 25 testers from Reddit and Discord, offer free Lifetime when they finish, and ship weekly builds. Then roll out to 20% → 50% → 100%, gated on 99.5%+ crash-free
- **Listing locales:** en first, then fr (the UI is partly done), then es/pt-BR, then de

## 5. Channels (about $0 budget, priority order)

| # | Channel | Tactic | 30-day KPI |
|---|---|---|---|
| 1 | Play Store search + SEO deck pages | ASO above. HSK/JLPT pages each with a real deck | 12 pages, 2k impressions |
| 2 | Reddit (r/ChineseLanguage, r/LearnJapanese, r/Anki) | Helpful comments daily, 1 value post/week, follow each sub's rules | 150 signups (UTM) |
| 3 | TikTok/Reels/Shorts | Stroke-tracing clips 3–4×/week | 300 link clicks |
| 4 | YouTube micro-creators | 10 pitches/week with a custom deck | 5 signed |
| 5 | Discord | Own server with deck drops and streak challenges | 25 weekly active members |
| 6 | Product Hunt + X | Build in public. **PH in days 61–90**, after onboarding is polished | Top 5 of the day |

**Affiliates:** 40% recurring for 12 months on Pro and 30% on Lifetime. Viewers get 20% off. Creators get free Lifetime.

**Ready launch copy:**
- **Product Hunt first comment:** "Anki felt like homework, Skritter cost too much just for characters…"
- **Reddit post:** "Tired of choosing between Anki (ugly) and Skritter (pricey), so I built a free alternative. Looking for honest feedback."
- **Video hooks:** "I learned 你好 wrong for 2 years." / "Duolingo's owl threatens you. This app freezes your streak instead."
- **Welcome emails:**
  1. "Your first deck is 60 seconds away"
  2. "Your hand remembers what your eyes forget"
  3. "Missed a day? We've got you"

## 6. Success metrics

**North Star:** Weekly Active Learners, meaning users with 3 or more sessions of 10+ cards in a week.
**Activation:** on day 1, 10 reviews plus 1 stroke session.

| KPI | 90-day target |
|---|---|
| Activation | 50% |
| D1 / D7 / D30 retention | 40% / 20% / 10% |
| Free→paid within 30 days | 3–4% |
| Trial→paid | ≥35% |
| Annual share of subscriptions | ≥60% |
| Monthly churn | <8% |
| Play store visit→install | ≥30% |
| Play rating | ≥4.5 from 100+ ratings |
| Crash-free users | ≥99.5% |
| Organic installs | 5–8k |

**Revenue targets**
- **Day 90:** about **$300–600 MRR**, plus $3–8k in Lifetime sales.
- **Month 12:** about **$2.5–5k MRR** (700–1,200 payers). That needs 60–100k cumulative installs (mostly SEO and Play search), D30 retention of at least 10%, FSRS shipped, clean Play Billing, and one repeatable video channel.
- $10k MRR by month 12 is upside that needs a viral or creator hit. Don't plan around it.
