import type * as React from "react";

/** What can be dragged in the app. The kind is in the name, because a page may only read the rest once it is dropped. */
export const CARRIES = ["extra", "layout", "own", "page"] as const;
export type Carries = (typeof CARRIES)[number];
const type = (kind: Carries) => `text/md2image-${kind}`;
export function carry(e: React.DragEvent, kind: Carries, value: string) {
  e.dataTransfer.setData(type(kind), value);
  e.dataTransfer.effectAllowed = "copyMove";
}
export const carried = (e: React.DragEvent) => CARRIES.find((k) => e.dataTransfer.types.includes(type(k)));
export const valueOf = (e: React.DragEvent, kind: Carries) => e.dataTransfer.getData(type(kind));
