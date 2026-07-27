import { LeaderboardEntry, ProgressState } from "../types";

const K_PROGRESS = "ayo-berhitung:progress:v2";
const K_BOARD = "ayo-berhitung:papan-juara:v2";

export const DEFAULT_PROGRESS: ProgressState = {
  stars: {},
  score: 0,
  player: null,
  settings: {
    sfx: true,
    voice: true,
    music: true,
  },
};

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(K_PROGRESS);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      stars: parsed.stars || {},
      score: parsed.score || 0,
      player: parsed.player || null,
      settings: {
        sfx: parsed.settings?.sfx !== false,
        voice: parsed.settings?.voice !== false,
        music: parsed.settings?.music !== false,
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: ProgressState): void {
  try {
    localStorage.setItem(K_PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(K_BOARD);
    if (!raw) return [];
    return JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    return [];
  }
}

export function saveLeaderboard(board: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(K_BOARD, JSON.stringify(board));
  } catch {
    // Ignore storage errors
  }
}

export function addLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const current = loadLeaderboard();
  current.push(entry);
  current.sort((a, b) => b.score - a.score);
  const top10 = current.slice(0, 10);
  saveLeaderboard(top10);
  return top10;
}
