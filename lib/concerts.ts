const rooms = [
  { room: "Netzboden", city: "Rostock", about: "Sixty chairs, one is broken. Come early.", weeks: 3 },
  { room: "Saal Zwei Drittel", city: "Berlin", about: "The last third was never built.", weeks: 5 },
  { room: "Zimmer Neunzehn", city: "Leipzig", about: "Third floor, no lift, very good piano.", weeks: 8 },
  { room: "Papirloftet", city: "Copenhagen", about: "Shoes off. She means it.", weeks: 11 },
  { room: "Kleine Pumpe Nord", city: "Hamburg", about: "Her sister Jule plays the cello.", weeks: 14 },
];

export type Concert = Omit<(typeof rooms)[number], "weeks"> & { date: Date };

export function upcomingConcerts(today: Date): Concert[] {
  const daysToFriday = (5 - today.getDay() + 7) % 7;
  return rooms.map(({ weeks, ...room }) => ({
    ...room,
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysToFriday + weeks * 7, 20),
  }));
}

function stamp(date: Date, hour: number) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("");
  return `${day}T${hour}0000`;
}

export function calendarFile({ room, city, about, date }: Concert) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nona Kast//Concerts//EN",
    "BEGIN:VEVENT",
    `UID:${stamp(date, 20)}@nonakast.example`,
    `DTSTAMP:${stamp(date, 20)}Z`,
    `DTSTART:${stamp(date, 20)}`,
    `DTEND:${stamp(date, 22)}`,
    `SUMMARY:Nona Kast at ${room}`,
    `LOCATION:${room}\\, ${city}`,
    `DESCRIPTION:${about.replaceAll(",", "\\,")} This concert is invented.`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
