import { Settings } from "../types";

let actx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicGain: GainNode | null = null;

function getContext(): AudioContext | null {
  if (actx) return actx;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  actx = new C();
  masterGain = actx.createGain();
  masterGain.gain.value = 0.9;
  masterGain.connect(actx.destination);

  musicGain = actx.createGain();
  musicGain.gain.value = 0.0;
  musicGain.connect(masterGain);
  return actx;
}

export function wakeAudio() {
  const c = getContext();
  if (c && c.state === "suspended") {
    c.resume().catch(() => {});
  }
  return c;
}

export function playTone(freq: number, when: number, dur: number, gainVal: number, type: OscillatorType = "triangle", settings?: Settings) {
  if (settings && !settings.sfx) return;
  const c = getContext();
  if (!c) return;
  wakeAudio();

  const t = c.currentTime + (when || 0);
  const osc = c.createOscillator();
  const amp = c.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);

  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gainVal || 0.18, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.22));

  if (masterGain) {
    osc.connect(amp).connect(masterGain);
  }
  osc.start(t);
  osc.stop(t + (dur || 0.22) + 0.05);
}

export const sfx = {
  count: (i: number, settings?: Settings) => {
    playTone(392 * Math.pow(1.09, i), 0, 0.2, 0.16, "triangle", settings);
  },
  yes: (settings?: Settings) => {
    playTone(523, 0, 0.16, 0.18, "triangle", settings);
    playTone(659, 0.1, 0.16, 0.18, "triangle", settings);
    playTone(784, 0.2, 0.16, 0.18, "triangle", settings);
    playTone(1046, 0.3, 0.34, 0.18, "triangle", settings);
  },
  no: (settings?: Settings) => {
    playTone(330, 0, 0.16, 0.12, "triangle", settings);
    playTone(262, 0.13, 0.24, 0.12, "triangle", settings);
  },
  nope: (settings?: Settings) => {
    playTone(220, 0, 0.14, 0.1, "sine", settings);
  },
  tap: (settings?: Settings) => {
    playTone(880, 0, 0.06, 0.08, "sine", settings);
  },
  star: (i: number, settings?: Settings) => {
    playTone(700 + i * 260, 0, 0.3, 0.16, "triangle", settings);
  },
  win: (settings?: Settings) => {
    playTone(523, 0, 0.14, 0.18, "triangle", settings);
    playTone(659, 0.12, 0.14, 0.18, "triangle", settings);
    playTone(784, 0.24, 0.14, 0.18, "triangle", settings);
    playTone(1046, 0.36, 0.5, 0.2, "triangle", settings);
  }
};

/* --- Background Synth Music --- */
let musicTimer: number | null = null;
let musicStep = 0;
let nextNoteAt = 0;

const SCALE = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
const BASS = [130.81, 174.61, 196.00, 146.83];

function voiceAt(freq: number, t: number, dur: number, gainVal: number, type: OscillatorType) {
  if (!actx || !musicGain) return;
  const osc = actx.createOscillator();
  const amp = actx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);

  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gainVal, t + 0.06);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(amp).connect(musicGain);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function scheduleMusicNotes() {
  if (!actx) return;
  const ahead = actx.currentTime + 0.7;
  while (nextNoteAt < ahead) {
    const idx = [0, 2, 4, 5, 4, 2, 3, 1][musicStep % 8];
    voiceAt(SCALE[idx], nextNoteAt, 0.9, 0.05, "sine");
    if (musicStep % 4 === 0) {
      voiceAt(BASS[(musicStep / 4) % 4], nextNoteAt, 1.6, 0.04, "triangle");
    }
    nextNoteAt += 0.42;
    musicStep++;
  }
}

export function startMusic(settings: Settings) {
  if (!settings.music) return;
  const c = wakeAudio();
  if (!c || musicTimer) return;
  if (!musicGain) return;

  nextNoteAt = c.currentTime + 0.1;
  musicGain.gain.cancelScheduledValues(c.currentTime);
  musicGain.gain.setValueAtTime(musicGain.gain.value, c.currentTime);
  musicGain.gain.linearRampToValueAtTime(0.8, c.currentTime + 1.2);

  scheduleMusicNotes();
  musicTimer = window.setInterval(scheduleMusicNotes, 250);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (actx && musicGain) {
    musicGain.gain.cancelScheduledValues(actx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, actx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0, actx.currentTime + 0.4);
  }
}

/* --- Voice Narration --- */
let selectedVoice: SpeechSynthesisVoice | null = null;

function pickIndonesianVoice() {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices() || [];
  selectedVoice =
    voices.find((v) => /^id/i.test(v.lang || "")) ||
    voices.find((v) => /indonesia/i.test(v.name || "")) ||
    voices.find((v) => /^ms/i.test(v.lang || "")) ||
    null;
}

if ("speechSynthesis" in window) {
  pickIndonesianVoice();
  window.speechSynthesis.onvoiceschanged = pickIndonesianVoice;
}

export function speakText(text: string, settings: Settings, opts?: { queue?: boolean; rate?: number; pitch?: number }) {
  if (!settings.voice || !("speechSynthesis" in window)) return;

  opts = opts || {};
  if (!opts.queue) {
    window.speechSynthesis.cancel();
  }

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  u.rate = opts.rate || 0.92;
  u.pitch = opts.pitch || 1.2;
  if (selectedVoice) u.voice = selectedVoice;

  window.speechSynthesis.speak(u);
}

export function hushVoice() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/* --- Vibration --- */
const canBuzz = typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function buzz(pattern: number | number[]) {
  if (canBuzz && typeof navigator !== "undefined" && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore if unallowed
    }
  }
}
