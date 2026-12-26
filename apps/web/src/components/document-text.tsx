import { Link } from "@tanstack/react-router";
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
  return <a href={to.href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const PARTS: Components = {
  a: ({ href, children }) => <TextLink href={href}>{children}</TextLink>,
  // Pictures beside the file are not loaded here.
  img: ({ src, alt }) => (typeof src === "string" && /^https:/.test(src) ? <img src={src} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" /> : <em>{alt || "Picture"}</em>),
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
};

/** An example of the format, as it is written or as it looks. */
function Sample({ source, preview, children }: { source: string; preview(source: string): ReactNode; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="my-4">
      <div role="group" aria-label="Show this example as" className="mb-2 flex w-fit rounded-lg border p-0.5">
        {([[false, "Code"], [true, "Preview"]] as const).map(([v, name]) => <button key={name} type="button" aria-pressed={shown === v} onClick={() => setShown(v)} className={`h-7 rounded-md px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${shown === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
      </div>
      {shown ? preview(source) : <pre className="mt-0!">{children}</pre>}
    </div>
  );
}

/** The text of a file. HTML in it is left out, not run. `preview` draws an example of the format. */
export function DocumentText({ md, preview }: { md: string; preview?(source: string): ReactNode }) {
  const text = remarks(md);
  const components = useMemo<Components>(() => (!preview ? PARTS : {
    ...PARTS,
    pre: ({ children }) => {
      const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : {};
      const source = String(code.children ?? "");
      return isSample(/language-(\S+)/.exec(code.className ?? "")?.[1] ?? "", source) ? <Sample source={source} preview={preview}>{children}</Sample> : <pre>{children}</pre>;
    },
  }), [preview]);
  return text.trim() ? <div className="document"><Markdown remarkPlugins={[remarkGfm]} components={components} skipHtml>{text}</Markdown></div> : null;
}
