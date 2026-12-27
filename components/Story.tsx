import { chapters } from "@/lib/nona";
import { songs, type Song } from "@/lib/songs";
import { Inlay } from "./Inlay";

export function Story({ song }: { song: Song }) {
  const others = songs.map((_, index) => index).filter((index) => songs[index] !== song);

  return (
    <section className="story" aria-label="Her story">
      {chapters.map(({ year, title, text }, index) => (
        <article key={year}>
          <span className="knot" />
          <span className="knot" />
          <span className="knot" />
          <Inlay songIndex={others[index]} sizes="(orientation: portrait) 70vw, 32vw" />
          <div>
            <p className="year" style={{ color: song.letters }}>
              {year}
            </p>
            <h2>{title}</h2>
            <p className="lead">{text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
