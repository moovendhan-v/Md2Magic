/**
 * The voice of one Markdown file, saved in its repository so that nobody has to make it again. It is on a branch of its
 * own, `md2magic-voice`, at the path of the file with `.voice` after it:
 *
 *   4 bytes: the length of the header, the low byte first
 *   the header, as JSON: { v: 1, voice, hash, lines: [[text, bytes], ...] }
 *   the sound of each line, one after the other: WebM with Opus
 *
 * `hash` says which text of the file it was made for. The lines that a later text still has can be used as they are.
 */
export interface VoiceFile {
  voice: string;
  hash: string;
  lines: Map<string, Blob>;
}
export const TYPE = "audio/webm; codecs=opus";
const RATE = 24_000;
/** Bits a second. Enough for one voice. */
const BITS = 24_000;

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

type Bytes = Uint8Array<ArrayBuffer>;
const join = (parts: Bytes[]): Bytes => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
};
const ascii = (s: string): Bytes => Uint8Array.from(s, (c) => c.charCodeAt(0));
/** A whole number in as few bytes as it needs, the high one first. */
const whole = (n: number): Bytes => {
  const out: number[] = [];
  do out.unshift(n % 256);
  while ((n = Math.floor(n / 256)));
  return Uint8Array.from(out);
};
const real = (n: number): Bytes => {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setFloat64(0, n);
  return out;
};
/** One element of WebM: its id, its length in four bytes, and what is in it. */
const el = (id: number, ...inside: Bytes[]): Bytes => {
  const body = join(inside);
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, 0x10000000 + body.length);
  return join([whole(id), size, body]);
};
/** The time of a packet in a cluster has two bytes, so a cluster is at most this long, in milliseconds. */
const CLUSTER = 30_000;

/** Packets of Opus as a file that browsers play. `at` and `ms` are in milliseconds. */
export function webm(packets: { at: number; data: Bytes }[], head: Bytes, ms: number): Bytes {
  const clusters: Bytes[] = [];
  for (let i = 0; i < packets.length; ) {
    const start = Math.round(packets[i].at);
    const blocks: Bytes[] = [];
    for (; i < packets.length && packets[i].at - start < CLUSTER; i++) {
      const t = Math.round(packets[i].at) - start;
      blocks.push(el(0xa3, Uint8Array.of(0x81, t >> 8, t & 255, 0x80), packets[i].data));
    }
    clusters.push(el(0x1f43b675, el(0xe7, whole(start)), ...blocks));
  }
  const skip = Math.round((new DataView(head.buffer, head.byteOffset).getUint16(10, true) / 48_000) * 1e9);
  return join([
    el(0x1a45dfa3, el(0x4286, whole(1)), el(0x42f7, whole(1)), el(0x42f2, whole(4)), el(0x42f3, whole(8)), el(0x4282, ascii("webm")), el(0x4287, whole(4)), el(0x4285, whole(2))),
    el(0x18538067,
      el(0x1549a966, el(0x2ad7b1, whole(1_000_000)), el(0x4489, real(ms)), el(0x4d80, ascii("md2magic")), el(0x5741, ascii("md2magic"))),
      el(0x1654ae6b, el(0xae, el(0xd7, whole(1)), el(0x73c5, whole(1)), el(0x83, whole(2)), el(0x86, ascii("A_OPUS")), el(0x56aa, whole(skip)), el(0x56bb, whole(80_000_000)), el(0x63a2, head), el(0xe1, el(0xb5, real(48_000)), el(0x9f, whole(1))))),
      ...clusters),
  ]);
}

export const canSave = () => typeof AudioEncoder !== "undefined";

/** A made line, which is a WAV of about 48 kB for each second, in about 3 kB. */
export async function small(sound: Blob): Promise<Blob> {
  if (sound.type.startsWith("audio/webm")) return sound;
  const heard = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await sound.arrayBuffer());
  const packets: { at: number; data: Bytes }[] = [];
  let head: Bytes | undefined;
  let wrong: Error | undefined;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      const about = meta?.decoderConfig?.description;
      if (about) head ??= new Uint8Array(ArrayBuffer.isView(about) ? about.buffer.slice(about.byteOffset, about.byteOffset + about.byteLength) as ArrayBuffer : (about as ArrayBuffer).slice(0));
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      packets.push({ at: chunk.timestamp / 1000, data });
    },
    error: (e) => (wrong = e),
  });
  encoder.configure({ codec: "opus", sampleRate: RATE, numberOfChannels: 1, bitrate: BITS });
  const samples = heard.getChannelData(0);
  const data = new AudioData({ format: "f32-planar", sampleRate: RATE, numberOfFrames: samples.length, numberOfChannels: 1, timestamp: 0, data: samples });
  encoder.encode(data);
  data.close();
  await encoder.flush();
  encoder.close();
  if (wrong) throw wrong;
  if (!packets.length) throw new Error("There is no sound");
  head ??= join([ascii("OpusHead"), Uint8Array.of(1, 1, 0x38, 1, RATE & 255, (RATE >> 8) & 255, 0, 0, 0, 0, 0)]);
  return new Blob([webm(packets, head, heard.duration * 1000)], { type: TYPE });
}
