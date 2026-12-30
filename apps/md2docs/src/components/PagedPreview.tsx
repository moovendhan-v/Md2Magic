//@ts-nocheck
import { useLayoutEffect, useEffect, useMemo, useRef, useState, useCallback, memo } from "react";
import { useDocStore } from "@/store/useDocStore";
import { useViewStyles } from "@/store/viewStyles";
import { useDocMeta } from "@/store/fileSettings";
import { getPageGeometry } from "@/lib/page";
import { baseStyle } from "@/lib/renderHtml";
import { fillMermaid, prepareMermaid } from "@/lib/mermaid";
import { renderCoverPageHtml } from "@/lib/coverPage";
import { layerHtml, today } from "@/lib/layers";
import { paginate } from "@/lib/paginate";
import { getVsCodeApi } from "@/lib/vscode";
import { interpolate, pageLabel } from "@/lib/chrome";
import { Menu, MenuItem, MenuLine } from "@/components/ui/menu";
import { Plus, Minus, PanelLeftClose, PanelLeftOpen, Check } from "lucide-react";
import { compactHtml } from "@/lib/styles";
import ElementInspector from "@/components/ElementInspector";
import QuickBar, { hasQuickBar } from "@/components/QuickBar";

/* ── element-type detection from clicked DOM node ───────────────────────────── */

const TABLE_TAGS = new Set(["table", "thead", "tbody", "tr", "td", "th"]);

/** Walk up from `el` and return the first `data-eid` value found on a block ancestor. */
function findBlockEid(el) {
  let node = el;
  while (node && node.tagName) {
    const eid = node.getAttribute?.("data-eid");
    if (eid != null) return eid;
    if (node.classList?.contains("preview-interactive")) break;
    node = node.parentElement;
  }
  return null;
}

function detectElementInfo(target) {
  let el = target;
  while (el && el.tagName) {
    const tag = el.tagName.toLowerCase();

    // Table: walk up to the <table> to get its eid
    if (TABLE_TAGS.has(tag)) {
      let t = el;
      while (t && t.tagName?.toLowerCase() !== "table") t = t.parentElement;
      return { type: "table", eid: t?.getAttribute?.("data-eid") ?? null };
    }

    if (tag === "h1") return { type: "title",      eid: findBlockEid(el) };
    if (["h2","h3","h4","h5","h6"].includes(tag))
                     return { type: "heading",     eid: findBlockEid(el) };
    if (tag === "pre")        return { type: "code",       eid: findBlockEid(el) };
    if (tag === "blockquote") return { type: "blockquote", eid: findBlockEid(el) };
    if (tag === "ul" || tag === "ol")
                              return { type: "list",       eid: findBlockEid(el) };
    if (tag === "li")         return { type: "list",       eid: findBlockEid(el.closest("ul,ol") ?? el) };
    if (tag === "p")          return { type: "paragraph",  eid: findBlockEid(el) };
    if (tag === "hr")         return { type: "hr",         eid: findBlockEid(el) };
    // Inline elements — report their type but eid comes from the containing block
    if (tag === "a")   return { type: "link",  eid: findBlockEid(el) };
    if (tag === "img") return { type: "image", eid: findBlockEid(el) };

    if (tag === "div" && el.getAttribute?.("data-toc") === "true") {
      return { type: "toc", eid: findBlockEid(el) };
    }


    // Stop at wrapper div
    if (tag === "div" && el.classList?.contains("preview-interactive")) break;
    el = el.parentElement;
  }
  return { type: "page", eid: null };
}


/* React 19 rewrites innerHTML whenever the dangerouslySetInnerHTML object is new,
   which would reload images and undo measurements. Keep it stable. */
const Html = memo(function Html({ html, ...props }) {
  const inner = useMemo(() => ({ __html: html }), [html]);
  return <div {...props} dangerouslySetInnerHTML={inner} />;
});

/* The zoom that shows a page as wide as there is room, but not larger than life. */
const fitting = (room, width) => Math.min(1, Math.max(0.2, Math.floor(((room - (window.innerWidth < 640 ? 24 : 64)) / width) * 50) / 50));

