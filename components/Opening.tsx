import type { PointerEventHandler } from "react";
import { artist } from "@/lib/songs";
import { Inlay } from "./Inlay";
import { PlayButton } from "./PlayButton";
import { Shelf } from "./Shelf";
import { Time } from "./Time";
import type { Player } from "./usePlayer";
import { Volume } from "./Volume";

type Props = {
  player: Player;
  turning: Record<string, PointerEventHandler<HTMLElement>>;
  ready: boolean;
  stillOnly: boolean;
};

export function Opening({ player, turning, ready, stillOnly }: Props) {
  const { audioRef, song, songIndex, previousIndex, problem } = player;
  const [first, last] = artist.split(" ");
  const hint = stillOnly ? (
    "Five songs on one cassette. Scroll to meet her."
  ) : (
    <>
      Turn the cassette<span className="wide"> with your finger or mouse</span>. Scroll to open it.
    </>
  );

  return (
    <header className={`opening ${stillOnly ? "h-svh" : "h-[200svh]"}`}>
      <div className="screen">
        <h1 className="name" style={{ color: song.letters }}>
          <span>{first}</span> <span>{last}</span>
        </h1>
        <div className={`first-photo ${ready || stillOnly ? "out" : ""}`}>
          <Inlay songIndex={songIndex} previousIndex={previousIndex} sizes="(orientation: portrait) 80px, 18vw" />
        </div>
        <div className="place">
          <img className="still" src={`/cassette/${songIndex + 1}.webp`} alt="" style={{ opacity: ready ? 0 : 1 }} />
        </div>
        {!stillOnly && <div className="turn-area" {...turning} />}

        <div className="player">
          <div>
            <h2 className="title">{song.title}</h2>
            <Time audioRef={audioRef} song={song} />
          </div>
          <div className="play-row">
            <PlayButton player={player} />
            <Volume player={player} />
          </div>
          <p className={`note ${problem ? "" : "hint"}`} role="status">
            {problem || hint}
          </p>
        </div>
        <Shelf player={player} />
      </div>
    </header>
  );
}
