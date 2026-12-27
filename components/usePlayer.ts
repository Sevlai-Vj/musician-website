"use client";

import { useEffect, useRef, useState } from "react";
import { songs } from "@/lib/songs";

const levelKey = "nona-kast-volume";

function savedLevel() {
  try {
    const saved = Number(localStorage.getItem(levelKey));
    return saved > 0 && saved <= 1 ? saved : 0.7;
  } catch {
    return 0.7;
  }
}

function saveLevel(level: number) {
  try {
    localStorage.setItem(levelKey, String(level));
  } catch {}
}

export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [history, setHistory] = useState([{ id: 0, songIndex: 0 }]);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [problem, setProblem] = useState("");
  const [level, setLevel] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [adjustable, setAdjustable] = useState(false);
  const { id, songIndex } = history[history.length - 1];
  const previousIndex = history[Math.max(0, history.length - 2)].songIndex;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    const timer = setTimeout(() => {
      const saved = savedLevel();
      setAdjustable(audio.volume === 0.5);
      setLevel(saved);
      audio.volume = saved;
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  function play() {
    setProblem("");
    audioRef.current?.play().catch((error: DOMException) => {
      if (error.name === "NotAllowedError") setProblem("Your browser blocked the sound. Press Play once more.");
    });
  }

  function toggle() {
    if (playing) audioRef.current?.pause();
    else play();
  }

  function choose(index: number, start = playing) {
    const audio = audioRef.current;
    if (!audio || index === songIndex) return;
    setHistory([...history.slice(-3), { id: id + 1, songIndex: index }]);
    setProblem("");
    audio.src = songs[index].file;
    if (start) play();
  }

  function mute(silent: boolean) {
    if (audioRef.current) audioRef.current.muted = silent;
    setMuted(silent);
  }

  function changeLevel(next: number, before: number) {
    const kept = next || before;
    mute(next === 0);
    if (audioRef.current) audioRef.current.volume = kept;
    setLevel(kept);
    saveLevel(kept);
  }

  const audioProps = {
    ref: audioRef,
    preload: "none",
    onPlay: () => {
      setPlaying(true);
      setStarted(true);
    },
    onPause: () => setPlaying(false),
    onEnded: () => choose((songIndex + 1) % songs.length, true),
    onError: () => {
      setPlaying(false);
      setProblem(navigator.onLine ? "This song could not be loaded. Try again or pick another one." : "You are offline. The song needs the internet to load.");
    },
  };

  return {
    audioRef,
    audioProps,
    history,
    songIndex,
    previousIndex,
    song: songs[songIndex],
    playing,
    started,
    problem,
    level,
    muted,
    adjustable,
    toggle,
    choose,
    changeLevel,
    toggleMute: () => mute(!muted),
  };
}

export type Player = ReturnType<typeof usePlayer>;
