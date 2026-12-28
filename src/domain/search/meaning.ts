/**
 * Texts as directions: two texts that mean something similar point the same way, also when they share no word.
 * The model is a table with one row for each piece of a word (public/search/model.bin), and a text is the mean of its
 * rows. So it needs no runtime, no server and no index that is made before: a thousand texts take some milliseconds.
 */

export const MODEL_PATH = "/search/model.bin";
const SIZE = 256;
const HALF = SIZE / 2;

export type Meaning = (text: string) => Float32Array;

export function readModel(file: ArrayBuffer): Meaning {
  const length = new DataView(file).getUint32(0, true);
  const vocabulary = new TextDecoder().decode(new Uint8Array(file, 4, length)).trimEnd().split("\n");
  const rowOf = new Map(vocabulary.map((piece, i) => [piece, i]));
  const scale = new Float32Array(file, 4 + length, vocabulary.length);
  const cells = new Uint8Array(file, 4 + length + 4 * vocabulary.length);
  if (cells.length !== vocabulary.length * HALF) throw new Error("The search model is not complete");

  /** The longest pieces the vocabulary has, from the left. A word that cannot be cut into them says nothing. */
  const pieces = (word: string): number[] => {
    const out: number[] = [];
    for (let from = 0; from < word.length; ) {
      let to = word.length;
      let row: number | undefined;
      for (; to > from; to--) if ((row = rowOf.get((from ? "##" : "") + word.slice(from, to))) !== undefined) break;
      if (row === undefined) return [];
      out.push(row);
      from = to;
    }
    // Cut into single letters, it is no word.
    return out.length > 2 && out.length > word.length / 2 ? [] : out;
  };

  return (text) => {
    const sum = new Float32Array(SIZE);
    const words = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
    for (const word of words) for (const row of word.length > 60 ? [] : pieces(word)) {
      for (let i = 0; i < HALF; i++) {
        const two = cells[row * HALF + i];
        sum[2 * i] += ((two & 15) - 8) * scale[row];
        sum[2 * i + 1] += ((two >> 4) - 8) * scale[row];
      }
    }
    return unit(sum);
  };
}

/** Made as long as every other one, so that only the direction counts. Nothing stays nothing. */
export function unit(v: Float32Array): Float32Array {
  const long = Math.hypot(...v);
  return long ? v.map((x) => x / long) : v;
}

/** 1 is the same meaning, and about 0 has nothing to do with it. */
export function alike(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

export function mix(parts: [Float32Array, number][]): Float32Array {
  const sum = new Float32Array(SIZE);
  for (const [v, weight] of parts) for (let i = 0; i < SIZE; i++) sum[i] += v[i] * weight;
  return unit(sum);
}
