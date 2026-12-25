// FSRS-6 forgetting curve, with ts-fsrs's default decay (its last default weight, w20).
// Recall is exactly 90% when `days` equals the card's stability.
const DECAY = -0.1542;
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;

export const recallAfter = (days, stability) =>
  Math.pow(1 + (FACTOR * days) / stability, DECAY);
