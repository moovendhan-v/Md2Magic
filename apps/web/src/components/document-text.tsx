import { Link } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { createContext, isValidElement, type ReactNode, useContext, useMemo, useState } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CardLink, LiveCard, LiveCards } from "@/components/live-card";
import { isSample, linkIn, remarks } from "@/lib/canvas";
import { CARD, cardLabels } from "@/lib/cards";
import { inLanguage, isEnglish, mainOf } from "@/lib/languages";

/** The language of the file, where that is known. */
export const TextLanguage = createContext<string | undefined>(undefined);

/** The file the text is from, which its links start at. */
export const FileAt = createContext<{ repo: string; file: string; /** The address of another file. Without it, the hub shows it. */ open?(file: string): string; /** The address of a picture beside the file. */ picture?(src: string): string | undefined } | null>(null);

export function TextLink({ href = "", children }: { href?: string; children?: ReactNode }) {
  const at = useContext(FileAt);
  const lang = useContext(TextLanguage);
  const to = at ? linkIn(href, at) : { href };
  if (at?.open && to.file) return <a href={at.open(to.file)}>{children}</a>;
  if (at && to.file) return <Link to="/file" search={{ repo: at.repo, file: to.file, ...(lang && !isEnglish(lang) && !mainOf(to.file, lang) && { lang }) }}>{children}</Link>;
  if (href.startsWith("#")) return <a href={href}>{children}</a>;
  // Beside a shared file there is nothing to open.
  if (!/^(https?:|mailto:)/i.test(to.href ?? "")) return <span>{children}</span>;
  return <a href={to.href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** Pictures from the web, and those beside the file where they can be had. */
function Picture({ src, alt }: { src?: unknown; alt?: string }) {
  const at = useContext(FileAt);
  const from = typeof src !== "string" ? undefined : /^https:/.test(src) ? src : at?.picture?.(src);
  return from ? <img src={from} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" /> : <em>{alt || "Picture"}</em>;
}

const PARTS: Components = {
  a: ({ href, children }) => (href?.startsWith(CARD) ? <CardLink href={href}>{children}</CardLink> : <TextLink href={href}>{children}</TextLink>),
  p: ({ node, children }) => {
    const [only, more] = node?.children ?? [];
    const href = !more && only?.type === "element" && only.tagName === "a" ? only.properties.href : undefined;
    return typeof href === "string" && href.startsWith(CARD) ? <LiveCard href={href}>{children}</LiveCard> : <p>{children}</p>;
  },
  img: ({ src, alt }) => <Picture src={src} alt={alt} />,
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
  const lang = useContext(TextLanguage);
  const { cards } = useContext(LiveCards);
  const plugins = useMemo(() => [remarkGfm, cardLabels(cards)], [cards]);
  const text = remarks(md, !!lang && !isEnglish(lang));
  const components = useMemo<Components>(() => ({
    ...PARTS,
    pre: ({ children }) => {
      const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : {};
      const source = String(code.children ?? "");
      return preview && isSample(/language-(\S+)/.exec(code.className ?? "")?.[1] ?? "", source) ? <Sample source={source} preview={preview}>{children}</Sample> : <Code source={source}>{children}</Code>;
    },
    ...parts,
  }), [preview, parts]);
  return text.trim() ? <div className="document" {...inLanguage(lang)}><Markdown remarkPlugins={plugins} components={components} skipHtml>{text}</Markdown></div> : null;
}
