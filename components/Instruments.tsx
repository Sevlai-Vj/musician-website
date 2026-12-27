import type { CSSProperties } from "react";
import { instruments } from "@/lib/nona";
import { songs, type Song } from "@/lib/songs";

export function Instruments({ colors }: { colors: Song }) {
  return (
    <section className="instruments" style={{ background: colors.ground }}>
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <h2 className="big" style={{ color: colors.letters }}>
        What she plays
      </h2>
      <ol>
        {instruments.map(([name, text], index) => (
          <li key={name} style={{ "--place": index } as CSSProperties}>
            <h3>{name}</h3>
            <strong aria-hidden="true">{index + 1}</strong>
            <p>{text}</p>
            <div className="stripes">
              {songs[index].stripes.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
