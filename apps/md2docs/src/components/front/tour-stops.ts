import type { Stop } from "./tour";

const PRESSED = ["aria-pressed", "true"] as const;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  {
    id: "hello", title: "Welcome", seconds: 4.8, view: "main h1",
    says: [[0, "Hi! I'll show you how a text file becomes a document."], [3.31, "You can stop me any time."]],
  },
  {
    id: "write", title: "Write, and see the pages", seconds: 10.0, view: "#demo",
    says: [[0, "This is plain text, and these are the finished pages."], [3.22, "This is a report."], [4.59, "I change one word in the file, and it has a new design."], [7.95, "When it's ready, you save it as Word."]],
    acts: [
      { at: 3.37, on: "#demo [role=group][aria-label='What to show'] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
      { at: 5.84, on: "#demo [role=group][aria-label=Design] button:nth-child(3)", until: PRESSED, show: "#demo [role=region]" },
      { at: 8.8, on: "#demo [role=group][aria-label=Design] + * > :last-child", see: true },
    ],
  },
  {
    id: "why", title: "One right version", seconds: 6.91, view: "#why",
    says: [[0, "No more files that are called final, version three."], [3.13, "Every version is a commit, so you see what changed, and who changed it."]],
    acts: [
      { at: 3.78, on: "#why article:nth-of-type(2)", see: true },
    ],
  },
  {
    id: "designs", title: "One word changes the design", seconds: 5.61, view: "#designs",
    says: [[0, "There are thirty-four designs, and one word chooses between them."], [3.85, "Your own Word template works too."]],
  },
  {
    id: "diagrams", title: "Ten styles for a diagram", seconds: 7.83, view: "#diagrams",
    says: [[0, "Diagrams are text as well, and they come in ten styles."], [3.5, "This one is drawn by hand."], [5.25, "This is a blueprint."], [6.63, "And this is pastel."]],
    acts: [
      { at: 3.55, on: "#diagrams [role=group] button:nth-child(4)", until: PRESSED, show: "#diagrams [role=img]" },
      { at: 5.3, on: "#diagrams [role=group] button:nth-child(7)", until: PRESSED, show: "#diagrams [role=img]" },
      { at: 6.68, on: "#diagrams [role=group] button:nth-child(8)", until: PRESSED, show: "#diagrams [role=img]" },
    ],
  },
  {
    id: "templates", title: "Start from a finished one", seconds: 5.21, view: "#templates",
    says: [[0, "You don't have to start with an empty page."], [2.43, "Take a finished document, and put your own words in."]],
  },
  {
    id: "ai", title: "Let your AI write it", seconds: 5.01, view: "#ai",
    says: [[0, "Or let your AI write it."], [1.7, "Paste this into any chat, or connect it with MCP."]],
    acts: [
      { at: 3.75, on: "#ai [role=group] button:nth-child(2)", until: PRESSED },
    ],
  },
  {
    id: "vscode", title: "Next to your code", seconds: 5.39, view: "#vscode",
    says: [[0, "In VS Code, you have the same pages, right beside your file."], [4.01, "It works offline, too."]],
  },
  {
    id: "private", title: "Your text stays with you", seconds: 5.05, view: "#faq",
    says: [[0, "And is your text uploaded to make the file?"], [2.63, "No. The files are made in your own browser."]],
    acts: [
      { at: 1.52, on: "#faq div > div:nth-child(3) button", until: ["aria-expanded", "true"] },
    ],
  },
  {
    id: "together", title: "The apps work together", seconds: 11.24, view: "main > section:last-child > :last-child",
    says: [[0, "Your document doesn't have to stand alone."], [2.61, "A diagram from md2arch goes right into it."], [5.93, "The same file can hold your slides, too."], [8.37, "And Md2Magic shows all of it on one page."]],
    apps: ["", "md2arch", "md2slides", "Md2Magic"],
  },
  {
    id: "end", title: "That's the tour", seconds: 4.57, view: "main > section:last-child > :last-child",
    says: [[0, "That's the tour."], [1.22, "Press Start writing. It's free, and you don't need an account."]],
  },
];
