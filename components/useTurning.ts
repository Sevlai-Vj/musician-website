"use client";

import { useEffect, useRef, type PointerEvent } from "react";

export type Turn = { angle: number; speed: number; tilt: number; held: boolean };

export function useTurning() {
  const turnRef = useRef<Turn>({ angle: 0, speed: 0, tilt: 0, held: false });
  const last = useRef({ x: 0, y: 0, time: 0 });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowLeft") turnRef.current.speed -= 4;
      if (event.key === "ArrowRight") turnRef.current.speed += 4;
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  function release(event: PointerEvent<HTMLElement>) {
    turnRef.current.held = false;
    if (event.timeStamp - last.current.time > 80) turnRef.current.speed = 0;
  }

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      event.currentTarget.setPointerCapture(event.pointerId);
      turnRef.current.held = true;
      turnRef.current.speed = 0;
      last.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const turn = turnRef.current;
      if (!turn.held) return;
      const { x, y } = last.current;
      const moved = (event.clientX - x) * 0.009;
      turn.angle += moved;
      turn.speed = turn.speed * 0.7 + moved * 18;
      if (event.pointerType === "mouse") turn.tilt = Math.max(-0.9, Math.min(0.9, turn.tilt + (event.clientY - y) * 0.006));
      last.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    },
    onPointerUp: release,
    onPointerCancel: release,
  };

  return { turnRef, handlers };
}
