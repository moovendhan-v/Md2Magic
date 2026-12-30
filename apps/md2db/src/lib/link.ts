/* A small file can be inside its own link, packed. It is after the "#", which a browser sends to no server. */

const MOST = 1_000_000;
async function through(bytes: BlobPart, how: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes]).stream().pipeThrough(how).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (let r = await reader.read(); !r.done; r = await reader.read()) {
    // A few bytes can unpack to very many.
    if ((size += r.value.length) > MOST) { await reader.cancel(); throw new Error("Too large"); }
    parts.push(r.value);
  }
  return new Uint8Array(await new Blob(parts as BlobPart[]).arrayBuffer());
}
export async function pack(text: string): Promise<string> {
  const bytes = await through(new TextEncoder().encode(text), new CompressionStream("gzip"));
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
export async function unpack(packed: string): Promise<string> {
  const s = atob(packed.replaceAll("-", "+").replaceAll("_", "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(await through(Uint8Array.from(s, (c) => c.charCodeAt(0)), new DecompressionStream("gzip")));
}
