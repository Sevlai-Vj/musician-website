import { songs } from "@/lib/songs";
import { Inlay } from "./Inlay";
import { PlayButton } from "./PlayButton";
import { Shelf } from "./Shelf";
import type { Player } from "./usePlayer";

export function SongStory({ player }: { player: Player }) {
  const { songIndex, previousIndex, song } = player;

  return (
    <section className="song-story">
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <div className="stack">
        {songs.map(({ title, written, story, lyric }, index) => (
          <article key={title} className={index === songIndex ? "current" : ""}>
            <h2 className="big" style={{ color: song.letters }}>
              {title}
            </h2>
            <p className="lead">{story}</p>
            <blockquote>{lyric}</blockquote>
            <p>Written on {written}.</p>
          </article>
        ))}
        <div className="stack-play">
          <PlayButton player={player} />
          <p role="status">{player.problem}</p>
        </div>
      </div>
      <Inlay songIndex={songIndex} previousIndex={previousIndex} sizes="(orientation: portrait) 74vw, 30vw" />
      <Shelf player={player} className="row" />
    </section>
  );
}
