"use client";

import { useEffect, useRef, useState } from "react";
import { oddFacts } from "@/lib/nona";
import type { Song } from "@/lib/songs";

export function Facts({ colors }: { colors: Song }) {
  const steps = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const marks = [...(steps.current?.children ?? [])];
    const watcher = new IntersectionObserver(
      () => setCurrent(Math.max(0, marks.findLastIndex((mark) => mark.getBoundingClientRect().top <= innerHeight / 2))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    marks.forEach((mark) => watcher.observe(mark));
    return () => watcher.disconnect();
  }, []);

  return (
    <section className="facts" style={{ background: colors.ground }}>
      <noscript>
        <style>{".facts, .facts .held { position: static; height: auto } .facts .held li { grid-area: auto; transform: none; clip-path: none; margin-bottom: 0.6em } .fact-count { display: none }"}</style>
      </noscript>
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <div ref={steps} className="steps" aria-hidden="true">
        {oddFacts.map((fact) => (
          <i key={fact} />
        ))}
      </div>
      <div className="held">
        <h2>Not important, but true</h2>
        <ul style={{ color: colors.letters }}>
          {oddFacts.map((fact, index) => (
            <li key={fact} className={index < current ? "gone" : index > current ? "waiting" : ""}>
              {fact}
            </li>
          ))}
        </ul>
        <p className="fact-count" aria-hidden="true">
          {current + 1} of {oddFacts.length}
        </p>
      </div>
    </section>
  );
}
