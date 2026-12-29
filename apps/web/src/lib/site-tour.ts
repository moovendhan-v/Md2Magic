/** The tour of the landing page. The words are recorded in public/_md2magic/tour, so a new text needs a new recording, and `seconds` is how long it is. */
export interface Act {
  /** Seconds into the recording. */
  at: number;
  on: string;
  /** What the element says of itself afterwards. If it does already, it is not pressed. */
  until?: [attribute: string, value: string];
  /** Is written at the end of the text that is there. */
  type?: string;
  /** Is only looked at. The page scrolls if it is out of sight. */
  see?: true;
}
export interface Stop {
  id: string;
  title: string;
  /** The subtitles: from which second each is shown. */
  says: [from: number, text: string][];
  seconds: number;
  view: string;
  acts?: Act[];
  /** What is put back when the tour goes on. */
  back?: Omit<Act, "at">;
}

const PRESSED: Act["until"] = ["aria-pressed", "true"];
const CHECKED: Act["until"] = ["aria-checked", "true"];
const CHOSEN: Act["until"] = ["aria-selected", "true"];

export const voiceOf = (stop: Stop) => `/_md2magic/tour/${stop.id}.mp3`;
export const STOPS: Stop[] = [
  { id: "hello", title: "Welcome", says: [[0, "Hi! Let me show you around."], [2.25, "It takes less than two minutes, and you can stop me any time."]], seconds: 5.64, view: "main h1" },
  {
    id: "text", title: "It starts as text", says: [[0, "Everything here starts as plain text."], [2.84, "This is a diagram."], [4.28, "I type one more line, and the new part is drawn."], [7.52, "A database works the same way, and so does an API."]], seconds: 11.47, view: "#playground",
    acts: [
      { at: 2.6, on: "#playground [role=tab][aria-label=Diagram]", until: CHOSEN },
      { at: 4.6, on: "#playground textarea[aria-label^='checkout.arch']", type: "\nqueue -> workers" },
      { at: 6.6, on: "#playground [role=tabpanel][data-state=active] [role=region]", see: true },
      { at: 7.7, on: "#playground [role=tab][aria-label=Database]", until: CHOSEN },
      { at: 9.8, on: "#playground [role=tab][aria-label=API]", until: CHOSEN },
    ],
  },
  {
    id: "why", title: "One file, not three tools", says: [[0, "You may know these problems."], [1.98, "The wiki, the slides and the drawing all say something else."], [5.61, "With one file, that stops."]], seconds: 7.63, view: "#why",
    acts: [{ at: 2.6, on: "#why [role=group] button:first-child", until: PRESSED }, { at: 5.7, on: "#why [role=group] button:last-child", until: PRESSED }],
  },
  { id: "learn", title: "Let your AI write it", says: [[0, "You don't have to write it yourself."], [2.19, "Ask your AI to explain something."], [4.52, "It writes the page, and gives you a link."]], seconds: 6.95, view: "#learn" },
  { id: "how", title: "Diagrams that explain themselves", says: [[0, "And a diagram can explain itself."], [2.57, "It zooms in on every step, and says what happens there."]], seconds: 6.06, view: "#how figure" },
  {
    id: "together", title: "Draw it once", says: [[0, "Draw it once, and show it everywhere."], [2.61, "I add a queue to the diagram, and the slide and the document follow."]], seconds: 6.66, view: "#together > :last-child",
    acts: [{ at: 3.1, on: "#together figure button:last-child", until: PRESSED }, { at: 4.7, on: "#together figure:nth-of-type(2)", see: true }],
  },
  { id: "try", title: "Your turn, later", says: [[0, "This is the real canvas."], [2.23, "When the tour is over, come back here and draw your own system."]], seconds: 5.64, view: "#try > :nth-child(2)" },
  {
    id: "databases", title: "Databases with reasons", says: [[0, "For databases, you see why every table is there."], [3.28, "This is March."], [4.47, "This is June."], [5.72, "And this is today, with what changed each time."]], seconds: 8.57, view: "#databases > :last-child",
    acts: [1, 2, 3].map((n) => ({ at: [3.3, 4.6, 5.9][n - 1], on: `#databases [role=group] button:nth-child(${n})`, until: PRESSED })),
  },
  {
    id: "new", title: "What is new in an API", says: [[0, "When an API changes, you see only what is new, and what you have to update."], [5.28, "Your AI gets the same list, as a plan."]], seconds: 8.25, view: "#new > :last-child",
    acts: [{ at: 2.4, on: "#new [role=switch]", until: CHECKED }],
  },
  { id: "apps", title: "Seven free apps", says: [[0, "That makes seven apps."], [1.61, "Each one does one job, and all of them are free."]], seconds: 4.32, view: "#apps", acts: [{ at: 2.8, on: "#apps > :last-child", see: true }] },
  { id: "tasks", title: "Then do the work", says: [[0, "And when it is time to do the work, TaskFlow has the boards and the sprints."], [4.67, "You host it on your own server."]], seconds: 6.58, view: "#tasks > *" },
  {
    id: "yours", title: "No lock-in", says: [[0, "Now the important part: no lock-in."], [2.91, "I switch Md2Magic off."], [5.2, "And look, your files are all still there, in your own GitHub."]], seconds: 8.72, view: "#yours",
    acts: [{ at: 3.8, on: "#yours [role=switch]", until: ["aria-checked", "false"] }],
    back: { on: "#yours [role=switch]", until: CHECKED },
  },
  { id: "end", title: "That's the tour", says: [[0, "That's the tour."], [1.37, "Sign in with GitHub, and start with a file you already have."]], seconds: 5.02, view: "main > section:last-child > :last-child" },
];
