import { clock, songs } from "@/lib/songs";
import type { Player } from "./usePlayer";

export function Shelf({ player, className = "" }: { player: Player; className?: string }) {
  return (
    <nav className={`shelf ${className}`} aria-label="Songs">
      {songs.map((song, index) => (
        <button key={song.title} aria-current={index === player.songIndex} style={{ background: song.ground }} onClick={() => player.choose(index)}>
          <span className="number">{index + 1}</span>
          <span className="spine">{song.title}</span>
          <span className="length">{clock(song.seconds)}</span>
        </button>
      ))}
    </nav>
  );
}
