import { useRef, type CSSProperties } from "react";
import type { Player } from "./usePlayer";

export function Volume({ player }: { player: Player }) {
  const { level, muted, adjustable, changeLevel, toggleMute } = player;
  const shown = muted ? 0 : level;
  const before = useRef(level);

  return (
    <div className="volume">
      <button aria-label={muted ? "Sound on" : "Sound off"} onClick={toggleMute}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="solid" d="M3 9v6h4l6 5V4L7 9z" />
          <path d={muted ? "M16.5 9l5.5 6M22 9l-5.5 6" : "M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"} />
        </svg>
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        aria-label="Volume"
        value={shown}
        className={adjustable ? "" : "invisible"}
        style={{ "--level": shown } as CSSProperties}
        onPointerDown={() => {
          before.current = level;
        }}
        onKeyDown={(event) => {
          if (!event.repeat) before.current = level;
        }}
        onChange={(event) => changeLevel(Number(event.target.value), before.current)}
      />
    </div>
  );
}
