"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { songs } from "@/lib/songs";
import { About } from "./About";
import type { Fonts } from "./Cassette";
import { Concerts } from "./Concerts";
import { Ending } from "./Ending";
import { Facts } from "./Facts";
import { Instruments } from "./Instruments";
import { Opening } from "./Opening";
import { PlayButton } from "./PlayButton";
import { SoFar } from "./SoFar";
import { SongStory } from "./SongStory";
import { Story } from "./Story";
import { usePlayer } from "./usePlayer";
import { useTurning } from "./useTurning";

const Stage = dynamic(() => import("./Stage"), { ssr: false });
const lessMotion = "(prefers-reduced-motion: reduce)";

function watchMotion(onChange: () => void) {
  const query = matchMedia(lessMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function Site() {
  const player = usePlayer();
  const { turnRef, handlers } = useTurning();
  const mainRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const [ready, setReady] = useState(false);
  const [stillOnly, setStillOnly] = useState(false);
  const calm = useSyncExternalStore(watchMotion, () => matchMedia(lessMotion).matches, () => false);
  const { song, songIndex, started } = player;

  const neighbour = (steps: number) => songs[(songIndex + steps) % songs.length];

  useEffect(() => {
    const style = getComputedStyle(document.body);
    const display = style.getPropertyValue("--font-dela");
    const text = style.getPropertyValue("--font-anybody");
    Promise.allSettled([document.fonts.load(`20px ${display}`), document.fonts.load(`600 20px ${text}`)]).then(() => {
      if (document.createElement("canvas").getContext("webgl2")) setFonts({ display, text });
      else setStillOnly(true);
    });
  }, []);

  const showLive = useCallback(() => setReady(true), []);
  const showStill = useCallback(() => {
    setFonts(null);
    setReady(false);
    setStillOnly(true);
  }, []);

  return (
    <main ref={mainRef} style={{ background: song.ground }}>
      <meta name="theme-color" content={song.ground} />
      <audio src="/audio/song-1.mp3" {...player.audioProps} />
      {player.history.map((entry) => (
        <div key={entry.id} className="ground" style={{ background: songs[entry.songIndex].ground }} />
      ))}
      <Opening player={player} turning={handlers} ready={ready} stillOnly={stillOnly} />
      <SongStory player={player} />
      <div>
        <Story song={song} />
        <About song={song} />
        <SoFar colors={neighbour(1)} />
        <Instruments colors={neighbour(2)} />
        <Facts colors={neighbour(3)} />
        <Concerts song={song} />
        {started && (
          <div className="follow">
            <PlayButton player={player}>{song.title}</PlayButton>
          </div>
        )}
      </div>
      <Ending song={song} songIndex={songIndex} turning={handlers} stillOnly={stillOnly} />
      {fonts && (
        <div ref={stageRef} className="stage" style={{ opacity: ready ? 1 : 0 }}>
          <Stage
            songIndex={songIndex}
            audioRef={player.audioRef}
            mainRef={mainRef}
            stageRef={stageRef}
            turnRef={turnRef}
            fonts={fonts}
            calm={calm}
            onReady={showLive}
            onLost={showStill}
          />
        </div>
      )}
    </main>
  );
}
