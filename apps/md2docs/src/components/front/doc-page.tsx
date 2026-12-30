import { memo, useEffect, useMemo, useRef, useState } from "react";
import { blocksToHtml, baseStyle } from "@/lib/renderHtml";
import { findTemplate, parseFrontMatter } from "@/lib/frontMatter";
import { fillMermaid, prepareMermaid } from "@/lib/mermaid";
import { fileStyles, normalizeStyles } from "@/lib/styles";
import { getPageGeometry } from "@/lib/page";
import { parseMarkdown } from "@/lib/parser";
import { TEMPLATES } from "@/lib/templates";

/** The styles a text is drawn with: those of the template it names, and what it says about its pages. */
export function stylesOf(text: string, template = "") {
  const front: any = parseFrontMatter(text);
  const key = findTemplate(template || front.template, TEMPLATES) || "boardroom";
  return fileStyles(normalizeStyles((TEMPLATES as any)[key].styles), front.page);
}

/** React writes innerHTML again when it gets a new object, and diagrams would flicker. */
const Html = memo(function Html({ html }: { html: string }) {
  const inner = useMemo(() => ({ __html: html }), [html]);
  return <div dangerouslySetInnerHTML={inner} />;
});

/** The first page of a document as the app draws it, as wide as there is room. */
export function DocPage({ text, template, className = "" }: { text: string; template?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [near, setNear] = useState(false);
  const [, setDrawn] = useState(0);
  const st = useMemo(() => stylesOf(text, template), [text, template]);
  const geom = getPageGeometry(st.page);
  const source = useMemo(() => blocksToHtml(parseMarkdown(text), st), [text, st]);
  useEffect(() => {
    const size = new ResizeObserver(([e]) => setScale(e.contentRect.width / geom.width));
    const watch = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: "500px" });
    size.observe(box.current!);
    watch.observe(box.current!);
    return () => { size.disconnect(); watch.disconnect(); };
  }, [geom.width]);
  useEffect(() => {
    let on = true;
    if (near) prepareMermaid(source).then((fresh) => on && fresh && setDrawn((n) => n + 1));
    return () => { on = false; };
  }, [near, source]);
  const { page } = st;
  return (
    <div ref={box} className={`w-full overflow-hidden ${className}`} style={{ aspectRatio: `${geom.width} / ${geom.height}`, background: page.bg || "#fff" }}>
      {scale > 0 && (
        <div className="relative origin-top-left overflow-hidden text-left" style={{
          width: geom.width, height: geom.height, transform: `scale(${scale})`, boxSizing: "border-box",
          padding: `${geom.marginTop}px ${geom.marginRight}px ${geom.marginBottom}px ${geom.marginLeft}px`,
          backgroundImage: page.backgroundUrl ? `url(${page.backgroundUrl})` : undefined, backgroundSize: "cover",
        }}>
          {page.borderStyle && page.borderStyle !== "none" && <div className="pointer-events-none absolute" style={{ inset: page.borderInset || 8, border: `${page.borderWidth || 1}px ${page.borderStyle} ${page.borderColor}` }} />}
          <Sheet style={baseStyle(st)} html={fillMermaid(source)} />
        </div>
      )}
    </div>
  );
}

/** The document's own type and colours come as CSS text. */
function Sheet({ style, html }: { style: string; html: string }) {
  return <Html html={`<div style="${style.replace(/"/g, "'")}">${html}</div>`} />;
}
