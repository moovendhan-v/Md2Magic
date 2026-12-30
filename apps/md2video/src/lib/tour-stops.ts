import type { Stop } from "@md2magic/ui/page-tour";

const PRESSED = ["aria-pressed", "true"] as const;
const tab = (n: number) => `#demo [role=group][aria-label='What to show'] button:nth-child(${n})`;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  { id: "hello", title: "Welcome", seconds: 5.19, view: "main h1", says: [[0, "Hi! This page turns text into a film."], [2.85, "Let me show you. You can stop me any time."]] },
  {
    id: "text", title: "Text becomes a film", seconds: 9.19, view: "#demo",
    says: [[0, "On one side, you see the text."], [2.11, "On the other, your browser draws the film, right now."], [5.26, "This is a workflow."], [6.81, "And here, a small table becomes a chart."]],
    acts: [
      { at: 0.4, on: tab(1), until: PRESSED, show: "#demo canvas" },
      { at: 5.3, on: tab(2), until: PRESSED, show: "#demo canvas" },
      { at: 7.1, on: tab(3), until: PRESSED, show: "#demo canvas" },
    ],
  },
  {
    id: "change", title: "Change it like any text", seconds: 3.68, view: "#demo",
    says: [[0, "I change one word in the text."], [2.13, "And the film changes with it."]],
    acts: [{ at: 0.5, on: "#demo textarea", type: " near you", after: "| A CDN", show: "#demo canvas" }],
  },
  { id: "why", title: "Never out of date", seconds: 6.38, view: "#why", says: [[0, "A video that you record is old after a week."], [2.89, "This one is a text file. You change a line, and make it again."]] },
  { id: "versions", title: "Every version", seconds: 4.23, view: "#versions", says: [[0, "Every version stays in your file."], [2.04, "So you can see each scene, before and now."]] },
  { id: "ai", title: "Your AI writes it", seconds: 5.05, view: "#ai", says: [[0, "And you don't have to write it yourself."], [2.08, "Your AI knows the rules, and writes the film for you."]] },
  { id: "animations", title: "Many ways to show it", seconds: 3.8, view: "#animations", says: [[0, "There are many ways to show an idea."], [2.17, "And everybody can add a new one."]] },
  {
    id: "private", title: "On your own computer", seconds: 5.13, view: "#faq",
    says: [[0, "So where does all of this happen?"], [1.85, "In your own browser. No server of ours gets your text."]],
    acts: [{ at: 1.2, on: "#faq div > div:nth-child(2) button", until: ["aria-expanded", "true"] }],
  },
  {
    id: "together", title: "The apps work together", seconds: 10.77, view: "main > section:last-child > :last-child",
    says: [[0, "And the apps work together."], [1.69, "md2arch draws the diagrams in your film."], [4.99, "md2slides brings the slides."], [7.55, "And Md2Magic shows all your files on one page."]],
    apps: ["", "md2arch", "md2slides", "Md2Magic"],
  },
  { id: "end", title: "That's the tour", seconds: 3.25, view: "main > section:last-child > :last-child", says: [[0, "That's the tour."], [1.29, "It's free. Now write your first film."]] },
];
