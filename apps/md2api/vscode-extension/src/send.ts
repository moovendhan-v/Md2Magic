import type { Head, Sent } from "../../src/lib/host";

/** Sends what somebody wrote into the page, when they press Send. A program has no CORS, so any API answers. */
export async function send(r: Sent, signal: AbortSignal, onHead: (h: Head) => void, onPiece: (data?: Uint8Array) => void) {
  if (!/^https?:\/\//i.test(r.url)) throw new Error("Only http and https are sent.");
  const res = await fetch(r.url, { method: r.method, headers: r.headers, body: r.body as Uint8Array<ArrayBuffer> | undefined, signal }).catch((e: Error & { cause?: { message?: string; code?: string; errors?: { message?: string }[] } }) => {
    if (signal.aborted) throw e;
    throw new Error(`Nobody answers at ${new URL(r.url).host}. ${e.cause?.message || e.cause?.errors?.[0]?.message || e.cause?.code || e.message}`);
  });
  onHead({ status: res.status, words: res.statusText, headers: [...res.headers], url: res.redirected ? res.url : undefined });
  if (res.body) for await (const piece of res.body) onPiece(piece as Uint8Array);
  onPiece();
}
