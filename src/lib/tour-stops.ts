import type { Stop } from "@/components/page-tour";

const PRESSED = ["aria-pressed", "true"] as const;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  {
    id: "hello", title: "Welcome", seconds: 5.94, view: "main h1",
    says: [[0, "Hi! This makes API docs from the file you already have."], [3.54, "Let me show you. You can stop me any time."]],
  },
  {
    id: "read", title: "From a file to a page", seconds: 8.93, view: "#demo",
    says: [[0, "This is an OpenAPI file, and this is its page."], [3.39, "For every field, you see what it needs."], [5.68, "I open the next one."], [7.16, "And here is the code to call it."]],
    acts: [
      { at: 0.52, on: "#demo [role=group][aria-label='What to show'] button:nth-child(1)", until: PRESSED, show: "#demo [role=region]" },
      { at: 5.73, on: "#demo [role=region] [role=group] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
      { at: 7.31, on: "#demo [role=group][aria-label='What to show'] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "breaks", title: "When the API changes", seconds: 5.48, view: "#demo",
    says: [[0, "When the API changes, you see what can break your app."], [3.16, "And your AI gets a plan for the update."]],
    acts: [
      { at: 1.52, on: "#demo [role=group][aria-label='What to show'] button:nth-child(3)", until: PRESSED, show: "#demo [role=region]" },
      { at: 3.61, on: "#demo [role=group][aria-label='What to show'] button:nth-child(4)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "why", title: "The docs are checked", seconds: 8.41, view: "#why",
    says: [[0, "You can try an endpoint from its page."], [2.38, "The answer is compared with the file, so you see at once what is missing."], [6.38, "And your key stays in your browser tab."]],
    acts: [
      { at: 6.63, on: "#why article:nth-of-type(3)", see: true },
    ],
  },
  {
    id: "new", title: "Only what is new", seconds: 4.25, view: "#new",
    says: [[0, "Was your app made for an older version?"], [2.17, "Then you see only what is new since then."]],
  },
  {
    id: "ai", title: "Your AI asks the file", seconds: 4.65, view: "#ai",
    says: [[0, "Your AI can ask the file, too."], [2.15, "So it doesn't have to guess what an endpoint takes."]],
  },
  {
    id: "vscode", title: "Beside the file you write", seconds: 4.02, view: "#vscode",
    says: [[0, "In VS Code, it follows while you type, and nothing is uploaded."]],
  },
  {
    id: "together", title: "The apps work together", seconds: 11.54, view: "main > section:last-child > :last-child",
    says: [[0, "An API is one part of the story."], [2.34, "md2db explains the database behind it."], [5.94, "md2arch draws the system around it."], [8.66, "And Md2Magic shows all of it on one page."]],
    apps: ["", "md2db", "md2arch", "Md2Magic"],
  },
  {
    id: "end", title: "That's the tour", seconds: 4.55, view: "main > section:last-child > :last-child",
    says: [[0, "That's the tour."], [1.22, "It's free. Look at the example, or open a file of your own."]],
  },
];
