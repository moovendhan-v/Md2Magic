import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarks } from "@/lib/canvas";

const PARTS: Components = {
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  // Pictures beside the file are not loaded here.
  img: ({ src, alt }) => (typeof src === "string" && /^https:/.test(src) ? <img src={src} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" /> : <em>{alt || "Picture"}</em>),
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
};

/** The text of a file. HTML in it is left out, not run. */
export function DocumentText({ md }: { md: string }) {
  const text = remarks(md);
  return text.trim() ? <div className="document"><Markdown remarkPlugins={[remarkGfm]} components={PARTS} skipHtml>{text}</Markdown></div> : null;
}
