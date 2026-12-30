import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** A note is Markdown. HTML in it is shown as text, because someone else may have written it. */
export function Note({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`document ${className}`}>
      <Markdown remarkPlugins={[remarkGfm]} components={{ a: ({ node: _, ...p }) => <a {...p} target="_blank" rel="noreferrer" />, table: ({ node: _, ...p }) => <div className="overflow-x-auto"><table {...p} /></div> }}>{text}</Markdown>
    </div>
  );
}
