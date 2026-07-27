export interface Settings {
  sfx: boolean;
  voice: boolean;
  music: boolean;
}

export interface PlayerProfile {
  name: string;
  face: string;
}

export interface ProgressState {
  stars: Record<number, number>; // stageIndex -> stars earned (1..3)
  score: number;
  player: PlayerProfile | null;
  settings: Settings;
}

export interface LeaderboardEntry {
  name: string;
  face: string;
  score: number;
  level: number;
  when: number;
}

export interface TierConfig {
  name: string;
  min: number;
  max: number;
  options: number;
  mixed: boolean;
}

export interface StageConfig {
  tier: number;
  tierName: string;
  min: number;
  max: number;
  options: number;
  mixed: boolean;
  rounds: number;
}

export interface ToyEntry {
  kind: ToyKind;
  target: boolean;
}

export interface ToyKind {
  name: string;
  id: string;
}

export interface ToyItemInstance {
  kind: ToyKind;
  target: boolean;
}

export type ScreenType = "title" | "map" | "play";
