import type { ReactNode } from "react";

/** Bold, italics and code within a line. */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/).map((part, i) => {
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-zinc-950">{part.slice(2, -2)}</strong>;
    if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    if (/^`.+`$/.test(part)) return <code key={i} className="rounded bg-zinc-100 px-1 font-mono text-[.9em]">{part.slice(1, -1)}</code>;
    return part;
  });
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

/** Consecutive lines of one kind form a block. */
function blocks(text: string) {
  const out: { kind: "h1" | "h2" | "table" | "quote" | "ul" | "ol" | "p"; lines: string[] }[] = [];
  let open = false;
  for (const line of text.split("\n")) {
    if (!line.trim()) {
      open = false;
      continue;
    }
    const kind = /^#\s/.test(line) ? "h1" : /^#{2,6}\s/.test(line) ? "h2" : /^\s*\|/.test(line) ? "table" : /^>/.test(line) ? "quote" : /^\s*[-*]\s/.test(line) ? "ul" : /^\s*\d+\.\s/.test(line) ? "ol" : "p";
    const last = out.at(-1);
    if (open && last?.kind === kind && !kind.startsWith("h")) last.lines.push(line);
    else out.push({ kind, lines: [line] });
    open = true;
  }
  return out;
}

export function DocumentPreview({ text }: { text: string }) {
  return (
    <article data-build="blocks" className="mx-auto min-h-96 max-w-lg bg-white px-7 py-9 text-[15px] leading-relaxed text-zinc-700 shadow-[0_24px_48px_-12px_rgb(0_0_0/.35)] sm:px-12 sm:py-12">
      {blocks(text).map(({ kind, lines }, i) => {
        if (kind === "h1") return <p key={i} className="mb-4 border-b-3 border-docs-field pb-3 font-display text-2xl font-bold text-zinc-950 sm:text-3xl">{inline(lines[0].replace(/^#\s+/, ""))}</p>;
        if (kind === "h2") return <p key={i} className="mt-6 mb-2 text-lg font-semibold text-zinc-950">{inline(lines[0].replace(/^#+\s+/, ""))}</p>;
        if (kind === "quote") return <p key={i} className="mt-5 bg-amber-50 px-4 py-3 text-sm text-amber-950">{inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</p>;
        if (kind === "p") return <p key={i} className="my-3">{inline(lines.join(" "))}</p>;
        if (kind === "table") {
          const [head, ...rows] = lines.filter((l) => !/^[\s|:-]+$/.test(l));
          if (!head) return null;
          return (
            <div key={i} className="my-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="bg-zinc-100 text-zinc-950">{cells(head).map((c, j) => <th key={j} className="px-3 py-2 font-semibold">{inline(c)}</th>)}</tr></thead>
                <tbody>{rows.map((r, j) => <tr key={j} className="border-b border-zinc-200">{cells(r).map((c, k) => <td key={k} className="px-3 py-2 tabular-nums">{inline(c)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        const List = kind;
        return <List key={i} className={`my-3 space-y-1 pl-5 ${kind === "ul" ? "list-disc" : "list-decimal"}`}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</li>)}</List>;
      })}
    </article>
  );
}
