import type { ReactNode } from "react";

const PARTS = /(\/\/[^\n]*|(?<=^|\s)#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)(\s*:)?|\b(true|false|null|True|False|None|nil|const|let|await|async|new|if|throw|import|from|package|func|main|var|err|using|echo|require|return|for|print|public|static)\b|(?<![\w.-])(-?\d+(?:\.\d+)?)(?![\w-])/g;
/** Code with a little colour, so that names and values are easy to tell apart. */
export function Code({ text, plain }: { text: string; plain?: boolean }) {
  if (plain || text.length > 60_000) return <code>{text}</code>;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(PARTS)) {
    out.push(text.slice(last, m.index));
    const [all, comment, string, colon, word, number] = m;
    const key = m.index;
    if (comment) out.push(<span key={key} className="text-muted-foreground">{all}</span>);
    else if (string) out.push(<span key={key} className={colon ? "text-api" : "text-added"}>{string}</span>, colon ?? "");
    else if (word) out.push(<span key={key} className="text-post">{all}</span>);
    else if (number) out.push(<span key={key} className="text-changed">{all}</span>);
    last = m.index + all.length;
  }
  out.push(text.slice(last));
  return <code>{out}</code>;
}
export const Panel = ({ title, tools, children, label }: { title: ReactNode; tools?: ReactNode; children: ReactNode; label: string }) => (
  <section aria-label={label} className="overflow-hidden rounded-xl border bg-card">
    <div className="flex min-h-11 items-center gap-2 border-b py-1 pr-1.5 pl-3.5 text-sm font-medium">{title}<span className="ml-auto flex min-w-0 items-center gap-1">{tools}</span></div>
    {children}
  </section>
);
export const Pre = ({ children, className = "" }: { children: ReactNode; className?: string }) => <pre tabIndex={0} className={`overflow-auto p-3.5 font-mono text-[12.5px] leading-[1.6] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${className}`}>{children}</pre>;
export const small = "h-8 min-w-0 rounded-md border border-transparent bg-transparent px-1.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:[&>option]:bg-popover";
