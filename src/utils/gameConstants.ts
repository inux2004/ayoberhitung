import { StageConfig, TierConfig } from "../types";

export const NUM_NAMES = [
  "nol",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh",
  "sebelas",
  "dua belas",
];

export const PRAISE_TEXTS = ["Betul!", "Hebat!", "Pintar!", "Keren!", "Bagus sekali!", "Mantap!"];
export const RETRY_TEXTS = ["Coba lagi ya", "Belum tepat, coba lagi", "Hampir!"];
export const AVATARS = ["🐣", "🐨", "🦊", "🦁", "🐙", "🐳", "🐝", "🦄"];

export const TIERS: TierConfig[] = [
  { name: "Mudah", min: 1, max: 5, options: 3, mixed: false },
  { name: "Sedang", min: 2, max: 8, options: 3, mixed: false },
  { name: "Seru", min: 3, max: 10, options: 4, mixed: false },
  { name: "Jago", min: 4, max: 10, options: 4, mixed: true },
];

export const PER_TIER = 3;
export const ROUNDS_PER_STAGE = 5;

export const STAGES: StageConfig[] = (() => {
  const list: StageConfig[] = [];
  TIERS.forEach((t, ti) => {
    for (let s = 0; s < PER_TIER; s++) {
      list.push({
        tier: ti,
        tierName: t.name,
        min: Math.min(t.min + s, 11),
        max: Math.min(t.max + s, 12),
        options: t.options,
        mixed: t.mixed,
        rounds: ROUNDS_PER_STAGE,
      });
    }
  });
  return list;
})();

export const MAX_STARS = STAGES.length * 3;
