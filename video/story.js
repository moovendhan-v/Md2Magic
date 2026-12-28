// What is said, and when. Everything in the film follows these times.
export const BPM = 128, BEAT = 60 / BPM, SPEED = 1.08;
// [id, seconds of the recording, what is said (for captions), pause before it]
const LINES = [
  ["h1p", 3.08, "Is this doc still right? Nobody knows.", 0.3], ["h1s", 1.93, "Keep it next to your code."],
  ["h2p", 2.42, "The diagram is six months old.", 0.3], ["h2s", 2.5, "Write three lines. Get a new one."],
  ["h3p", 2.95, "Slides by ten? There goes your evening.", 0.3], ["h3s", 2.4, "Same file. Slides done."],
  ["h4p", 2.33, "Why is this table even here?", 0.3], ["h4s", 2.45, "Now every table says why."],
  ["h5p", 4.35, "The API docs describe an API you no longer have.", 0.3], ["h5s", 2.17, "Make them from the real one."],
  ["r1", 2.5, "One text file. Five apps.", 0.5], ["r2", 2.1, "This is Md2Magic."],
  ["f1", 1.93, "Write it like a readme.", 0.7], ["f2", 2.5, "A few lines become a diagram.", 0.2], ["f3", 2.4, "A few more, and you have slides.", 0.5], ["f4", 2.75, "Change it once. Everything follows.", 0.5],
  ["o1", 3.85, "Press Take a tour, and it explains itself. Out loud.", 1.1], ["o2", 2.77, "Press Rush, and see what gives way first.", 0.7],
  ["a1", 4.38, "md2docs. Markdown in, Word and PDF out.", 1.5], ["a2", 3.8, "md2slides. Decks that export to PowerPoint.", 0.2], ["a3", 3.98, "md2arch. Diagrams that play, step by step.", 0.2], ["a4", 4.28, "md2db. Every table, and what each commit changed.", 0.2], ["a5", 6.53, "md2api. Docs that people can try. And a warning, before a change breaks an app.", 0.2],
  ["s1", 2.02, "So, where does it all live?", 0.4], ["s2", 3.45, "In your own GitHub. Every version is a commit."], ["s3", 2.9, "Your key stays on the server, encrypted.", 0.2], ["s4", 3.2, "And nothing changes, until you press commit.", 0.2],
  ["i1", 2.9, "One command gives your AI every tool.", 0.7], ["i2", 3.9, "Use it in VS Code, in Obsidian, or right in your browser.", 0.4],
  ["t1", 4.55, "And your team's tasks? TaskFlow has Md2Magic built in.", 0.3],
  ["n1", 2.9, "No lock-in. It is only plain text.", 0.6], ["n2", 2.1, "Free. And open source."],
  ["e1", 2.2, "So. Is this doc still right?", 0.6], ["e2", 1.35, "Yes.", 0.3], ["e3", 2.7, "Md2Magic. Write it once.", 0.2],
];
let end = 0;
/** Every line: its start (on a beat), its end and its words. */
export const TIMES = LINES.map(([id, seconds, words, pause = 0.08]) => {
  const start = Math.ceil((end + pause) / BEAT - 0.02) * BEAT;
  end = start + seconds / SPEED - 0.18; // the recordings end in silence
  return { id, start, end, words };
});
export const A = Object.fromEntries(TIMES.map((l) => [l.id, l.start]));
export const END = Math.ceil((end + 3.4) / BEAT) * BEAT;
