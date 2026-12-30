/* The text of an ```architecture block → a tree of boxes and the lines between them.
   The language is md2arch's, plus where things stand (row, column) and how they look. */

import { lookIn } from "./looks";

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

const ID = String.raw`[A-Za-z_][\w.-]*?`;
const ARROW = /\s*(<->|-->|->)\s*/;
const DECL = new RegExp(String.raw`^(${ID})?(?:\s*"([^"]*)")?(?:\s*\[((?:"[^"]*"|[^\]"])*)\])?\s*(\{)?$`);
const STEPS = /^(\d{1,3}[a-z]?(?:\s*[,+]\s*\d{1,3}[a-z]?)*)[.)]\s+/i;
const STYLE = /\s*\[((?:\s*(?:color|from|to|path)\s*:\s*[#\w+-]+\s*,?)+)\]$/;

/* Cut a `#` comment, but not one inside quotes or a colour such as #0ea5e9. */
function stripComment(line: string) {
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted;
    else if (!quoted && line[i] === "#" && (i === 0 || /\s/.test(line[i - 1])) && !/^#[0-9a-f]{3,8}\b/i.test(line.slice(i))) return line.slice(0, i);
  }
  return line;
}

function readAttrs(raw = "") {
  const out: Record<string, string> = {};
  for (const m of raw.matchAll(/([\w-]+)\s*:\s*(?:"([^"]*)"|([^,"]*))/g)) out[m[1].toLowerCase()] = (m[2] ?? m[3]).trim();
  return out;
}

const splitLabel = (text: string) => {
  const [label, ...notes] = text.split("|").map((s) => s.trim());
  return { label, notes: notes.filter(Boolean) };
};

/* `+ **new** panel` → runs */
export const boldRuns = (text: string): Run[] =>
  text.split(/\*\*(.+?)\*\*/).map((part, i) => ({ text: part, bold: i % 2 === 1 })).filter((r) => r.text);

export class ArchitectureError extends Error {}

export function parseArchitecture(source: string, lenient = false): Architecture {
  const box = (type: Box["type"], id: string, label = "", attrs = {}): Box =>
    ({ type, id, ...splitLabel(label), attrs, children: [], x: 0, y: 0, w: 0, h: 0, minW: 0, minH: 0 });
  const root = box("group", "");
  const boxes = new Map<string, Box>();
  const out: Architecture = { title: "", direction: "right", said: false, style: "", root, boxes, edges: [], legend: [] };
  const implicit = new Set<string>();
  const stack = [root];
  const put = (b: Box, into: Box) => { b.parent = into; into.children.push(b); };

  const read = (raw: string, index: number) => {
    const line = stripComment(raw).trim();
    const fail = (message: string) => { throw new ArchitectureError(`Line ${index + 1}: ${message}`); };
    if (!line) return;
    if (line === "}") {
      if (stack.length < 2) fail("this } closes nothing");
      stack.pop();
      return;
    }

    const named = lookIn(line);
    if (named) { out.style ||= named; return; }

    const bare = line.replace(/"[^"]*"/g, '""');
    const isEdge = ARROW.test(bare);
    const directive = /^(diagram|title|direction)\s+(.+)$/.exec(line);
    if (directive && !isEdge) {
      const [, key, value] = directive;
      if (key === "title") out.title = value.replace(/^"|"$/g, "");
      else if (key === "direction") { out.direction = value === "down" ? "down" : "right"; out.said = true; }
      else if (value === "erd" || value === "sequence") fail(`a diagram of the kind "${value}" is drawn by md2arch`);
      return;
    }

    const legend = /^legend\s+"([^"]*)"(?:\s*\[([^\]]*)\])?$/.exec(line);
    if (legend) {
      const attrs = readAttrs(legend[2]);
      out.legend.push({ label: legend[1], style: attrs.style || (legend[2] === undefined ? "text" : "card"), color: colorOf(attrs.color) });
      return;
    }

    const block = /^(group|row|column)\b\s*(.*)$/.exec(line);
    if (block && !isEdge && block[2].endsWith("{")) {
      const m = DECL.exec(block[2]) || fail(`expected: ${block[1]} id "Label" {`);
      const [, id = "", label, attrs] = m!;
      const b = box(block[1] as Box["type"], id, label ?? (block[1] === "group" ? id : ""), readAttrs(attrs));
      if (id) {
        const old = boxes.get(id);
        if (old && !implicit.has(id)) fail(`"${id}" is used twice`);
        if (old) old.parent!.children.splice(old.parent!.children.indexOf(old), 1);
        implicit.delete(id);
        boxes.set(id, b);
      }
      put(b, stack.at(-1)!);
      stack.push(b);
      return;
    }

    if (isEdge) {
      const numbered = STEPS.exec(line);
      let rest = numbered ? line.slice(numbered[0].length) : line;
      const styled = STYLE.exec(rest);
      const attrs = readAttrs(styled?.[1]);
      if (styled) rest = rest.slice(0, styled.index);
      for (const side of [attrs.from, attrs.to]) if (side && !ANCHORS.includes(side)) fail(`"${side}" is not a side. Use right, left, top or bottom, or a place on it such as top-left`);
      const colon = rest.indexOf(":");
      const parts = (colon < 0 ? rest : rest.slice(0, colon)).trim().split(ARROW);
      const label = colon < 0 ? "" : rest.slice(colon + 1).trim().replace(/^"|"$/g, "");
      const ids = parts.filter((_, i) => i % 2 === 0);
      if (ids.some((id) => !new RegExp(`^${ID}$`).test(id))) fail("expected: from -> to : label");
      for (const id of ids) {
        if (boxes.has(id)) continue;
        const b = box("card", id, id);
        boxes.set(id, b);
        implicit.add(id);
        put(b, root);
      }
      const steps = numbered ? numbered[1].toLowerCase().split(/\s*[,+]\s*/) : [];
      ids.slice(1).forEach((to, i) => {
        const arrow = parts[i * 2 + 1];
        out.edges.push({
          from: ids[i], to, label, dashed: arrow === "-->", both: arrow === "<->", apart: Boolean(numbered?.[1].includes("+")),
          // along a chain each line is the next step
          steps: steps.map((s) => s.replace(/\d+/, (n) => String(Number(n) + i))),
          color: colorOf(attrs.color),
          fromAt: i === 0 ? attrs.from : undefined,
          toAt: i === ids.length - 2 ? attrs.to : undefined,
        });
      });
      return;
    }

    const m = DECL.exec(line);
    if (!m || m[4] || !m[1]) return fail("this line can't be read");
    const [, id, label, attrText] = m;
    const old = boxes.get(id);
    if (old?.type === "group") fail(`"${id}" is already a group`);
    if (old && implicit.has(id)) {
      old.parent!.children.splice(old.parent!.children.indexOf(old), 1);
      implicit.delete(id);
    } else if (old) {
      // said again, to add to it
      if (label !== undefined) Object.assign(old, splitLabel(label));
      Object.assign(old.attrs, readAttrs(attrText));
      return;
    }
    const b = old ?? box("card", id, id);
    if (label !== undefined) Object.assign(b, splitLabel(label));
    b.attrs = readAttrs(attrText);
    boxes.set(id, b);
    put(b, stack.at(-1)!);
  };
  source.split(/\r?\n/).forEach((raw, index) => {
    try { read(raw, index); } catch (err) { if (!lenient) throw err; }
  });

  if (stack.length > 1 && !lenient) throw new ArchitectureError(`"${stack.at(-1)!.label || stack.at(-1)!.type}" is not closed with }`);
  if (!boxes.size) throw new ArchitectureError("nothing to draw yet");
  return out;
}
