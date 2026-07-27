import React, { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";
import { ScreenType, ProgressState, LeaderboardEntry, Settings, PlayerProfile } from "./types";
import {
  loadProgress,
  saveProgress,
  loadLeaderboard,
  addLeaderboardEntry,
} from "./utils/storage";
import { STAGES } from "./utils/gameConstants";
import { startMusic, stopMusic, wakeAudio, sfx } from "./utils/audio";
import { Background } from "./components/Background";
import { TitleScreen } from "./components/TitleScreen";
import { MapScreen } from "./components/MapScreen";
import { PlayScreen } from "./components/PlayScreen";
import {
  ResultModal,
  PauseModal,
  SettingsModal,
  NameModal,
  LeaderboardModal,
} from "./components/Modals";

export default function App() {
  const [screen, setScreen] = useState<ScreenType>("title");
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(loadLeaderboard);
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);

  // Modals visibility
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [isPauseOpen, setIsPauseOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNameOpen, setIsNameOpen] = useState(false);
  const [isBoardOpen, setIsBoardOpen] = useState(false);

  // Result metrics
  const [stageMisses, setStageMisses] = useState(0);
  const [stageScoreEarned, setStageScoreEarned] = useState(0);
  const [lastEntryTime, setLastEntryTime] = useState<number | undefined>(undefined);

  // Synchronize music audio state
  useEffect(() => {
    if (progress.settings.music) {
      startMusic(progress.settings);
    } else {
      stopMusic();
    }
  }, [progress.settings]);

  // Total stars helper
  const getTotalStars = useCallback(() => {
    let sum = 0;
    for (const key in progress.stars) {
      sum += progress.stars[key] || 0;
    }
    return sum;
  }, [progress.stars]);

  // Trigger Confetti helper
  const triggerConfetti = useCallback((power = 1) => {
    try {
      confetti({
        particleCount: Math.floor(40 * power),
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FF4A86", "#FFD24A", "#37DDAE", "#57CDF5", "#FFFFFF", "#B07CFF"],
      });
    } catch {
      // Fallback if canvas confetti fails
    }
  }, []);

  // Handler for saving progress state
  const updateProgress = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  // Handlers for Navigation & Modals
  const handleStartGame = () => {
    wakeAudio();
    sfx.tap(progress.settings);
    if (!progress.player) {
      setIsNameOpen(true);
    } else {
      setScreen("map");
    }
  };

  const handleSelectStage = (stageIndex: number) => {
    wakeAudio();
    sfx.tap(progress.settings);
    setCurrentStageIndex(stageIndex);
    setScreen("play");
  };

  const handleFinishStage = (missesTotal: number, scoreEarned: number) => {
    setStageMisses(missesTotal);
    setStageScoreEarned(scoreEarned);

    const starsEarned = missesTotal === 0 ? 3 : missesTotal <= 2 ? 2 : 1;
    const currentBestStars = progress.stars[currentStageIndex] || 0;
    const updatedStars = Math.max(currentBestStars, starsEarned);

    updateProgress((prev) => ({
      ...prev,
      stars: {
        ...prev.stars,
        [currentStageIndex]: updatedStars,
      },
      score: prev.score + scoreEarned,
    }));

    // Submit score to Leaderboard if player profile exists
    if (progress.player) {
      const entryTime = Date.now();
      const newEntry: LeaderboardEntry = {
        name: progress.player.name,
        face: progress.player.face,
        score: scoreEarned,
        level: currentStageIndex + 1,
        when: entryTime,
      };
      const updatedTop = addLeaderboardEntry(newEntry);
      setLeaderboard(updatedTop);
      setLastEntryTime(entryTime);
    }

    sfx.win(progress.settings);
    triggerConfetti(1.5);
    setIsResultOpen(true);
  };

  const handleSaveName = (name: string, face: string) => {
    const player: PlayerProfile = { name, face };
    updateProgress((prev) => ({ ...prev, player }));
    setIsNameOpen(false);
    if (screen === "title") {
      setScreen("map");
    }
  };

  const handleToggleSetting = (key: keyof Settings) => {
    updateProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [key]: !prev.settings[key],
      },
    }));
  };

  const handleResetProgress = () => {
    updateProgress((prev) => ({
      ...prev,
      stars: {},
      score: 0,
    }));
    sfx.no(progress.settings);
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <Background />

      <main className="relative w-full h-full z-10">
        <TitleScreen
          isActive={screen === "title"}
          totalStars={getTotalStars()}
          totalScore={progress.score}
          onPlay={handleStartGame}
          onOpenBoard={() => {
            sfx.tap(progress.settings);
            setIsBoardOpen(true);
          }}
          onOpenSettings={() => {
            sfx.tap(progress.settings);
            setIsSettingsOpen(true);
          }}
        />

        <MapScreen
          isActive={screen === "map"}
          totalStars={getTotalStars()}
          stageStars={progress.stars}
          onBack={() => {
            sfx.tap(progress.settings);
            setScreen("title");
          }}
          onOpenBoard={() => {
            sfx.tap(progress.settings);
            setIsBoardOpen(true);
          }}
          onSelectStage={handleSelectStage}
        />

        {screen === "play" && (
          <PlayScreen
            isActive={screen === "play"}
            stageIndex={currentStageIndex}
            stageConfig={STAGES[currentStageIndex]}
            totalStars={getTotalStars()}
            settings={progress.settings}
            onPause={() => {
              sfx.tap(progress.settings);
              setIsPauseOpen(true);
            }}
            onFinishStage={handleFinishStage}
            triggerConfetti={triggerConfetti}
          />
        )}
      </main>

      {/* Modals */}
      <ResultModal
        isOpen={isResultOpen}
        missesTotal={stageMisses}
        scoreEarned={stageScoreEarned}
        isLastStage={currentStageIndex >= STAGES.length - 1}
        onRetry={() => {
          sfx.tap(progress.settings);
          setIsResultOpen(false);
          // PlayScreen will re-mount/reset on currentStageIndex trigger
        }}
        onNext={() => {
          sfx.tap(progress.settings);
          setIsResultOpen(false);
          if (currentStageIndex >= STAGES.length - 1) {
            setScreen("map");
          } else {
            setCurrentStageIndex((prev) => prev + 1);
          }
        }}
        onOpenBoard={() => {
          sfx.tap(progress.settings);
          setIsBoardOpen(true);
        }}
      />

      <PauseModal
        isOpen={isPauseOpen}
        settings={progress.settings}
        onToggleSetting={handleToggleSetting}
        onResume={() => {
          sfx.tap(progress.settings);
          setIsPauseOpen(false);
        }}
        onQuitToMap={() => {
          sfx.tap(progress.settings);
          setIsPauseOpen(false);
          setScreen("map");
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={progress.settings}
        onToggleSetting={handleToggleSetting}
        onResetProgress={handleResetProgress}
        onClose={() => {
          sfx.tap(progress.settings);
          setIsSettingsOpen(false);
        }}
      />

      <NameModal
        isOpen={isNameOpen}
        initialPlayer={progress.player}
        onSave={handleSaveName}
      />

      <LeaderboardModal
        isOpen={isBoardOpen}
        entries={leaderboard}
        lastEntryTime={lastEntryTime}
        onClose={() => {
          sfx.tap(progress.settings);
          setIsBoardOpen(false);
        }}
      />
    </div>
  );
}
