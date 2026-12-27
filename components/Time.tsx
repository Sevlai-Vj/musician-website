"use client";

import { useEffect, useState, type RefObject } from "react";
import { clock, type Song } from "@/lib/songs";

export function Time({ audioRef, song }: { audioRef: RefObject<HTMLAudioElement | null>; song: Song }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => setSeconds(Math.floor(audio.currentTime));
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("emptied", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("emptied", update);
    };
  }, [audioRef]);

  return (
    <p className="time">
      {clock(seconds)} / {clock(song.seconds)}
    </p>
  );
}
