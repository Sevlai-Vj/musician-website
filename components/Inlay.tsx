"use client";

import { useEffect, useRef, useState } from "react";
import { artist, songs } from "@/lib/songs";

const pictures = [
  "Nona Kast asleep on her feet, holding on to a tram strap",
  "Nona Kast eating spaghetti straight from the pot",
  "Nona Kast looking serious with a telephone receiver on her head",
  "Nona Kast with wet hair and swimming goggles, one eye shut",
  "Nona Kast smiling, her head resting on her hand",
];

type Props = { songIndex: number; previousIndex?: number; sizes: string; className?: string };

export function Inlay({ songIndex, previousIndex, sizes, className = "" }: Props) {
  const card = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const shown = previousIndex === undefined ? [songIndex] : songs.map((_, index) => index);

  useEffect(() => {
    if (!card.current) return;
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { rootMargin: "0px 0px -22% 0px" });
    watcher.observe(card.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <figure ref={card} className={`inlay ${seen ? "seen" : ""} ${className}`}>
      <div className="inlay-spine" aria-hidden="true">
        <span>{artist}</span>
        {songs[songIndex].stripes.map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
      </div>
      <div className="inlay-photo">
        {shown.map((index) => (
          <img
            key={index}
            src={`/images/nona-${index + 1}.webp`}
            srcSet={`/images/nona-${index + 1}-small.webp 600w, /images/nona-${index + 1}.webp 1200w`}
            sizes={sizes}
            alt={index === songIndex ? pictures[index] : ""}
            loading="lazy"
            className={index === songIndex ? "current" : index === previousIndex ? "previous" : ""}
            style={{ background: songs[index].ground }}
          />
        ))}
      </div>
    </figure>
  );
}
