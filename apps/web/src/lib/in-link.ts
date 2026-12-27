/** A whole file inside the address, after "#md=": gzip, then base64 for addresses. Browsers send that part to no server. */
const START = "#md=";
/** As long as a page with a short link may be. What unpacks to much more is not read to its end. */
const MOST = 200_000;

/** The text in this address. Null when there is none; it throws when the address was cut or changed. */
export async function textIn(hash: string): Promise<string | null> {
  if (!hash.startsWith(START)) return null;
  const packed = Uint8Array.from(atob(hash.slice(START.length).replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  const reader = new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.length;
    if (size > MOST) {
      void reader.cancel();
      throw new Error("The page is too long");
    }
    parts.push(part.value);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(await new Blob(parts).arrayBuffer());
}
