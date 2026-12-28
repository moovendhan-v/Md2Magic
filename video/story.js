// What is said, and when. Everything in the film follows these times.
export const BPM = 174, BEAT = 60 / BPM, BAR = 4 * BEAT;
// [id, seconds of the recording, what is said (for captions), pause before it, 1 = wait for the next bar of the music]
const LINES = [
  ["h1p", 3.08, "Is this doc still right? Nobody knows.", 0.5], ["h1s", 1.93, "Keep it next to your code.", 0.5],
  ["h2p", 2.42, "The diagram is six months old.", 0.9], ["h2s", 2.5, "Write three lines. Get a new one.", 0.5],
  ["h3p", 2.95, "Slides by ten? There goes your evening.", 0.9], ["h3s", 2.4, "Same file. Slides done.", 0.5],
  ["r1", 2.5, "One text file. Five apps.", 0.9], ["r2", 2.1, "This is Md2Magic.", 0.5, 1],
  ["q1", 5.25, "Let's try it for real. Ask Claude Code to explain your notification system.", 1.6], ["q2", 4.2, "Under the hood it writes one small text file, and gives you a link.", 0.5],
  ["q3", 6.175, "Open it. This is not a wall of text. It is a page, with words, diagrams, and slides.", 0.7], ["q4", 6.275, "And a whole diagram is only a few lines. So your AI writes less, and you save tokens.", 0.9],
  ["w1", 2.8, "Now press Take a tour, and just watch.", 1.1, 1], ["x3", 3.2, "A team calls one address, whatever the channel.", 0.9], ["x4", 4.025, "The gateway knows the team, and stops one that sends too much.", 0.5], ["x5", 8.325, "The message goes into a log, and the caller has its answer. Three logs, so that a campaign never stands in front of a login code.", 0.5], ["w2", 4.525, "It zooms in by itself, follows every step, and reads it to you.", 0.6],
  ["u1", 4.475, "But will it survive a big sale? Turn on live traffic, and press Rush.", 1], ["u2", 5.375, "Queues fill up. New servers start. And you see what holds, before your customers do.", 1.2, 1],
  ["d1", 4.925, "Need a change? It is only text. Type a line, and the picture changes.", 1.6], ["d2", 3.925, "Same diagram. Ten styles. Pick the one that fits.", 1.4, 1],
  ["p1", 3.15, "Need to present it? Ask Claude for slides.", 4.6], ["p2", 4.95, "Same file, and your talk is ready. Change the text, and the slide follows.", 0.9], ["p3", 5.3, "Then export it to PowerPoint. Every word is still text, so your team can edit it.", 1.5],
  ["h4p", 2.33, "Why is this table even here?", 1.6, 1], ["b1", 7.175, "md2db is the brain of your application. Every table, and every column, says why it exists.", 0.8], ["b2", 6, "And it lives in version control. So you see which commit changed it, and the reason behind it.", 0.8],
  ["h5p", 4.35, "The API docs describe an API you no longer have.", 1.3], ["g1", 6.025, "md2api builds the docs from your real one. Try a request, right on the page.", 0.7, 1], ["g2", 2.925, "And after a release, see only what is new.", 1],
  ["k1", 6.95, "Someone wants a Word file? md2docs turns your Markdown into a clean Word file, or a PDF.", 1.3],
  ["v1", 3.125, "So, where does it all live? In your own GitHub.", 1.3], ["v2", 4.075, "Every version is a commit. Click one, and see what changed.", 0.8], ["s3", 2.9, "Your key stays on the server, encrypted.", 1],
  ["i2", 3.9, "Use it in VS Code, in Obsidian, or right in your browser.", 0.9],
  ["t1", 4.55, "And your team's tasks? TaskFlow has Md2Magic built in.", 0.8],
  ["n1", 2.9, "No lock-in. It is only plain text.", 0.8], ["n2", 2.1, "Free. And open source.", 0.4],
  ["e1", 2.2, "So. Is this doc still right?", 1.2], ["e2", 1.35, "Yes.", 0.5], ["e3", 2.7, "Md2Magic. Write it once.", 0.5, 1],
];
let end = 0;
/** Every line: its start (on a beat, or on a bar), its end and its words. */
export const TIMES = LINES.map(([id, seconds, words, pause, bar]) => {
  const grid = bar ? BAR : BEAT, start = Math.ceil((end + pause) / grid - 0.02) * grid;
  end = start + seconds - 0.18; // the recordings end in silence
  return { id, start, end, words };
});
export const A = Object.fromEntries(TIMES.map((l) => [l.id, l.start]));
export const END = Math.ceil((end + 4.2) / BEAT) * BEAT;
