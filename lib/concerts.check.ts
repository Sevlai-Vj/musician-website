import assert from "node:assert/strict";
import { test } from "node:test";
import { calendarFile, upcomingConcerts } from "./concerts.ts";

test("concerts are on Fridays, in order and in the future", () => {
  for (let day = 1; day <= 366; day++) {
    const today = new Date(2027, 0, day, 12);
    const dates = upcomingConcerts(today).map((concert) => concert.date);
    assert.ok(dates.every((date) => date.getDay() === 5 && date > today));
    assert.deepEqual(dates, dates.toSorted((a, b) => +a - +b));
  }
});

test("the calendar file holds the right evening", () => {
  const concert = { room: "Netzboden", city: "Rostock", about: "Sixty chairs, one is broken.", date: new Date(2027, 2, 5, 20) };
  const lines = calendarFile(concert).split("\r\n");
  assert.ok(lines.includes("DTSTART:20270305T200000"));
  assert.ok(lines.includes("LOCATION:Netzboden\\, Rostock"));
});
