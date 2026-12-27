import { years } from "@/lib/nona";
import type { Song } from "@/lib/songs";

export function SoFar({ colors }: { colors: Song }) {
  return (
    <section className="so-far" style={{ background: colors.ground }}>
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <h2 className="big" style={{ color: colors.letters }}>
        So far
      </h2>
      <ol>
        {years.map(([year, text]) => (
          <li key={year}>
            <strong style={{ color: colors.letters }}>{year}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
