/** What browsers don't write by themselves: a ZIP, a PDF of pictures, and a text inside of a PNG. */
const utf8 = new TextEncoder();
let table: Uint32Array | undefined;
export function crc(data: Uint8Array): number {
  table ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  let c = -1;
  for (const b of data) c = table[(c ^ b) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}
type Part = Uint8Array<ArrayBuffer>;
const bytes = (n: number) => { const v = new DataView(new ArrayBuffer(n)); return { v, all: new Uint8Array(v.buffer) }; };
export const join = (parts: Uint8Array[]): Part => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };

/** Images are packed already, so the files are only put behind each other. */
export function zip(files: { name: string; data: Uint8Array }[]): Part {
  const out: Uint8Array[] = [];
  const list: Uint8Array[] = [];
  let at = 0;
  for (const { name, data } of files) {
    const n = utf8.encode(name);
    const sum = crc(data);
    const common = (v: DataView, o: number) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x5c21, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, n.length, true); };
    const a = bytes(30);
    a.v.setUint32(0, 0x04034b50, true);
    common(a.v, 4);
    const b = bytes(46);
    b.v.setUint32(0, 0x02014b50, true);
    b.v.setUint16(4, 20, true);
    common(b.v, 6);
    b.v.setUint32(42, at, true);
    out.push(a.all, n, data);
    list.push(b.all, n);
    at += 30 + n.length + data.length;
  }
  const size = list.reduce((x, p) => x + p.length, 0);
  const end = bytes(22);
  end.v.setUint32(0, 0x06054b50, true);
  end.v.setUint16(8, files.length, true);
  end.v.setUint16(10, files.length, true);
  end.v.setUint32(12, size, true);
  end.v.setUint32(16, at, true);
  return join([...out, ...list, end.all]);
}

/** One page for each JPEG, as large as the picture. */
export function pdf(pages: { jpg: Uint8Array; w: number; h: number }[], title: string): Part {
  const out: Uint8Array[] = [];
  const starts: number[] = [];
  let at = 0;
  const put = (d: string | Uint8Array) => { const b = typeof d === "string" ? utf8.encode(d) : d; out.push(b); at += b.length; };
  const object = (n: number, ...d: (string | Uint8Array)[]) => { starts[n] = at; put(`${n} 0 obj\n`); d.forEach(put); put("\nendobj\n"); };
  const name = [...title].flatMap((ch) => { const s = ch.length === 1 ? [ch.charCodeAt(0)] : [ch.charCodeAt(0), ch.charCodeAt(1)]; return s.map((x) => x.toString(16).padStart(4, "0")); }).join("");
  put("%PDF-1.4\n");
  put(new Uint8Array([37, 200, 201, 202, 10]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}] >>`);
  object(3, `<< /Title <feff${name}> /Producer (md2image) >>`);
  pages.forEach(({ jpg, w, h }, i) => {
    const n = 4 + i * 3;
    const draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /I ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
    object(n + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    object(n + 2, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, "\nendstream");
  });
  const from = at;
  put(`xref\n0 ${starts.length}\n0000000000 65535 f \n${starts.slice(1).map((s) => `${String(s).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${starts.length} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${from}\n%%EOF\n`);
  return join(out);
}

const KEY = "md2image";
const isPng = (d: Uint8Array) => [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => d[i] === b);
/** Puts the Markdown into a PNG, so that the image can be opened and changed again. Other programs don't show it. */
export function withSource(png: Uint8Array, md: string): Part {
  const text = utf8.encode(md);
  const body = join([utf8.encode("iTXt"), utf8.encode(KEY), new Uint8Array(5), text]);
  const chunk = bytes(body.length + 8);
  chunk.v.setUint32(0, body.length - 4);
  chunk.all.set(body, 4);
  chunk.v.setUint32(body.length + 4, crc(body));
  // Behind the first chunk, which has the size of the picture.
  return join([png.subarray(0, 33), chunk.all, png.subarray(33)]);
}
/** The Markdown that a PNG was made from, or null. */
export function sourceIn(png: Uint8Array): string | null {
  if (!isPng(png)) return null;
  const v = new DataView(png.buffer, png.byteOffset, png.length);
  const read = new TextDecoder();
  for (let at = 8; at + 12 <= png.length;) {
    const size = v.getUint32(at);
    const start = at + 8;
    if (start + size > png.length) return null;
    if (read.decode(png.subarray(at + 4, start)) === "iTXt" && read.decode(png.subarray(start, start + KEY.length + 1)) === `${KEY}\0`) return read.decode(png.subarray(start + KEY.length + 5, start + size));
    at = start + size + 4;
  }
  return null;
}
