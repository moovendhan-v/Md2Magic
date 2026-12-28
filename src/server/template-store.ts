import "server-only";
import type { TemplateStoreApi } from "@/engine/engine";
import { getServerEngine } from "@/engine/server";
import { builtinTemplates } from "@/services/templates/seed";

let store: Promise<TemplateStoreApi> | null = null;

/** The built-in catalog in the Wasm store, one for each running copy of the server. Nothing on the web may write to it. */
export function serverTemplateStore(): Promise<TemplateStoreApi> {
  store ??= getServerEngine().then(async (engine) => {
    const created = engine.createStore();
    created.loadMany(await builtinTemplates());
    return created;
  });
  store.catch(() => (store = null));
  return store;
}
