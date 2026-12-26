import { Link } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { createContext, isValidElement, type ReactNode, useContext, useMemo, useState } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { isSample, linkIn, remarks } from "@/lib/canvas";

/** The file the text is from, which its links start at. */
export const FileAt = createContext<{ repo: string; file: string } | null>(null);

function TextLink({ href = "", children }: { href?: string; children?: ReactNode }) {
  const at = useContext(FileAt);
  const to = at ? linkIn(href, at) : { href };
  if (at && to.file) return <Link to="/file" search={{ repo: at.repo, file: to.file }}>{children}</Link>;
  if (href.startsWith("#")) return <a href={href}>{children}</a>;
  // Beside a shared file there is nothing to open.
  if (!/^(https?:|mailto:)/i.test(to.href ?? "")) return <span>{children}</span>;
  return <a href={to.href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const PARTS: Components = {
  a: ({ href, children }) => <TextLink href={href}>{children}</TextLink>,
  // Pictures beside the file are not loaded here.
  img: ({ src, alt }) => (typeof src === "string" && /^https:/.test(src) ? <img src={src} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" /> : <em>{alt || "Picture"}</em>),
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
};

/** Code with a button that copies it. */
function Code({ source, className, children }: { source: string; className?: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source.replace(/\n$/, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* The text can still be selected. */ }
  };
  return (
    <div className="group relative">
      <pre className={className}>{children}</pre>
      <button type="button" onClick={() => void copy()} aria-label={copied ? "Copied" : "Copy this code"} className="absolute top-2 right-2 grid size-7 place-items-center rounded-md border bg-background text-muted-foreground opacity-0 outline-none group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:opacity-100">
        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}

/** An example of the format, as it is written or as it looks. */
function Sample({ source, preview, children }: { source: string; preview(source: string): ReactNode; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="my-4">
      <div role="group" aria-label="Show this example as" className="mb-2 flex w-fit rounded-lg border p-0.5">
        {([[false, "Code"], [true, "Preview"]] as const).map(([v, name]) => <button key={name} type="button" aria-pressed={shown === v} onClick={() => setShown(v)} className={`h-7 rounded-md px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${shown === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
      </div>
      {shown ? preview(source) : <Code source={source} className="mt-0!">{children}</Code>}
    </div>
  );
}

/** The text of a file. HTML in it is left out, not run. `preview` draws an example of the format, and `parts` replaces how some elements look. */
export function DocumentText({ md, preview, parts }: { md: string; preview?(source: string): ReactNode; parts?: Components }) {
  const text = remarks(md);
  const components = useMemo<Components>(() => ({
    ...PARTS,
    ...parts,
    pre: ({ children }) => {
      const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : {};
      const source = String(code.children ?? "");
      return preview && isSample(/language-(\S+)/.exec(code.className ?? "")?.[1] ?? "", source) ? <Sample source={source} preview={preview}>{children}</Sample> : <Code source={source}>{children}</Code>;
    },
  }), [preview, parts]);
  return text.trim() ? <div className="document"><Markdown remarkPlugins={[remarkGfm]} components={components} skipHtml>{text}</Markdown></div> : null;
}
