import type { Stop } from "@/components/page-tour";

const PRESSED = ["aria-pressed", "true"] as const;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  {
    id: "hello", title: "Welcome", seconds: 5.84, view: "main h1",
    says: [[0, "Hi! Here you see why every table in a database is there."], [3.43, "Let me show you. You can stop me any time."]],
  },
  {
    id: "read", title: "The reason beside the table", seconds: 11.44, view: "#demo",
    says: [[0, "This is a small shop, in one text file."], [2.78, "And here you read what each table is for."], [5.1, "These are the payments. A card can fail twice, so there can be two."], [9.28, "And this is all of it, as a diagram."]],
    acts: [
      { at: 3.03, on: "#demo [role=group][aria-label='What to show'] button:nth-child(1)", until: PRESSED, show: "#demo [role=region]" },
      { at: 5.25, on: "#demo [role=group][aria-label=Tables] button:nth-child(4)", until: PRESSED, show: "#demo [role=region]" },
      { at: 9.63, on: "#demo [role=group][aria-label='What to show'] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "breaks", title: "Before you change it", seconds: 5.39, view: "#demo",
    says: [[0, "Before you change the database, you see what can break."], [3.21, "And you always know which data is private."]],
    acts: [
      { at: 1.52, on: "#demo [role=group][aria-label='What to show'] button:nth-child(3)", until: PRESSED, show: "#demo [role=region]" },
      { at: 4.06, on: "#demo [role=group][aria-label='What to show'] button:nth-child(4)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "why", title: "Nobody has to remember it", seconds: 6.99, view: "#why",
    says: [[0, "A database is easy to read, but its reasons are not."], [3.56, "Here, they stand in the file, so nobody has to remember them."]],
  },
  {
    id: "versions", title: "Every commit is a version", seconds: 6.2, view: "#versions",
    says: [[0, "Every commit is a version."], [1.75, "Here, somebody added vouchers."], [3.82, "And here, people can review what they bought."]],
    acts: [
      { at: 1.9, on: "#versions li:nth-child(4) button", until: PRESSED, show: "#versions [aria-live]" },
      { at: 4.07, on: "#versions li:nth-child(5) button", until: PRESSED, show: "#versions [aria-live]" },
    ],
  },
  {
    id: "ai", title: "Your AI knows it too", seconds: 4.59, view: "#ai",
    says: [[0, "Your AI gets the same reasons."], [2.22, "So it doesn't have to guess what a column means."]],
  },
  {
    id: "vscode", title: "Beside the file you write", seconds: 4.15, view: "#vscode",
    says: [[0, "In VS Code, it follows while you type."], [2.68, "And nothing is uploaded."]],
  },
  {
    id: "private", title: "Your data stays yours", seconds: 4.97, view: "#faq",
    says: [[0, "And does this website look into your database?"], [2.68, "No, never. It only reads the file."]],
    acts: [
      { at: 1.32, on: "#faq div > div:nth-child(3) button", until: ["aria-expanded", "true"] },
    ],
  },
  {
    id: "together", title: "The apps work together", seconds: 11.65, view: "main > section:last-child > :last-child",
    says: [[0, "A database is one part of the story."], [2.55, "md2arch draws the system around it."], [5.27, "md2api explains the API in front of it."], [8.78, "And Md2Magic shows all of it on one page."]],
    apps: ["", "md2arch", "md2api", "Md2Magic"],
  },
  {
    id: "end", title: "That's the tour", seconds: 4.55, view: "main > section:last-child > :last-child",
    says: [[0, "That's the tour."], [1.22, "It's free. Look at the example, or open a file of your own."]],
  },
];
