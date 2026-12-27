import crypto from "node:crypto";

/** What a saved voice says about itself. The format is described in apps/web/src/lib/voice-file.ts. */
export function headOf(bytes: Uint8Array): { v: 1; voice: string; hash: string } | null {
  try {
    const all = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const head = JSON.parse(all.subarray(4, 4 + all.readUInt32LE(0)).toString("utf8"));
    return head.v === 1 ? head : null;
  } catch {
    return null;
  }
}

/** Which text a voice was made for. */
export const hashOf = (text: string) => crypto.createHash("sha256").update(text.replace(/\r\n?/g, "\n")).digest("hex");

/**
 * A voice can be beside its file, or on the branch for voices. The one that was made for this very text is right;
 * without one, the one beside the file has most of it.
 */
export async function rightVoice<T extends Uint8Array>(hash: string | undefined, beside: () => Promise<T | null>, branch: () => Promise<T | null>): Promise<T | null> {
  const near = await beside();
  if (near && (!hash || headOf(near)?.hash === hash)) return near;
  const far = await branch();
  return far && (!near || headOf(far)?.hash === hash) ? far : near;
}
