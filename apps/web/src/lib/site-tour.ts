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
  text: string;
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
  { id: "hello", title: "Welcome", text: "Hi! Let me show you around. It takes less than two minutes, and you can stop me any time.", seconds: 5.64, view: "main h1" },
  {
    id: "text", title: "It starts as text", text: "Everything here starts as plain text. This is a diagram. I type one more line, and the new part is drawn. A database works the same way, and so does an API.", seconds: 11.47, view: "#playground",
    acts: [
      { at: 2.6, on: "#playground [role=tab][aria-label=Diagram]", until: CHOSEN },
      { at: 4.6, on: "#playground textarea[aria-label^='checkout.arch']", type: "\nqueue -> workers" },
      { at: 6.6, on: "#playground [role=tabpanel][data-state=active] [role=region]", see: true },
      { at: 7.7, on: "#playground [role=tab][aria-label=Database]", until: CHOSEN },
      { at: 9.8, on: "#playground [role=tab][aria-label=API]", until: CHOSEN },
    ],
  },
  {
    id: "why", title: "One file, not three tools", text: "You may know these problems. The wiki, the slides and the drawing all say something else. With one file, that stops.", seconds: 7.63, view: "#why",
    acts: [{ at: 2.6, on: "#why [role=group] button:first-child", until: PRESSED }, { at: 5.7, on: "#why [role=group] button:last-child", until: PRESSED }],
  },
  { id: "learn", title: "Let your AI write it", text: "You don't have to write it yourself. Ask your AI to explain something. It writes the page, and gives you a link.", seconds: 6.95, view: "#learn" },
  { id: "how", title: "Diagrams that explain themselves", text: "And a diagram can explain itself. It zooms in on every step, and says what happens there.", seconds: 6.06, view: "#how figure" },
  {
    id: "together", title: "Draw it once", text: "Draw it once, and show it everywhere. I add a queue to the diagram, and the slide and the document follow.", seconds: 6.66, view: "#together > :last-child",
    acts: [{ at: 3.1, on: "#together figure button:last-child", until: PRESSED }, { at: 4.7, on: "#together figure:nth-of-type(2)", see: true }],
  },
  { id: "try", title: "Your turn, later", text: "This is the real canvas. When the tour is over, come back here and draw your own system.", seconds: 5.64, view: "#try > :nth-child(2)" },
  {
    id: "databases", title: "Databases with reasons", text: "For databases, you see why every table is there. This is March. This is June. And this is today, with what changed each time.", seconds: 8.57, view: "#databases > :last-child",
    acts: [1, 2, 3].map((n) => ({ at: [3.3, 4.6, 5.9][n - 1], on: `#databases [role=group] button:nth-child(${n})`, until: PRESSED })),
  },
  {
    id: "new", title: "What is new in an API", text: "When an API changes, you see only what is new, and what you have to update. Your AI gets the same list, as a plan.", seconds: 8.25, view: "#new > :last-child",
    acts: [{ at: 2.4, on: "#new [role=switch]", until: CHECKED }],
  },
  { id: "apps", title: "Five free apps", text: "That makes five apps. Each one does one job, and all of them are free.", seconds: 4.68, view: "#apps", acts: [{ at: 3.2, on: "#apps > :last-child", see: true }] },
  { id: "tasks", title: "Then do the work", text: "And when it is time to do the work, TaskFlow has the boards and the sprints. You host it on your own server.", seconds: 6.58, view: "#tasks > *" },
  {
    id: "yours", title: "No lock-in", text: "Now the important part: no lock-in. I switch Md2Magic off. And look, your files are all still there, in your own GitHub.", seconds: 8.72, view: "#yours",
    acts: [{ at: 3.8, on: "#yours [role=switch]", until: ["aria-checked", "false"] }],
    back: { on: "#yours [role=switch]", until: CHECKED },
  },
  { id: "end", title: "That's the tour", text: "That's the tour. Sign in with GitHub, and start with a file you already have.", seconds: 5.02, view: "main > section:last-child > :last-child" },
];
