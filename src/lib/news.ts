import type { Api } from "./api.ts";
import { type Diff, diff } from "./diff.ts";

/* What is new in an API since a version of it. */

export interface ModelNews { added: string[]; changed: string[]; removed: string[] }
export interface News { d: Diff; models: ModelNews }
export function modelNews(was: Api, is: Api): ModelNews {
  // A schema that contains itself can't be written as text. Its endpoints still say what is different.
  const text = (x: unknown) => { try { return JSON.stringify(x); } catch { return ""; } };
  const [old, now] = [Object.keys(was.models), Object.keys(is.models)];
  return {
    added: now.filter((m) => !Object.hasOwn(was.models, m)),
    changed: now.filter((m) => Object.hasOwn(was.models, m) && text(was.models[m]) !== text(is.models[m])),
    removed: old.filter((m) => !Object.hasOwn(is.models, m)),
  };
}
export const newsOf = (was: Api, is: Api): News => ({ d: diff(was, is), models: modelNews(was, is) });

/** The newest of the older versions where an endpoint was different, so that a commit about a typing mistake does not hide what is new. `older` has the newest first. */
export function lastDifferent<T extends { api: Api }>(older: T[], is: Api): T | undefined {
  return older.find((x) => diff(x.api, is).ops.length) ?? older[0];
}
