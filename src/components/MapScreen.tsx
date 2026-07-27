import React, { useEffect, useRef } from "react";
import { STAGES } from "../utils/gameConstants";

interface MapScreenProps {
  isActive: boolean;
  totalStars: number;
  stageStars: Record<number, number>;
  onBack: () => void;
  onOpenBoard: () => void;
  onSelectStage: (stageIndex: number) => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  isActive,
  totalStars,
  stageStars,
  onBack,
  onOpenBoard,
  onSelectStage,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);

  const isUnlocked = (index: number) => {
    return index === 0 || (stageStars[index - 1] || 0) > 0;
  };

  useEffect(() => {
    if (isActive && mapRef.current) {
      setTimeout(() => {
        let activeIdx = 0;
        for (let i = 0; i < STAGES.length; i++) {
          if (isUnlocked(i)) activeIdx = i;
        }
        const nodes = mapRef.current?.querySelectorAll(".nodewrap");
        if (nodes && nodes[activeIdx]) {
          nodes[activeIdx].scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }, 50);
    }
  }, [isActive, stageStars]);

  if (!isActive) return null;

  let lastTier = -1;

  return (
    <div className="absolute inset-0 flex flex-col gap-2.5 p-3 z-10">
      <div className="flex items-center gap-2.5 flex-none">
        <button className="jelly icon-btn" onClick={onBack} aria-label="Kembali">
          ‹
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-['Baloo_2'] font-extrabold m-0 text-[clamp(1.05rem,4.6vw,1.4rem)] text-white shadow-[0_3px_0_rgba(42,19,80,0.5)] truncate">
            Pilih Level
          </h2>
        </div>
        <span className="pill-stat">⭐ {totalStars}</span>
        <button className="jelly icon-btn sky" onClick={onOpenBoard} aria-label="Papan juara">
          🏆
        </button>
      </div>

      <div
        ref={mapRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 pb-8 flex flex-col items-center gap-[clamp(10px,2.6vh,20px)] mask-gradient"
      >
        {STAGES.map((st, i) => {
          const showChapterHeader = st.tier !== lastTier;
          if (showChapterHeader) {
            lastTier = st.tier;
          }

          const open = isUnlocked(i);
          const stars = stageStars[i] || 0;
          const xOffset = (Math.sin(i * 1.05) * 52).toFixed(1);

          return (
            <React.Fragment key={i}>
              {showChapterHeader && (
                <div className="chapter-badge">
                  Bagian {st.tier + 1} · {st.tierName}
                </div>
              )}

              <div
                className="nodewrap flex flex-col items-center gap-1"
                style={{ transform: `translateX(${xOffset}px)` }}
              >
                <div className="nodestars">{stars ? "⭐".repeat(stars) : ""}</div>

                <button
                  type="button"
                  className={`jelly node-btn ${!open ? "locked" : stars ? "done" : ""} ${
                    open && !stars ? "now" : ""
                  }`}
                  disabled={!open}
                  onClick={() => onSelectStage(i)}
                  aria-label={
                    open
                      ? `Main level ${i + 1} ${st.tierName}`
                      : `Level ${i + 1} terkunci`
                  }
                >
                  {open ? String(i + 1) : "🔒"}
                </button>

                <div className="nodelabel">
                  {open ? `angka ${st.min}–${st.max}` : "terkunci"}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