/* ── main component ──────────────────────────────────────────────────────────── */

/* `text` ({ shown, toggle }) adds the button that shows and hides the Markdown beside the pages. */
export default function PagedPreview({ html: source, readOnly = false, text = null, lift = false }) {
  const styles = useViewStyles();
  const pages = useDocStore((s) => s.pages);
  const setPages = useDocStore((s) => s.setPages);
  const canvasLayout = useDocStore((s) => s.canvasLayout);
  const setCanvasLayout = useDocStore((s) => s.setCanvasLayout);
  const docMeta = useDocMeta();
  const customCss = useDocStore((s) => s.customCss);
  const measureRef = useRef(null);
  const [zoom, setZoomValue] = useState(0.5);
  const userZoomed = useRef(false);
  const setZoom = (z) => { userZoomed.current = true; setZoomValue(z); };
  const [mermaidTick, setMermaidTick] = useState(0);

  // inspector state
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectedType, setInspectedType] = useState("page");
  const [inspectedEid, setInspectedEid] = useState(null);
  const [inspectedImage, setInspectedImage] = useState("");

  const geom = getPageGeometry(styles.page);

  // Page number settings
  const showPageNumbers = styles.page.showPageNumbers !== false;
  const pageNumAlign   = styles.page.pageNumberAlign  || "center";
  const pageNumFormat  = styles.page.pageNumberFormat || "Page X of Y";
  const pageNumColor   = styles.page.pageNumberColor  || "#888888";
  const pageNumSize    = styles.page.pageNumberSize   || 8;

  // Page border
  const borderStyle = styles.page.borderStyle || "none";
  const borderColor = styles.page.borderColor || "#cccccc";
  const borderWidth = styles.page.borderWidth || 1;
  const borderInset = styles.page.borderInset || 8;

  const isHorizontal = canvasLayout === "horizontal";

  const [layoutTick, setLayoutTick] = useState(0);

  const compact = useDocStore((s) => s.compact);
  const setCompact = useDocStore((s) => s.setCompact);
  const html = useMemo(
    () => (compact ? compactHtml(fillMermaid(source)) : fillMermaid(source)),
    [source, mermaidTick, compact]
  );
  useEffect(() => {
    prepareMermaid(source).then((drawn) => drawn && setMermaidTick((t) => t + 1));
  }, [source]);

  /* ResizeObserver to detect image loading and layout shifts in measurement container */
  useEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const container = root.firstElementChild;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      setLayoutTick((t) => t + 1);
    });
    observer.observe(container);

    const handleLoad = () => setLayoutTick((t) => t + 1);
    const images = container.querySelectorAll("img");
    images.forEach((img) => {
      img.addEventListener("load", handleLoad);
      img.addEventListener("error", handleLoad);
    });

    return () => {
      observer.disconnect();
      images.forEach((img) => {
        img.removeEventListener("load", handleLoad);
        img.removeEventListener("error", handleLoad);
      });
    };
  }, [html]);

  const fileName = useDocStore((s) => s.fileName);

  useLayoutEffect(() => {
    const container = measureRef.current?.firstElementChild;
    if (!container) { setPages([]); return; }

    const footerReserve = showPageNumbers ? 24 : 0;
    const result = paginate(container, geom.contentHeight - footerReserve);

    if (styles.coverPage?.enabled) {
      const coverHtml = renderCoverPageHtml(styles.coverPage, styles, { title: fileName }, geom);
      if (coverHtml) result.unshift(`<div style="height:${geom.contentHeight}px;">${coverHtml}</div>`);
    }

    setPages(result.length ? result : [""]);
  }, [html, styles, fileName, setPages, geom.contentHeight, mermaidTick, showPageNumbers, layoutTick]);

  const wrapperRef = useRef(null);

  /* Fit the page to the available width until the user picks a zoom level. */
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const fit = () => {
      if (userZoomed.current || !el.clientWidth) return;
      setZoomValue(fitting(el.clientWidth, geom.width));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    fit();
    return () => observer.disconnect();
  }, [geom.width]);

  useLayoutEffect(() => {
    if (wrapperRef.current) {
      wrapperRef.current.querySelectorAll(".page-content-wrapper").forEach((el) => {
        el.scrollTop = 0; el.scrollLeft = 0;
      });
    }
  }, [pages]);

  /* ── click-to-inspect ─────────────────────────────────────────────────────── */
  const handleContentClick = useCallback((e) => {
    if (e.target.closest("button")) return;
    // clicking a link jumps to it instead of navigating the app away
    const href = e.target.closest("a")?.getAttribute("href");
    if (href) {
      e.preventDefault();
      if (href.startsWith("#")) wrapperRef.current?.querySelector(`[id="${CSS.escape(href.slice(1))}"]`)?.scrollIntoView({ behavior: "smooth" });
      else if (getVsCodeApi()) getVsCodeApi().postMessage({ type: "openLink", href });
      else window.open(href, "_blank", "noopener");
      return;
    }
    if (readOnly) return;
    const { type, eid } = detectElementInfo(e.target);
    if (type === "page") return setPicked(null);
    setInspectedType(type);
    setInspectedEid(eid);
    setInspectedImage(e.target.tagName === "IMG" ? e.target.getAttribute("src") : "");
    if (!hasQuickBar(type) || eid == null) { setPicked(null); setInspectorOpen(true); return; }
    // the same part can stand on two pages; remember which of them was clicked
    const same = [...wrapperRef.current.querySelectorAll(`.preview-interactive [data-eid="${CSS.escape(eid)}"]`)];
    setPicked({ type, eid, n: Math.max(0, same.findIndex((el) => el.contains(e.target))) });
  }, [readOnly]);

  /* what was clicked, with its small toolbar */
  const [picked, setPicked] = useState(null);
  const [spot, setSpot] = useState(null);
  const sheetsRef = useRef(null);
  const place = () => {
    const same = picked ? wrapperRef.current?.querySelectorAll(`.preview-interactive [data-eid="${CSS.escape(picked.eid)}"]`) : null;
    const el = same && (same[picked.n] || same[0]);
    if (!el) return setSpot(null);
    const [a, o, w] = [el, sheetsRef.current, wrapperRef.current].map((x) => x.getBoundingClientRect());
    setSpot({
      box: { left: a.left - o.left - 7, top: a.top - o.top - 5, width: a.width + 14, height: a.height + 10 },
      room: { left: w.left - o.left, width: w.width },
    });
  };
  useLayoutEffect(place, [picked, pages, zoom, isHorizontal]);
  useEffect(() => {
    if (!picked) return;
    const observer = new ResizeObserver(place);
    observer.observe(wrapperRef.current);
    const away = (e) => e.key === "Escape" && setPicked(null);
    window.addEventListener("keydown", away);
    return () => { observer.disconnect(); window.removeEventListener("keydown", away); };
  }, [picked]);

  /* the page in view */
  const [current, setCurrent] = useState(1);
  const onScroll = () => {
    const w = wrapperRef.current;
    const step = ((isHorizontal ? geom.width : geom.height) + 24) * zoom;
    const [from, seen, whole] = isHorizontal ? [w.scrollLeft, w.clientWidth, w.scrollWidth] : [w.scrollTop, w.clientHeight, w.scrollHeight];
    const at = from > 0 && from + seen >= whole - 2 ? Infinity : from + seen / 3; // the end is the last page
    setCurrent(Math.min(pages.length || 1, Math.max(1, Math.ceil((at - 32) / step))));
  };
  useEffect(() => { if (wrapperRef.current) onScroll(); }, [pages.length, zoom, isHorizontal]);
  const fitWidth = () => { userZoomed.current = false; const el = wrapperRef.current; setZoomValue(fitting(el.clientWidth, geom.width)); };

  /* ── container dimension maths ────────────────────────────────────────────── */
  const containerHeight = isHorizontal
    ? geom.height * zoom + 80
    : geom.height * pages.length * zoom + (pages.length - 1) * 24 * zoom + 80;

  const containerWidth = isHorizontal
    ? (geom.width * pages.length + (pages.length - 1) * 24) * zoom
    : geom.width * zoom;

  /* ── helpers ──────────────────────────────────────────────────────────────── */
  const getPageLabel = (i) => pageLabel(pageNumFormat, i + 1, pages.length);
  const chromeText = (text, i) => interpolate(text, docMeta || {}, i + 1, pages.length);
  const hasCover = Boolean(styles.coverPage?.enabled);

  const pageNumAlignStyle = { left: "flex-start", center: "center", right: "flex-end" }[pageNumAlign] || "center";



  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", width: "100%", height: "100%", minHeight: 0, minWidth: 0, overflow: "hidden" }} className="bg-canvas transition-colors">

      {/* ElementInspector sheet */}
      <ElementInspector
        open={inspectorOpen}
        onOpenChange={setInspectorOpen}
        elementType={inspectedType}
        eid={inspectedEid}
        image={inspectedImage}
      />

      {/* Floating controls bar */}
      <div role="toolbar" aria-label="Pages" className={`absolute left-1/2 z-40 flex -translate-x-1/2 items-center whitespace-nowrap rounded-xl border bg-background p-[3px] text-[13px] font-medium shadow-xl ${lift ? "bottom-[76px]" : "bottom-5"}`}>
        {text && (
          <button type="button" aria-label="Toggle editor panel" title={text.shown ? "Hide the text" : "Show the text"} onClick={text.toggle} className={TOOL}>
            {text.shown ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
        )}
        <span className={`px-3 tabular-nums ${text ? "border-l" : ""} border-r`}>Page {current} of {Math.max(1, pages.length)}</span>
        <button type="button" className={TOOL} onClick={() => setZoom(Math.max(0.2, zoom - 0.1))} aria-label="Zoom out"><Minus className="h-4 w-4" /></button>
        <Menu up side="center" label="View" title="View" className="h-[30px] min-w-[52px] rounded-lg px-1.5 tabular-nums hover:bg-muted" button={() => `${Math.round(zoom * 100)}%`}>
          <MenuItem onClick={fitWidth}>Fit the width</MenuItem>
          <MenuItem onClick={() => setZoom(1)}>Real size</MenuItem>
          <MenuLine />
          <MenuItem checked={isHorizontal} end={isHorizontal && <Check className="h-4 w-4" />} onClick={() => setCanvasLayout(isHorizontal ? "vertical" : "horizontal")}>Pages side by side</MenuItem>
          <MenuItem checked={compact} end={compact && <Check className="h-4 w-4" />} title="Tighter spacing, fewer pages (also in exports)" onClick={() => setCompact(!compact, !readOnly)}>Compact</MenuItem>
        </Menu>
        <button type="button" className={TOOL} onClick={() => setZoom(Math.min(1.5, zoom + 0.1))} aria-label="Zoom in"><Plus className="h-4 w-4" /></button>
      </div>

      {/* Scrollable canvas */}
      <div ref={wrapperRef} onScroll={onScroll}
        style={{ flex: 1, overflow: "auto", minHeight: 0, minWidth: 0, display: "flex", justifyContent: isHorizontal ? "flex-start" : "safe center", alignItems: "flex-start" }}
        className="p-3 pb-24 sm:p-8 sm:pb-24">

        {/* Outer div holds the scaled height/width so scrollbar is correct */}
        <div ref={sheetsRef} style={{
          height: `${containerHeight}px`,
          width: `${containerWidth}px`,
          flexShrink: 0,
          position: "relative",
          margin: isHorizontal ? "0 auto" : undefined,
        }}>
          {picked && spot && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute z-10 rounded-md border-2 border-primary bg-primary/[.08]" style={spot.box} />
              <QuickBar type={picked.type} eid={picked.eid} box={spot.box} room={spot.room} onMore={() => setInspectorOpen(true)} onClose={() => setPicked(null)} />
            </>
          )}
          {/* Inner div is the scaled pages container */}
          <div
            style={{
              display: "flex",
              flexDirection: isHorizontal ? "row" : "column",
              alignItems: isHorizontal ? "flex-start" : "center",
              gap: "24px",
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
              width: isHorizontal
                ? `${geom.width * pages.length + (pages.length - 1) * 24}px`
                : `${geom.width}px`,
              height: isHorizontal
                ? `${geom.height}px`
                : `${geom.height * pages.length + (pages.length - 1) * 24}px`,
            }}
          >
            {pages.map((pageHtml, i) => (
              <div key={i} style={{ position: "relative", flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  className="page-content-wrapper shadow-[0_10px_30px_rgba(0,0,0,0.18)] ring-1 ring-black/10"
                  style={{
                    width: geom.width, height: geom.height,
                    padding: `${geom.marginTop}px ${geom.marginRight}px ${showPageNumbers ? Math.max(geom.marginBottom, 32) : geom.marginBottom}px ${geom.marginLeft}px`,
                    boxSizing: "border-box", overflow: "hidden",
                    background: styles.page.bg || "#ffffff",
                    backgroundImage: styles.page.backgroundUrl ? `url(${styles.page.backgroundUrl})` : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    position: "relative",
                  }}
                >
                  {/* Restricted page border box */}
                  {borderStyle !== "none" && (
                    <div
                      style={{
                        position: "absolute",
                        top: `${borderInset}px`,
                        left: `${borderInset}px`,
                        right: `${borderInset}px`,
                        bottom: showPageNumbers
                          ? `${Math.max(geom.marginBottom - 8, borderInset + 16)}px`
                          : `${borderInset}px`,
                        border: `${borderWidth}px ${borderStyle} ${borderColor}`,
                        pointerEvents: "none",
                        boxSizing: "border-box",
                        zIndex: 10,
                      }}
                    />
                  )}
                  {/* Template elements: logos, text and boxes placed in the designer */}
                  {styles.elements?.length > 0 && !(hasCover && i === 0) && (
                    <div
                      style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}
                      dangerouslySetInnerHTML={{ __html: layerHtml(styles.elements, i - (hasCover ? 1 : 0), { title: docMeta.fileTitle || fileName, date: docMeta.fileDate || today() }) }}
                    />
                  )}

                  {/* Custom Injected CSS */}
                  {customCss && <style dangerouslySetInnerHTML={{ __html: customCss }} />}

                  {/* Running Header */}
                  {styles.header?.enabled && !(hasCover && i === 0) && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: `${geom.marginLeft}px`,
                        right: `${geom.marginRight}px`,
                        height: `${geom.marginTop - 10}px`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: styles.header.layout === "center" ? "center" : "space-between",
                        flexDirection: styles.header.layout === "logo-right" ? "row-reverse" : "row",
                        gap: "8px",
                        borderBottom: styles.header.showRule !== false ? `1px solid ${borderColor}` : "none",
                        fontSize: "8pt",
                        color: "#888888",
                        fontFamily: styles.page.fontFamily,
                        zIndex: 11,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", maxWidth: "50%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {styles.header.logoUrl && (
                          <img 
                            src={styles.header.logoUrl} 
                            alt="Logo" 
                            style={{ height: "16px", objectFit: "contain" }} 
                          />
                        )}
                        <span>{chromeText(styles.header.leftText ?? "{{title}}", i)}</span>
                      </div>
                      <div style={{ maxWidth: "45%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "right" }}>
                        {chromeText(styles.header.rightText ?? "{{organization}}", i)}
                      </div>
                    </div>
                  )}

                  {/* Running Footer */}
                  {styles.footer?.enabled && !(hasCover && i === 0) && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: `${geom.marginLeft}px`,
                        right: `${geom.marginRight}px`,
                        height: `${geom.marginBottom}px`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: styles.footer.layout === "center" ? "center" : "space-between",
                        gap: "8px",
                        ...(styles.footer.bannerColor ? {
                          background: styles.footer.bannerColor,
                          left: 0, right: 0, height: "32px", padding: `0 ${geom.marginRight}px 0 ${geom.marginLeft}px`,
                        } : {}),
                        borderTop: styles.footer.showRule ? `1px solid ${borderColor}` : "none",
                        fontSize: `${pageNumSize}pt`,
                        color: pageNumColor,
                        fontFamily: styles.page.fontFamily,
                        zIndex: 11,
                      }}
                    >
                      <div style={{ fontSize: "7.5pt", color: styles.footer.bannerColor ? styles.footer.textColor || "#ffffff" : "#888888", maxWidth: "45%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {chromeText(styles.footer.leftText ?? "Confidential", i)}
                      </div>
                      <div style={{ marginLeft: styles.footer.layout === "center" ? 0 : "auto", ...(showPageNumbers ? { letterSpacing: "0.04em" } : { fontSize: "7.5pt", color: "#888888" }), ...(styles.footer.bannerColor ? { color: styles.footer.textColor || "#ffffff" } : {}) }}>
                        {showPageNumbers ? getPageLabel(i) : chromeText(styles.footer.rightText || "", i)}
                      </div>
                    </div>
                  )}

                  {/* Security / Draft Watermark */}
                  {styles.watermark?.enabled && styles.watermark?.text && (
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: `translate(-50%, -50%) rotate(${styles.watermark.angle ?? -35}deg)`,
                        color: styles.watermark.color || "#000000",
                        opacity: styles.watermark.opacity !== undefined ? styles.watermark.opacity : 0.08,
                        fontSize: `${styles.watermark.fontSize || 52}pt`,
                        fontFamily: styles.page.fontFamily,
                        fontWeight: "bold",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        whiteSpace: "nowrap",
                        pointerEvents: "none",
                        userSelect: "none",
                        zIndex: 1,
                      }}
                    >
                      {styles.watermark.text}
                    </div>
                  )}

                  {/* Content — interactive for click-to-inspect */}
                  <Html
                    html={pageHtml}
                    className="preview-interactive"
                    style={{ ...styleObj(baseStyle(styles)), position: "relative", zIndex: 2 }}
                    onClick={handleContentClick}
                  />

                  {/* Default Page number footer (when custom footer disabled) */}
                  {showPageNumbers && !styles.footer?.enabled && !(hasCover && i === 0) && (
                    <div style={{
                      position: "absolute", bottom: 0, left: 0, right: 0,
                      height: `${geom.marginBottom}px`,
                      paddingLeft: `${geom.marginLeft}px`, 
                      paddingRight: `${geom.marginRight}px`,
                      display: "flex", alignItems: "center", justifyContent: pageNumAlignStyle,
                      pointerEvents: "none",
                      zIndex: 10,
                    }}>
                      <span style={{
                        color: pageNumColor, fontSize: `${pageNumSize}pt`,
                        fontFamily: styles.page.fontFamily, lineHeight: 1, letterSpacing: "0.04em",
                      }}>
                        {getPageLabel(i)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Hidden measurement container */}
      <div ref={measureRef} id="md2docs-measure" aria-hidden
        style={{ position: "fixed", left: -20000, top: -20000, width: geom.contentWidth, visibility: "hidden", pointerEvents: "none" }}>
        <Html html={html} style={{ position: "relative", ...styleObj(baseStyle(styles)) }} />
      </div>
    </div>
  );
}

const TOOL = "grid h-[30px] w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground";

/* "font-size:11pt;color:#111;" → React style object */
function styleObj(css) {
  const o = {};
  css.split(";").forEach((d) => {
    const idx = d.indexOf(":");
    if (idx === -1) return;
    const k = d.slice(0, idx).trim();
    const v = d.slice(idx + 1).trim();
    if (!k) return;
    o[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  });
  return o;
}
