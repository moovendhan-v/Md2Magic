import type { Meaning } from "./meaning";

let model: Promise<Meaning> | undefined;
/** A small table of what words mean (3.8 MB). It is fetched with the first search, and the search happens here. */
export function meaningModel(): Promise<Meaning> {
  model ??= Promise.all([fetch("/model.bin").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))), import("./meaning")]).then(([file, m]) => m.readModel(file));
  model.catch(() => (model = undefined));
  return model;
}
