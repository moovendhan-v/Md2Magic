import type { Stop } from "@/components/page-tour";

const PRESSED = ["aria-pressed", "true"] as const;
const tab = (n: number) => `#demo [role=group][aria-label='What to show'] button:nth-child(${n})`;

/** What the tour of the front page shows and says. The words are recorded in public/tour. */
export const STOPS: Stop[] = [
  { id: "hello", title: "Welcome", seconds: 5.33, view: "main h1", says: [[0, "Hi! This page turns text into images."], [2.98, "Let me show you. You can stop me any time."]] },
  {
    id: "demo", title: "Text becomes images", seconds: 9.58, view: "#demo",
    says: [[0, "On one side, you see the text."], [2.11, "On the other, your browser draws the images, in every size."], [5.93, "This is a tip with code."], [7.61, "And this is a thumbnail for a video."]],
    acts: [
      { at: 0.4, on: tab(1), until: PRESSED, show: "#demo figure" },
      { at: 6, on: tab(2), until: PRESSED, show: "#demo figure" },
      { at: 7.8, on: tab(3), until: PRESSED, show: "#demo figure" },
    ],
  },
  {
    id: "change", title: "Change it like any text", seconds: 3.94, view: "#demo",
    says: [[0, "I change one word in the text."], [2.13, "And every image changes with it."]],
    acts: [{ at: 0.5, on: "#demo textarea", type: " old", after: "**half** of our", show: "#demo figure" }],
  },
  { id: "blog", title: "From a blog post", seconds: 7.53, view: "#blog", says: [[0, "Few people read a long blog post."], [2.45, "So paste yours here, and it becomes one long image."], [5.94, "Or a carousel, or a video."]] },
  { id: "sizes", title: "Every size", seconds: 4.96, view: "#sizes", says: [[0, "Every place wants another size."], [2.16, "You write the words once, and each size is set again."]] },
  { id: "ai", title: "Your AI writes it", seconds: 5.36, view: "#ai", says: [[0, "And you don't have to write it yourself."], [2.08, "Your AI knows the rules, and writes the whole post for you."]] },
  { id: "layouts", title: "It finds the right look", seconds: 5, view: "#layouts", says: [[0, "A list becomes cards. A table becomes a chart."], [3.38, "And code gets its own window."]] },
  {
    id: "private", title: "On your own computer", seconds: 4.09, view: "#faq",
    says: [[0, "So where do your pictures go?"], [1.87, "Nowhere. Your own browser draws all of it."]],
    acts: [{ at: 1.2, on: "#faq div > div:nth-child(2) button", until: ["aria-expanded", "true"] }],
  },
  {
    id: "together", title: "The apps work together", seconds: 11.06, view: "main > section:last-child > :last-child",
    says: [[0, "And the apps work together."], [1.69, "md2arch draws the diagrams in your images."], [5.26, "md2slides brings the slides."], [7.84, "And md2video turns the same post into a film."]],
    apps: ["", "md2arch", "md2slides", "md2video"],
  },
  { id: "end", title: "That's the tour", seconds: 3.37, view: "main > section:last-child > :last-child", says: [[0, "That's the tour."], [1.29, "It's free. Now make your first image."]] },
];
