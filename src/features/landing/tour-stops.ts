import type { Stop } from "./tour";

const PRESSED = ["aria-pressed", "true"] as const;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  {
    id: "hello", title: "Welcome", seconds: 5.5, view: "main h1",
    says: [[0, "Hi! Here, your slides are just a text file."], [3.09, "Let me show you. You can stop me any time."]],
  },
  {
    id: "write", title: "The slide follows the text", seconds: 8.36, view: "#demo",
    says: [[0, "This is the text, and this is the slide."], [2.55, "I write one more line, and there's a new card."], [5.1, "Numbers become a chart."], [6.73, "And code still looks like code."]],
    acts: [
      { at: 0.42, on: "#demo [role=group] button:nth-child(1)", until: PRESSED, show: "#demo [role=region]" },
      { at: 2.8, on: "#demo textarea", type: "\n- heart | Loved | By the whole team", after: "TypeScript, Go and Python", show: "#demo [role=region]" },
      { at: 5.35, on: "#demo [role=group] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
      { at: 6.98, on: "#demo [role=group] button:nth-child(4)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "why", title: "Made for people who ship code", seconds: 8.07, view: "#why",
    says: [[0, "Old code on a slide, and a huge file by email. You may know that."], [4.47, "Here, code comes from your repository, and you just send a link."]],
  },
  {
    id: "how", title: "Write it, push it, present it", seconds: 4.89, view: "#how",
    says: [[0, "You write it, you push it, and you present it."], [2.45, "Change the file later, and the deck follows."]],
    acts: [
      { at: 3.1, on: "#how li:nth-of-type(2)", see: true },
    ],
  },
  {
    id: "templates", title: "More than 300 templates", seconds: 6.75, view: "#templates",
    says: [[0, "There are more than three hundred templates."], [2.16, "These are for lessons."], [3.66, "These show an architecture."], [5.38, "And these are for teams."]],
    acts: [
      { at: 2.21, on: "#templates [role=group] button:nth-child(2)", until: PRESSED },
      { at: 3.71, on: "#templates [role=group] button:nth-child(3)", until: PRESSED },
      { at: 5.43, on: "#templates [role=group] button:nth-child(4)", until: PRESSED },
    ],
  },
  {
    id: "ai", title: "Let your AI write the deck", seconds: 5.28, view: "#ai",
    says: [[0, "Or ask your AI for a deck."], [1.97, "It writes the slides, corrects its mistakes, and gives you a link."]],
  },
  {
    id: "present", title: "Only you see the notes", seconds: 4.59, view: "#features",
    says: [[0, "When you present, only you see your notes and the time."], [3.07, "And your phone is the remote."]],
  },
  {
    id: "vscode", title: "Next to your code", seconds: 5.7, view: "#vscode",
    says: [[0, "In VS Code, the slides are right beside your file."], [3.42, "It works offline, and without an account."]],
  },
  {
    id: "together", title: "The apps work together", seconds: 11.64, view: "main > section:last-child > :last-child",
    says: [[0, "Your slides don't have to stand alone."], [2.25, "A diagram from md2arch goes right on a slide."], [5.93, "The same file can hold the whole document, too."], [8.77, "And Md2Magic shows all of it on one page."]],
    apps: ["", "md2arch", "md2docs", "Md2Magic"],
  },
  {
    id: "end", title: "That's the tour", seconds: 4.69, view: "main > section:last-child > :last-child",
    says: [[0, "That's the tour."], [1.22, "Your next talk is a text file. It's free, so just try it."]],
  },
];
