import type { ReactNode } from "react";
import type { Player } from "./usePlayer";

export function PlayButton({ player, children }: { player: Player; children?: ReactNode }) {
  return (
    <button className="play" onClick={player.toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={player.playing ? "M5 3h5v18H5zM14 3h5v18h-5z" : "M5 2.5v19L21 12z"} />
      </svg>
      {player.playing ? "Pause" : "Play"} {children}
    </button>
  );
}
