import type { Song } from "@/lib/songs";

export function About({ song }: { song: Song }) {
  return (
    <section className="about">
      <span className="knot" />
      <span className="knot" />
      <div className="portrait">
        <blockquote className="big" style={{ color: song.letters }}>
          You can’t skip on a cassette. You sit there and find out that the quiet bit was the good bit.
        </blockquote>
        <img
          src="/images/nona-cutout.webp"
          srcSet="/images/nona-cutout-small.webp 600w, /images/nona-cutout.webp 1045w"
          sizes="(orientation: portrait) 92vw, 44vw"
          width={1045}
          height={1400}
          alt="Nona Kast from the waist up"
          loading="lazy"
        />
        <div className="who">
          <h2>She tunes pianos by day and plays them at night</h2>
          <p className="lead">
            Nona Kast lives in Rostock, in two rooms above a shop for fishing supplies. She writes at the piano and records on cassette, one take if possible, three at most. After that, she says, she starts to perform.
          </p>
          <p className="lead">
            She sings quietly because of the neighbours. It turned out that people lean forward when they cannot hear everything, so she kept it. The versions on this page are without her voice. For the words you have to come to a concert.
          </p>
        </div>
      </div>
    </section>
  );
}
