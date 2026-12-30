import { connect, type FromPage, hear, type ToPage } from "./host.ts";

/* In Md2Magic, md2api is in a frame. Md2Magic has the login, reads the file, and answers here. No token ever comes here. */

let hub: string | undefined;
export const say = (m: object) => { if (hub) parent.postMessage(m, hub); };
export const closeHub = () => say({ type: "md2magic:close" });

/** The page works as inside of a program, only that it does by itself what a website may do. */
export const openHub = (file: string, dark: boolean) => connect({ program: "Md2Magic", file, logo: "/logo.svg", dark, web: true }, (m: FromPage) => { if (m.type === "ask" && m.what !== "send") say({ ...m, type: "md2api:ask" }); });

/** Only the page around this one is heard, and only the first origin that writes. It can be any page: it gives the text itself. */
export function listen(on: (m: { type: string } & Record<string, unknown>) => void): () => void {
  const get = (e: MessageEvent) => {
    if (e.source !== parent || parent === window || typeof e.data?.type !== "string") return;
    hub ??= e.origin;
    if (e.origin !== hub) return;
    if (e.data.type === "md2api:answer") hear({ ...e.data, type: "answer" } as ToPage);
    else on(e.data);
  };
  addEventListener("message", get);
  // Nothing is in it, so everyone may hear it.
  parent.postMessage({ type: "md2magic:ready" }, "*");
  return () => removeEventListener("message", get);
}
