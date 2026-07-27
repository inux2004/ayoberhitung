import React, { useEffect, useState, useCallback, useRef } from "react";
import { StageConfig, ToyItemInstance } from "../types";
import { KINDS, KindDef } from "../utils/toyModels";
import { NUM_NAMES, PRAISE_TEXTS, RETRY_TEXTS } from "../utils/gameConstants";
import { ThreeBoard, addBadgeToToyGroup, ToyUserData } from "./ThreeBoard";
import { sfx, speakText, buzz } from "../utils/audio";
import { Settings } from "../types";

interface PlayScreenProps {
  isActive: boolean;
  stageIndex: number;
  stageConfig: StageConfig;
  totalStars: number;
  settings: Settings;
  onPause: () => void;
  onFinishStage: (missesTotal: number, scoreEarned: number) => void;
  triggerConfetti: (power?: number) => void;
}

export const PlayScreen: React.FC<PlayScreenProps> = ({
  isActive,
  stageIndex,
  stageConfig,
  totalStars,
  settings,
  onPause,
  onFinishStage,
  triggerConfetti,
}) => {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [missesTotal, setMissesTotal] = useState(0);
  const [roundMisses, setRoundMisses] = useState(0);
  const [targetAnswer, setTargetAnswer] = useState(0);
  const [currentKind, setCurrentKind] = useState<KindDef>(KINDS[0]);
  const [toyItems, setToyItems] = useState<ToyItemInstance[]>([]);
  const [options, setOptions] = useState<number[]>([]);
  const [tappedCount, setTappedCount] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [shakeBoard, setShakeBoard] = useState(false);
  const [flashOverlay, setFlashOverlay] = useState(false);
  const [goodOption, setGoodOption] = useState<number | null>(null);
  const [badOption, setBadOption] = useState<number | null>(null);
  const [tapCueGone, setTapCueGone] = useState(false);

  const lastKindRef = useRef<KindDef | null>(null);
  const timersRef = useRef<number[]>([]);

  const addTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  // Helper for generating non-duplicate next kind
  const getNextKind = useCallback((avoid?: KindDef) => {
    const choices = KINDS.filter((k) => k !== lastKindRef.current && k !== avoid);
    const selected = choices[Math.floor(Math.random() * choices.length)];
    lastKindRef.current = selected;
    return selected;
  }, []);

  // Helper to construct multiple choice numbers
  const generateOptions = useCallback((answer: number, cfg: StageConfig) => {
    const picks = [answer];
    const near: number[] = [];
    for (let d = 1; d <= 4; d++) {
      if (answer - d >= 1) near.push(answer - d);
      if (answer + d <= Math.max(cfg.max, answer + 1)) near.push(answer + d);
    }
    while (picks.length < cfg.options && near.length > 0) {
      const span = Math.min(4, near.length);
      const n = near.splice(Math.floor(Math.random() * span), 1)[0];
      if (!picks.includes(n)) picks.push(n);
    }
    return picks.sort((a, b) => a - b);
  }, []);

  // Initialize or start new round
  const startNewRound = useCallback(
    (nextRoundNum: number) => {
      clearTimers();
      const kind = getNextKind();
      setCurrentKind(kind);

      const ans = stageConfig.min + Math.floor(Math.random() * (stageConfig.max - stageConfig.min + 1));
      setTargetAnswer(ans);
      setTappedCount(0);
      setRoundMisses(0);
      setIsLocked(false);
      setGoodOption(null);
      setBadOption(null);
      setTapCueGone(false);

      const list: ToyItemInstance[] = [];
      for (let i = 0; i < ans; i++) {
        list.push({ kind, target: true });
      }

      if (stageConfig.mixed) {
        const otherKind = getNextKind(kind);
        lastKindRef.current = kind;
        const extraCount = Math.min(1 + Math.floor(Math.random() * 3), 15 - ans);
        for (let i = 0; i < extraCount; i++) {
          list.push({ kind: otherKind, target: false });
        }
        // Shuffle list
        for (let i = list.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = list[i];
          list[i] = list[j];
          list[j] = tmp;
        }
      }

      setToyItems(list);
      setOptions(generateOptions(ans, stageConfig));

      const questionText = `Ada berapa ${kind.name}?`;
      speakText(questionText, settings);
    },
    [stageConfig, getNextKind, generateOptions, settings]
  );

  // When stage starts or changes
  useEffect(() => {
    if (!isActive) return;
    setRound(0);
    setScore(0);
    setMissesTotal(0);
    lastKindRef.current = null;
    startNewRound(0);

    return () => clearTimers();
  }, [isActive, stageIndex, stageConfig, startNewRound]);

  const handleTapToy = (toyIndex: number, userData: ToyUserData) => {
    if (isLocked) return;

    if (!userData.target) {
      sfx.nope(settings);
      buzz(30);
      speakText(`Itu bukan ${currentKind.name}`, settings);
      return;
    }

    if (userData.counted) return;

    userData.counted = true;
    const newCount = tappedCount + 1;
    setTappedCount(newCount);
    setTapCueGone(true);

    sfx.count(newCount - 1, settings);
    buzz(10);
    speakText(NUM_NAMES[newCount] || String(newCount), settings, { rate: 0.95 });
  };

  const handleRepeatQuestion = () => {
    speakText(`Ada berapa ${currentKind.name}?`, settings);
  };

  const handleSelectOption = (num: number) => {
    if (isLocked) return;

    if (num !== targetAnswer) {
      setRoundMisses((m) => m + 1);
      setMissesTotal((m) => m + 1);
      setBadOption(num);
      addTimer(() => setBadOption(null), 400);

      setShakeBoard(true);
      setFlashOverlay(true);
      addTimer(() => setShakeBoard(false), 380);
      addTimer(() => setFlashOverlay(false), 200);

      sfx.no(settings);
      buzz([25, 60, 25]);
      const retryText = RETRY_TEXTS[Math.floor(Math.random() * RETRY_TEXTS.length)];
      speakText(retryText, settings);
      return;
    }

    // Correct Answer!
    setIsLocked(true);
    setGoodOption(num);

    const clean = roundMisses === 0;
    const gainedScore = (clean ? 20 : roundMisses === 1 ? 15 : 10) * (stageConfig.tier + 1);
    const newScore = score + gainedScore;
    setScore(newScore);

    sfx.yes(settings);
    buzz([12, 40, 12]);
    triggerConfetti(0.9);

    const word = NUM_NAMES[targetAnswer] || String(targetAnswer);
    const praiseText = PRAISE_TEXTS[Math.floor(Math.random() * PRAISE_TEXTS.length)];
    speakText(`${praiseText} Ada ${word} ${currentKind.name}.`, settings);

    addTimer(() => {
      const nextRound = round + 1;
      if (nextRound >= stageConfig.rounds) {
        onFinishStage(missesTotal, newScore);
      } else {
        setRound(nextRound);
        startNewRound(nextRound);
      }
    }, 3200);
  };

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 flex flex-col gap-[clamp(8px,1.6vh,14px)] p-3 z-10">
      {/* HUD Bar */}
      <div className="flex items-center gap-2.5 flex-none">
        <button className="jelly icon-btn" onClick={onPause} aria-label="Jeda">
          ⏸
        </button>

        <div className="flex-1 min-w-0 flex flex-col items-center gap-1">
          <div className="font-['Baloo_2'] font-extrabold text-[clamp(0.8rem,3.2vw,0.98rem)] text-white shadow-[0_2px_0_rgba(42,19,80,0.5)] truncate">
            Level {stageIndex + 1} · {stageConfig.tierName}
          </div>

          <div className="flex gap-1 w-full max-w-[230px]">
            {Array.from({ length: stageConfig.rounds }).map((_, i) => (
              <div key={i} className={`seg ${i < round ? "fill" : ""}`} />
            ))}
          </div>
        </div>

        <span className="pill-stat">⭐ {totalStars}</span>
      </div>

      {/* 3D Board */}
      <ThreeBoard
        toyItems={toyItems}
        onTapToy={handleTapToy}
        shakeBoard={shakeBoard}
        flashOverlay={flashOverlay}
      />

      {/* Play Controls & Ask Section */}
      <div className="flex flex-col gap-[clamp(8px,1.6vh,14px)] flex-none">
        <div className="flex items-center justify-center gap-2">
          <h2 className="ask-banner">
            Ada berapa <em>{currentKind.name}</em>?
            {stageConfig.mixed && (
              <span className="hush"> hitung {currentKind.name} saja</span>
            )}
          </h2>
          <button
            className="jelly icon-btn sky"
            onClick={handleRepeatQuestion}
            aria-label="Ulangi pertanyaan"
          >
            🔊
          </button>
        </div>

        {/* Number Choice Tiles */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(clamp(64px,18vw,110px),1fr))] gap-[clamp(7px,2.4vw,14px)]">
          {options.map((num) => {
            const isGood = goodOption === num;
            const isBad = badOption === num;

            return (
              <button
                key={num}
                type="button"
                disabled={isLocked}
                className={`jelly tile-btn ${isGood ? "good" : ""} ${isBad ? "bad" : ""}`}
                onClick={() => handleSelectOption(num)}
                aria-label={NUM_NAMES[num] || String(num)}
              >
                <span className="n">{num}</span>
                <div className="pips">
                  {Array.from({ length: num }).map((_, p) => (
                    <div key={p} className="pip" />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center font-bold text-[clamp(0.62rem,2.3vw,0.74rem)] text-white/55 m-0">
          Untuk orang tua: ketuk setiap benda untuk menghitung, lalu pilih angkanya.
        </p>
      </div>
    </div>
  );
};
