"use client";

import { useState } from "react";
import type { CanvasActions } from "@/components/diagram/selection-bar";
import type { Selection } from "@/components/diagram/selection";
import { serviceOf, type Service } from "@/data/services";
import { fullLabel, parse } from "@/domain/dsl/parse";
import type { Diagram } from "@/domain/dsl/types";
import { addGroup, addNode, connect, duplicateNode, editEdge, editGroup, editNode, moveTo, nameNode, nudge, removeNode, splitEdge, ungroup, type Look, type Place } from "@/domain/editor/node-edit";
import { clearSteps, continueSteps, numberSteps, shiftSteps, tidySteps } from "@/domain/editor/steps";
import { layout, type Scene } from "@/domain/layout";
import { freeSteps } from "@/domain/layout/moved";

interface Editing {
  /** What is selected belongs to one document. */
  id: string;
  source: string;
  /** The text as it is drawn now, which may be turned to suit the screen. */
  asSeen: string;
  diagram: Diagram;
  scene: Scene | null;
  /** Only looking: nothing is selected. */
  off: boolean;
  /** The text at this moment, after something took a while. */
  latest(): string;
  /** An undo step of its own, or together with the one before. */
  change(next: string, joined?: boolean): void;
  onLine?(line: number): void;
}

const lookOf = (s: Service): Look => ({ label: s.name, icon: s.icon, shape: s.shape, color: s.color });

/** What can be done to a diagram on the canvas, wherever its text is kept. */
export function useCanvasEdit({ id, source, asSeen, diagram, scene, off, latest, change, onLine }: Editing) {
  const [picked, setPicked] = useState<{ doc: string; selection: Selection; naming?: string; fresh?: boolean } | null>(null);
  const mine = picked?.doc === id ? picked : null;
  const selection = off ? null : (mine?.selection ?? null);
  const choose = (next: Selection | null) => setPicked(next && { doc: id, selection: next });

  /** Select something just added; a placeholder name is asked for at once. */
  const added = (kind: "node" | "group", r: { source: string; id: string }, name = false) => {
    change(r.source);
    setPicked({ doc: id, selection: { kind, id: r.id }, ...(name ? { naming: r.id, fresh: true } : {}) });
  };
  const place = (s: Service, at: Place) => {
    if (s.boundary) return addGroup(source, lookOf(s), { group: at.group });
    const r = addNode(source, diagram.kind, lookOf(s), at);
    // In a numbered diagram, what is added is the next step.
    return at.from ? { ...r, source: continueSteps(r.source, diagram.edges.length) } : r;
  };
  /** After something went, the numbers close up, if they had no gaps before. */
  const without = (next: string) => (tidySteps(source) === source ? tidySteps(next) : next);
  const wrap = (ids: string[], s: Service) => added("group", addGroup(source, lookOf(s), { around: ids }), s.unnamed);

  const actions: CanvasActions = {
    add: (s, at) => added(s.boundary ? "group" : "node", place(s, at), s.unnamed),
    insert: (index, s) => {
      const r = splitEdge(source, index, diagram.kind, lookOf(s));
      added("node", { ...r, source: shiftSteps(r.source, index) }, s.unnamed);
    },
    number: (clear) => change(clear ? clearSteps(source) : numberSteps(source)),
    replace: (node, s) => {
      const old = scene?.nodes.find((n) => n.id === node);
      // Keep a name the user gave; a service's own name follows the service.
      const own = !old || old.label === serviceOf(old.icon)?.name;
      change(editNode(source, node, { icon: s.icon, shape: s.shape ?? (s.provider === "general" ? undefined : "box"), ...(own ? { label: old ? fullLabel({ ...old, label: s.name }) : s.name } : {}) }));
    },
    write: (at) => added("node", addNode(source, diagram.kind, { label: "Text", shape: "text" }, at), true),
    wrap,
    duplicate: (node) => added("node", duplicateNode(source, node)),
    connect: (from, to, at) => {
      change(continueSteps(connect(source, from, to, at), diagram.edges.length));
      choose({ kind: "edge", index: diagram.edges.length });
    },
    rename: (what, label) => {
      if (!mine) return;
      const kind = mine.selection.kind === "group" ? "group" : "node";
      if (mine.fresh) {
        const named = nameNode(source, what, label);
        // Naming completes the adding, so one undo takes back both.
        change(named.source, true);
        return choose({ kind, id: named.id });
      }
      change(kind === "group" ? editGroup(source, what, { label }) : editNode(source, what, { label }));
    },
    style: (s, look) => {
      if (s.kind === "group") change(editGroup(source, s.id, look));
      else if (s.kind !== "edge") change((s.kind === "many" ? s.ids : [s.id]).reduce((text, node) => editNode(text, node, look), source));
    },
    move: (ids, dx, dy) => change(ids.reduce((text, node) => nudge(text, node, dx, dy), asSeen)),
    moveTo: (what, group, at) => {
      const next = moveTo(asSeen, what, group);
      // Its new place is counted from where it would go by itself in there.
      void layout(parse(next).diagram).then((there) => {
        if (latest() !== source) return;
        const own = [...there.nodes, ...there.groups].find((x) => x.id === what);
        const into = there.groups.find((g) => g.id === group);
        if (!own || !at) return change(next);
        change(nudge(next, what, ...freeSteps(there, what, at.x + (into?.x ?? 0) - own.x, at.y + (into?.y ?? 0) - own.y)));
      }, () => change(next));
    },
    edge: (index, look) => change(editEdge(look.path ? asSeen : source, index, look)),
    remove: (s, deep) => {
      if (s.kind === "edge") change(without(editEdge(source, s.index, null)));
      else if (s.kind === "group" && !deep) change(without(ungroup(source, s.id)));
      else change(without((s.kind === "many" ? s.ids : [s.id]).reduce(removeNode, source)));
      choose(null);
    },
    showCode: onLine && ((s) => {
      const line = (s.kind === "node" || s.kind === "group") && (scene?.nodes.find((n) => n.id === s.id) ?? scene?.groups.find((g) => g.id === s.id))?.line;
      if (line) onLine(line);
    }),
  };

  /** A click in the palette. What is selected decides where it goes, and stays selected to add more. */
  const pick = (s: Service) => {
    const sel = selection?.kind === "node" && selection.quiet ? null : selection;
    if (s.boundary && (sel?.kind === "node" || sel?.kind === "many")) return wrap(sel.kind === "node" ? [sel.id] : sel.ids, s);
    if (sel?.kind === "edge") return actions.insert(sel.index, s);
    const at: Place = sel?.kind === "node" ? { from: sel.id } : sel?.kind === "group" ? { group: sel.id } : {};
    const r = place(s, at);
    if (s.boundary || s.unnamed) return added(s.boundary ? "group" : "node", r, s.unnamed);
    change(r.source);
    if (!sel || sel.kind === "many") choose({ kind: "node", id: r.id, quiet: true });
  };

  return {
    selection,
    choose,
    actions,
    pick,
    naming: mine?.naming ?? null,
    setNaming: (what: string | null) => {
      if (what) setPicked({ doc: id, selection: { kind: scene?.nodes.some((n) => n.id === what) ? "node" : "group", id: what }, naming: what });
      else setPicked((p) => p && { doc: p.doc, selection: p.selection });
    },
  };
}
