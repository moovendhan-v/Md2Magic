import type * as React from "react";

/** What can be dragged into a film. The kind is in the name, because a page may only read the rest once it is dropped. */
export const CARRIES = ["scene", "effect", "own", "enter", "extra"] as const;
export type Carries = (typeof CARRIES)[number];
const type = (kind: Carries) => `text/md2video-${kind}`;
export function carry(e: React.DragEvent, kind: Carries, value: string) {
  e.dataTransfer.setData(type(kind), value);
  e.dataTransfer.effectAllowed = "copy";
}
export const carried = (e: React.DragEvent) => CARRIES.find((k) => e.dataTransfer.types.includes(type(k)));
export const valueOf = (e: React.DragEvent, kind: Carries) => e.dataTransfer.getData(type(kind));
/** Lies on a scene, and is not one itself. */
export const goesOn = (kind: Carries) => kind === "enter" || kind === "extra";
