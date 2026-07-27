import React from "react";
import { MAX_STARS } from "../utils/gameConstants";

interface TitleScreenProps {
  isActive: boolean;
  totalStars: number;
  totalScore: number;
  onPlay: () => void;
  onOpenBoard: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  isActive,
  totalStars,
  totalScore,
  onPlay,
  onOpenBoard,
  onOpenSettings,
}) => {
  if (!isActive) return null;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(10px,3vh,26px)] p-4 z-10">
      <h1 className="logo-title">
        Ayo<b>Berhitung</b>
      </h1>
      <p className="m-0 font-bold text-center text-white/80 text-[clamp(0.85rem,3.4vw,1.05rem)]">
        Ketuk bendanya, hitung bersama!
      </p>

      <div className="flex gap-[clamp(8px,3vw,16px)] my-[clamp(4px,2vh,14px)]" aria-hidden="true">
        <div className="numball" style={{ animationDelay: "0s" }}>
          1
        </div>
        <div className="numball" style={{ animationDelay: "0.15s" }}>
          2
        </div>
        <div className="numball" style={{ animationDelay: "0.3s" }}>
          3
        </div>
      </div>

      <button className="jelly cta-btn" onClick={onPlay}>
        MAIN
      </button>

      <div className="flex gap-2.5 items-center">
        <button
          className="jelly icon-btn sky"
          onClick={onOpenBoard}
          aria-label="Papan juara"
        >
          🏆
        </button>
        <button
          className="jelly icon-btn sky"
          onClick={onOpenSettings}
          aria-label="Pengaturan"
        >
          ⚙️
        </button>
      </div>

      <div className="flex gap-2 justify-center flex-wrap m-0">
        <span className="pill-stat">
          <span className="lbl">Bintang</span> ⭐ {totalStars}/{MAX_STARS}
        </span>
        <span className="pill-stat">
          <span className="lbl">Poin</span> {totalScore}
        </span>
      </div>
    </div>
  );
};
