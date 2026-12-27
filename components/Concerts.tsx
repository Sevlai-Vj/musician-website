"use client";

import { useMemo, useSyncExternalStore } from "react";
import { calendarFile, upcomingConcerts, type Concert } from "@/lib/concerts";
import type { Song } from "@/lib/songs";

const never = () => () => {};
const firstDay = new Date(2027, 0, 1);

function saveToCalendar(concert: Concert) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([calendarFile(concert)], { type: "text/calendar" }));
  link.download = `nona-kast-${concert.city.toLowerCase()}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function Concerts({ song }: { song: Song }) {
  const today = useSyncExternalStore(never, () => new Date().toDateString(), () => "");
  const concerts = useMemo(() => upcomingConcerts(today ? new Date(today) : firstDay), [today]);

  return (
    <section className="concerts">
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <span className="knot" />
      <h2 className="big" style={{ color: song.letters }}>
        Come and lean forward
      </h2>
      <ul>
        {concerts.map((concert) => (
          <li key={concert.city}>
            <p className="date" style={{ visibility: today ? "visible" : "hidden" }}>
              {concert.date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </p>
            <div>
              <h3>
                {concert.city}, {concert.room}
              </h3>
              <p>{concert.about} Friday, 8 pm.</p>
            </div>
            <button className="plain" onClick={() => saveToCalendar(concert)}>
              Add to calendar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
