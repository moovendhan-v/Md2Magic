/**
 * The voice of one Markdown file, saved in its repository so that nobody has to make it again. It is on a branch of its
 * own, `md2magic-voice`, at the path of the file with `.voice` after it:
 *
 *   4 bytes: the length of the header, the low byte first
 *   the header, as JSON: { v: 1, voice, hash, lines: [[text, bytes], ...] }
 *   the sound of each line, one after the other, as MP3: that plays in every browser, and in VS Code, which has no Opus
 *
 * `hash` says which text of the file it was made for. The lines that a later text still has can be used as they are.
 */
export interface VoiceFile {
  voice: string;
  hash: string;
  lines: Map<string, Blob>;
}
export const TYPE = "audio/mpeg";
const RATE = 24_000;
/** Thousand bits a second. Enough for one voice. */
const BITS = 40;

export async function hashOf(text: string) {
  const sum = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.replace(/\r\n?/g, "\n")));
  return [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function pack({ voice, hash, lines }: VoiceFile): Promise<Uint8Array<ArrayBuffer>> {
  const head = new TextEncoder().encode(JSON.stringify({ v: 1, voice, hash, lines: [...lines].map(([text, sound]) => [text, sound.size]) }));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, head.length, true);
  return new Uint8Array(await new Blob([size, head, ...lines.values()]).arrayBuffer());
}

/** Null for what is not such a file, or is not complete. */
export function unpack(bytes: Uint8Array<ArrayBuffer>): VoiceFile | null {
  try {
    let at = 4 + new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
    const { v, voice, hash, lines } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, at)));
    if (v !== 1 || typeof voice !== "string" || typeof hash !== "string" || !Array.isArray(lines)) return null;
    const found = new Map<string, Blob>();
    for (const [text, size] of lines) {
      if (typeof text !== "string" || !Number.isInteger(size) || size < 1 || at + size > bytes.length) return null;
      found.set(text, new Blob([bytes.subarray(at, (at += size))], { type: TYPE }));
    }
    return { voice, hash, lines: found };
  } catch {
    return null;
  }
}

/** A made line, which is a WAV of about 48 kB for each second, in about 5 kB. */
export async function small(sound: Blob): Promise<Blob> {
  if (sound.type === TYPE) return sound;
  const heard = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await sound.arrayBuffer());
  return mp3(heard.getChannelData(0));
}

/** Loaded only by who saves a voice. */
export async function mp3(samples: Float32Array): Promise<Blob> {
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(1, RATE, BITS);
  const whole = Int16Array.from(samples, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767));
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (let i = 0; i < whole.length; i += 1152) parts.push(new Uint8Array(encoder.encodeBuffer(whole.subarray(i, i + 1152))));
  parts.push(new Uint8Array(encoder.flush()));
  return new Blob(parts, { type: TYPE });
}
