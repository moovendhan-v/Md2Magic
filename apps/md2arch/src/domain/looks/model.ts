/* What the drawing code of the named styles works on. It is shared with md2docs, so both apps draw the same picture. */

export interface Run { text: string; bold: boolean }

export interface Box {
  type: "card" | "group" | "row" | "column";
  id: string;
  label: string;
  /* small text, one entry per line as written */
  notes: string[];
  attrs: Record<string, string>;
  children: Box[];
  parent?: Box;
  x: number; y: number; w: number; h: number;
  /* the least room it needs */
  minW: number; minH: number;
}

export const ANCHORS = ["right", "right-top", "right-bottom", "left", "left-top", "left-bottom", "bottom", "bottom-left", "bottom-right", "top", "top-left", "top-right"];

export interface Edge {
  from: string;
  to: string;
  label: string;
  steps: string[];
  /* "1+6." stands apart on the line, "1, 6." shares one mark */
  apart: boolean;
  dashed: boolean;
  both: boolean;
  color?: string;
  fromAt?: string;
  toAt?: string;
}

export interface Legend { label: string; style: string; color?: string }

export interface Architecture {
  title: string;
  direction: "right" | "down";
  /* whether the block says its direction itself */
  said: boolean;
  /* the named style, see looks.ts */
  style: string;
  root: Box;
  boxes: Map<string, Box>;
  edges: Edge[];
  legend: Legend[];
}

const COLORS: Record<string, string> = {
  blue: "#1d4ed8", navy: "#0b2265", green: "#0f766e", teal: "#0891b2", olive: "#5b7a0c", lime: "#4d7c0f", purple: "#7c3aed", violet: "#7c3aed",
  orange: "#c2410c", amber: "#b45309", red: "#dc2626", pink: "#be185d", gray: "#64748b", grey: "#64748b", black: "#232f3e", dark: "#232f3e",
};
export const colorOf = (c = "") => (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : COLORS[c.toLowerCase()]);

/* `+ **new** panel` → runs */
export const boldRuns = (text: string): Run[] =>
  text.split(/\*\*(.+?)\*\*/).map((part, i) => ({ text: part, bold: i % 2 === 1 })).filter((r) => r.text);
