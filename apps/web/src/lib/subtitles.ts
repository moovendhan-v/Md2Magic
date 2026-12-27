/** A spoken line as subtitles: short pieces that end where one would breathe, if there is such a place. */
export function piecesOf(text: string, most = 56): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let from = 0;
  while (from < words.length) {
    let [to, length, breath] = [from, 0, 0];
    while (to < words.length && (to === from || length + 1 + words[to].length <= most)) {
      length += (to > from ? 1 : 0) + words[to].length;
      to++;
      if (/[.,;:!?…]["”’)]*$/.test(words[to - 1]) && length >= most * 0.4) breath = to;
    }
    if (to < words.length) {
      if (breath) to = breath;
      // Rather two pieces of about the same length than one with a single word.
      else if (words.slice(to).join(" ").length < most * 0.3) to = Math.max(from + 1, Math.ceil((from + words.length) / 2));
    }
    out.push(words.slice(from, to).join(" "));
    from = to;
  }
  return out;
}

/** Which piece is said when this part (0 to 1) of the line has been said. Longer ones take longer. */
export function pieceAt(pieces: string[], part: number): string {
  const all = pieces.reduce((n, p) => n + p.length, 0);
  let said = 0;
  for (const p of pieces) {
    said += p.length;
    if (part * all < said) return p;
  }
  return pieces.at(-1) ?? "";
}

/** Text in lines that fit, by how wide `width` says a text is. */
export function linesOf(text: string, most: number, width: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && width(longer) <= most) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}
