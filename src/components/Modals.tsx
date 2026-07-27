import React, { useState } from "react";
import { LeaderboardEntry, PlayerProfile, Settings } from "../types";
import { AVATARS } from "../utils/gameConstants";

/* ================= RESULT MODAL ================= */
interface ResultModalProps {
  isOpen: boolean;
  missesTotal: number;
  scoreEarned: number;
  isLastStage: boolean;
  onRetry: () => void;
  onNext: () => void;
  onOpenBoard: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  missesTotal,
  scoreEarned,
  isLastStage,
  onRetry,
  onNext,
  onOpenBoard,
}) => {
  if (!isOpen) return null;

  const stars = missesTotal === 0 ? 3 : missesTotal <= 2 ? 2 : 1;

  const note =
    stars === 3
      ? "Tidak ada yang salah. Luar biasa!"
      : stars === 2
      ? "Bagus! Sedikit lagi bintang penuh."
      : "Kamu berhasil. Coba lagi untuk bintang lebih banyak.";

  return (
    <div className="scrim-backdrop on" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>{stars === 3 ? "Sempurna!" : "Level selesai!"}</h2>

        <div className="rstars" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`rstar ${i < stars ? "" : "off"}`}
              style={{ animationDelay: `${0.12 + i * 0.16}s` }}
            >
              {i < stars ? "⭐" : "☆"}
            </span>
          ))}
        </div>

        <p className="bigscore">+{scoreEarned} poin</p>
        <p>{note}</p>

        <div className="actions">
          <button className="jelly cream" onClick={onRetry}>
            Ulangi
          </button>
          <button className="jelly mint" onClick={onNext}>
            {isLastStage ? "Ke peta" : "Lanjut ›"}
          </button>
        </div>

        <div className="actions mt-2.5">
          <button className="jelly sky" onClick={onOpenBoard}>
            🏆 Papan juara
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================= PAUSE MODAL ================= */
interface PauseModalProps {
  isOpen: boolean;
  settings: Settings;
  onToggleSetting: (key: keyof Settings) => void;
  onResume: () => void;
  onQuitToMap: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  settings,
  onToggleSetting,
  onResume,
  onQuitToMap,
}) => {
  if (!isOpen) return null;

  return (
    <div className="scrim-backdrop on" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>Jeda</h2>
        <p>Ambil napas dulu, lanjut kapan saja.</p>

        <div className="flex flex-col gap-2 mb-3.5">
          <div className="toggle-row">
            <span>🔊 Suara</span>
            <button
              className="switch-btn"
              aria-pressed={settings.sfx}
              onClick={() => onToggleSetting("sfx")}
              aria-label="Suara"
            />
          </div>
          <div className="toggle-row">
            <span>🗣️ Narasi</span>
            <button
              className="switch-btn"
              aria-pressed={settings.voice}
              onClick={() => onToggleSetting("voice")}
              aria-label="Narasi"
            />
          </div>
          <div className="toggle-row">
            <span>🎵 Musik</span>
            <button
              className="switch-btn"
              aria-pressed={settings.music}
              onClick={() => onToggleSetting("music")}
              aria-label="Musik"
            />
          </div>
        </div>

        <div className="actions">
          <button className="jelly cream" onClick={onQuitToMap}>
            Ke peta
          </button>
          <button className="jelly mint" onClick={onResume}>
            Lanjut main
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================= SETTINGS MODAL ================= */
interface SettingsModalProps {
  isOpen: boolean;
  settings: Settings;
  onToggleSetting: (key: keyof Settings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onToggleSetting,
  onResetProgress,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="scrim-backdrop on" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>Pengaturan</h2>
        <p>Atur suara sesuai selera.</p>

        <div className="flex flex-col gap-2 mb-3.5">
          <div className="toggle-row">
            <span>🔊 Suara</span>
            <button
              className="switch-btn"
              aria-pressed={settings.sfx}
              onClick={() => onToggleSetting("sfx")}
              aria-label="Suara"
            />
          </div>
          <div className="toggle-row">
            <span>🗣️ Narasi</span>
            <button
              className="switch-btn"
              aria-pressed={settings.voice}
              onClick={() => onToggleSetting("voice")}
              aria-label="Narasi"
            />
          </div>
          <div className="toggle-row">
            <span>🎵 Musik</span>
            <button
              className="switch-btn"
              aria-pressed={settings.music}
              onClick={() => onToggleSetting("music")}
              aria-label="Musik"
            />
          </div>
        </div>

        <div className="actions">
          <button className="jelly cream" onClick={onResetProgress}>
            Hapus kemajuan
          </button>
          <button className="jelly mint" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================= NAME MODAL ================= */
interface NameModalProps {
  isOpen: boolean;
  initialPlayer: PlayerProfile | null;
  onSave: (name: string, face: string) => void;
}

export const NameModal: React.FC<NameModalProps> = ({
  isOpen,
  initialPlayer,
  onSave,
}) => {
  const [nameInput, setNameInput] = useState(initialPlayer?.name || "");
  const [chosenFace, setChosenFace] = useState(initialPlayer?.face || AVATARS[0]);

  if (!isOpen) return null;

  const handleSave = () => {
    const finalName = nameInput.trim() || "Anak Hebat";
    onSave(finalName, chosenFace);
  };

  return (
    <div className="scrim-backdrop on" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>Siapa namamu?</h2>
        <p>Nama ini dipakai di papan juara.</p>

        <input
          className="namefield"
          type="text"
          maxLength={12}
          placeholder="Namamu"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          autoComplete="off"
          aria-label="Nama"
        />

        <div className="flex flex-wrap justify-center gap-2 mb-3.5">
          {AVATARS.map((face) => (
            <button
              key={face}
              type="button"
              className="facebtn"
              aria-pressed={chosenFace === face ? "true" : "false"}
              onClick={() => setChosenFace(face)}
            >
              {face}
            </button>
          ))}
        </div>

        <div className="actions">
          <button className="jelly mint" onClick={handleSave}>
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================= LEADERBOARD BOTTOM SHEET ================= */
interface LeaderboardModalProps {
  isOpen: boolean;
  entries: LeaderboardEntry[];
  lastEntryTime?: number;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  entries,
  lastEntryTime,
  onClose,
}) => {
  if (!isOpen) return null;

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="scrim-backdrop on" role="dialog" aria-modal="true">
      <div className="sheet-bottom on">
        <div className="sheet-handle" />
        <h2 className="font-['Baloo_2'] font-extrabold m-0 mb-0.5 text-[clamp(1.2rem,5.4vw,1.6rem)] text-center">
          Papan Juara
        </h2>
        <p className="m-0 mb-3 text-center font-bold text-[var(--ink-soft)] text-[clamp(0.76rem,3vw,0.9rem)]">
          Sepuluh poin tertinggi
        </p>

        <div className="overflow-y-auto overscroll-contain flex flex-col gap-2 pb-3 max-h-[60vh]">
          {entries.length === 0 ? (
            <p className="text-center font-bold text-[var(--ink-soft)] py-4 m-0">
              Belum ada juara. Ayo main dulu!
            </p>
          ) : (
            entries.map((item, i) => {
              const isMe = lastEntryTime && item.when === lastEntryTime;

              return (
                <div key={item.when + i} className={`lbrow ${isMe ? "me" : ""}`}>
                  <span className="text-xl w-[1.4em] text-center font-bold">
                    {medals[i] || String(i + 1)}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-[var(--cream-2)] grid place-items-center text-lg shadow-[inset_0_0_0_2px_rgba(58,28,103,0.1)]">
                    {item.face || "🐣"}
                  </span>
                  <span className="flex-1 font-extrabold truncate">{item.name}</span>
                  <span className="text-xs font-bold opacity-70">Lv {item.level}</span>
                  <span className="font-['Baloo_2'] font-extrabold text-lg ml-2">
                    {item.score}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <button className="jelly mint mt-2" onClick={onClose}>
          Tutup
        </button>
      </div>
    </div>
  );
};
