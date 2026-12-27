/** One video for each topic, one after the other. What to say and do between them. */
import { fileName } from "./record.ts";

/** Why a recording ends: its topic is over, it broke off, or someone pressed a button. */
export type How = "over" | "broken" | "skip" | "stop" | "cancel";
/** What became of a topic. Without a file, `note` says why. */
export interface Made {
  title: string;
  name: string;
  seconds: number;
  file: Blob | null;
  note: string;
}

/** The files stay in the order of the topics, wherever they are listed. */
export const nameIn = (at: number, title: string, format: string, type: string) =>
  `${String(at + 1).padStart(2, "0")}-${videoName(title, format, type)}`;
export const videoName = (title: string, format: string, type: string) =>
  `${fileName(title)}${format === "wide" ? "" : `-${format}`}.${type.includes("mp4") ? "mp4" : "webm"}`;

/** What is kept of a recording. Null: it is not worth a word, since it had not begun when someone ended all of it. */
export function keep(how: How, at: number, title: string, format: string, seconds: number, file: Blob | null): Made | null {
  const name = nameIn(at, title, format, file?.type ?? "");
  if (how === "skip") return { title, name, seconds: 0, file: null, note: "Skipped" };
  if (how === "cancel" || (how === "stop" && !file)) return null;
  return { title, name, seconds, file, note: !file ? "Could not be recorded" : how === "over" ? "" : "Ends early" };
}

/** Whether another one follows. `shared`: the browser still lets the tab be recorded. */
export const goesOn = (how: How, at: number, of: number, shared: boolean) => shared && how !== "stop" && how !== "cancel" && at + 1 < of;

export const minutes = (ms: number) => `about ${Math.max(1, Math.round(ms / 60_000))} min`;
