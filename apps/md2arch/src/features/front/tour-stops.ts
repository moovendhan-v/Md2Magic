import type { Stop } from "./tour";

const PRESSED = ["aria-pressed", "true"] as const;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  {
    id: "hello", title: "Welcome", seconds: 6.2, view: "main h1",
    says: [[0, "Hi! Here, you write the arrows, and the diagram draws itself."], [3.8, "Let me show you. You can stop me any time."]],
  },
  {
    id: "write", title: "The diagram follows the text", seconds: 9.48, view: "#demo",
    says: [[0, "This is a whole system, in a few lines of text."], [2.93, "I add one more line, and the new part finds its place."], [6.16, "Flow charts work the same way."], [8.1, "And so do sequences."]],
    acts: [
      { at: 0.42, on: "#demo [role=group][aria-label='What to show'] button:nth-child(1)", until: PRESSED, show: "#demo [role=region]" },
      { at: 3.18, on: "#demo textarea", type: "6. bus --> reports", show: "#demo [role=region]" },
      { at: 6.41, on: "#demo [role=group][aria-label='What to show'] button:nth-child(2)", until: PRESSED, show: "#demo [role=region]" },
      { at: 8.35, on: "#demo [role=group][aria-label='What to show'] button:nth-child(4)", until: PRESSED, show: "#demo [role=region]" },
    ],
  },
  {
    id: "play", title: "A diagram that explains itself", seconds: 7.88, view: "#play",
    says: [[0, "A diagram can explain itself, step by step."], [3.15, "You can also send live traffic through it."], [5.41, "Or you switch off one part, and see what breaks."]],
    acts: [
      { at: 3.6, on: "#play [role=group] button:nth-child(2)", until: PRESSED, show: "#play iframe" },
      { at: 5.86, on: "#play [role=group] button:nth-child(3)", until: PRESSED, show: "#play iframe" },
    ],
  },
  {
    id: "styles", title: "One diagram, ten styles", seconds: 7.23, view: "#styles",
    says: [[0, "The same diagram has ten styles."], [2.4, "This one is drawn by hand."], [4.16, "This is a blueprint."], [5.53, "And this one is for a client."]],
    acts: [
      { at: 2.45, on: "#styles [role=group] button:nth-child(4)", until: PRESSED, show: "#styles [role=img]" },
      { at: 4.21, on: "#styles [role=group] button:nth-child(7)", until: PRESSED, show: "#styles [role=img]" },
      { at: 5.58, on: "#styles [role=group] button:nth-child(1)", until: PRESSED, show: "#styles [role=img]" },
    ],
  },
  {
    id: "why", title: "The easy part", seconds: 8.55, view: "#why",
    says: [[0, "You don't have to line up boxes any more."], [2.4, "The cloud icons are already here."], [4.52, "And it can read the files that you have, like Terraform and Kubernetes."]],
    acts: [
      { at: 2.65, on: "#why article:nth-of-type(3)", see: true },
      { at: 4.97, on: "#why article:nth-of-type(4)", see: true },
    ],
  },
  {
    id: "samples", title: "Start from a sample", seconds: 5.7, view: "#samples",
    says: [[0, "You can start from one of thirty-four samples."], [2.64, "These are for Azure."], [3.98, "And these are for Kubernetes."]],
    acts: [
      { at: 2.69, on: "#samples [role=group] button:nth-child(2)", until: PRESSED },
      { at: 4.03, on: "#samples [role=group] button:nth-child(4)", until: PRESSED },
    ],
  },
  {
    id: "ai", title: "Your AI draws, you decide", seconds: 5.59, view: "#ai",
    says: [[0, "Your AI can draw, too."], [1.73, "You see every change first, and nothing changes before you accept it."]],
  },
  {
    id: "vscode", title: "In the file you are in", seconds: 5.01, view: "#vscode",
    says: [[0, "In VS Code, the diagram is right beside your file."], [3.54, "You can present it there, too."]],
  },
  {
    id: "together", title: "The apps work together", seconds: 10.7, view: "main > section:last-child > :last-child",
    says: [[0, "You draw it once, and use it in more places."], [2.69, "In a document, with md2docs."], [5.32, "On a slide, with md2slides."], [7.82, "And Md2Magic shows all of it on one page."]],
    apps: ["", "md2docs", "md2slides", "Md2Magic"],
  },
  {
    id: "end", title: "That's the tour", seconds: 4.85, view: "main > section:last-child > :last-child",
    says: [[0, "That's the tour."], [1.22, "Press Draw a diagram. It's free, and you don't need an account."]],
  },
];
