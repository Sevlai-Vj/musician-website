"use client";

import { useState, type PointerEventHandler } from "react";
import { email } from "@/lib/nona";
import type { Song } from "@/lib/songs";

type Props = {
  song: Song;
  songIndex: number;
  turning: Record<string, PointerEventHandler<HTMLElement>>;
  stillOnly: boolean;
};

export function Ending({ song, songIndex, turning, stillOnly }: Props) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied.");
    } catch {
      setMessage("Copying did not work. Please select the address by hand.");
    }
  }

  return (
    <footer className="ending">
      <span className="knot" />
      <span className="knot" />
      <div className="place">
        {stillOnly && <img className="still" src={`/cassette/${songIndex + 1}.webp`} alt="" />}
      </div>
      {!stillOnly && <div className="turn-area" {...turning} />}
      <div className="contact">
        <h2 className="big" style={{ color: song.letters }}>
          Write to her
        </h2>
        <p className="lead">For concerts, pianos that need help, and cake. She answers on Sundays, most Sundays.</p>
        <p className="address">{email}</p>
        <button className="play" onClick={copy}>
          Copy address
        </button>
        <p role="status" className="copied">
          {message}
        </p>
      </div>
      <p className="invented">
        Everything about Nona Kast is invented: her life, her rooms, her concerts and this address. The photos were made with AI. The music was written in code, with free recordings of real instruments.
      </p>
    </footer>
  );
}
