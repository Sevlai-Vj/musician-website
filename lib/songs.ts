export const artist = "Nona Kast";
export const album = "Five Hours Awake";

export const songs = [
  {
    title: "Last Tram",
    file: "/audio/song-1.mp3",
    seconds: 41.5,
    ground: "#f4582b",
    letters: "#fff2e0",
    shell: "#c81400",
    dark: "#5e1206",
    hub: "#fff4e2",
    stripes: ["#f4582b", "#ffb52e", "#f7b3b8"],
    written: "8 November 2025, five past one at night, at the stop by the harbour gate",
    story:
      "She had been tuning a hotel piano until midnight and missed the tram home by the length of one street. The last one came empty, except for a man asleep with a whole cake on his knees. The song is about him, and about who got to eat the cake.",
    lyric: "The doors fold shut, the driver nods, and nobody is late.",
  },
  {
    title: "Kitchen Light",
    file: "/audio/song-2.mp3",
    seconds: 42,
    ground: "#ffcb3d",
    letters: "#db3617",
    shell: "#f07800",
    dark: "#8f3a00",
    hub: "#fff8e6",
    stripes: ["#ffb800", "#f4582b", "#8ccfe8"],
    written: "2 December 2025, twenty past two, at the piano next to the fridge",
    story:
      "Her fridge hums an E flat. For years this annoyed her. One night she sat down and played along, so the song is in E flat too. It is only a piano, and a quiet one, because the wall behind it belongs to a neighbour who gets up at five.",
    lyric: "Leave on the small one by the sink, I'm only up to think.",
  },
  {
    title: "Nobody Calls",
    file: "/audio/song-3.mp3",
    seconds: 43,
    ground: "#f8b4c4",
    letters: "#c8143f",
    shell: "#dc1455",
    dark: "#6e1434",
    hub: "#fff5f3",
    stripes: ["#f0608c", "#ffcb3d", "#2e8f78"],
    written: "27 December 2025, quarter past three, on the stairs outside her door",
    story:
      "Two days after Christmas her phone had been silent for so long that she called it from the landline to see if it still worked. It did. The gaps between the notes are about as long as she waited before she hung up on herself.",
    lyric: "I rang myself to hear it ring, and let it ring for you.",
  },
  {
    title: "Salt",
    file: "/audio/song-4.mp3",
    seconds: 42.5,
    ground: "#54bd9f",
    letters: "#05372c",
    shell: "#007a5c",
    dark: "#04382c",
    hub: "#f6fbef",
    stripes: ["#1d9d7c", "#f8b4c4", "#f4582b"],
    written: "17 January 2026, half past four, on the pier at minus four degrees",
    story:
      "She took the recorder to the sea to catch some waves and forgot her gloves. The melody has long notes because her fingers would not do short ones. Her sister Jule plays the cello and says she is still waiting for the breakfast she was promised.",
    lyric: "The sea says everything twice and means it every time.",
  },
  {
    title: "Almost Blue",
    file: "/audio/song-5.mp3",
    seconds: 42,
    ground: "#7cc4ee",
    letters: "#1246b0",
    shell: "#0a5cc8",
    dark: "#0b2e5c",
    hub: "#f7fbff",
    stripes: ["#2c86dd", "#ffcb3d", "#f4582b"],
    written: "21 February 2026, twenty past six, at the open window with her coat on",
    story:
      "A blackbird had started, the bins were being collected, and the sky was not blue yet but had made up its mind. The tune is the one from Last Tram, moved from minor to major. She noticed three days later and decided to call it a plan.",
    lyric: "Not morning yet, but near enough to put the kettle on.",
  },
];

export type Song = (typeof songs)[number];

export function clock(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
