import { useImperativeHandle, useMemo, useRef, type Ref } from "react";
import { colored } from "@/lib/colored";

export interface EditorHandle {
  /** The place of the cursor, in letters. */
  cursor(): number;
  /** Goes to a line, from 1. `mark` chooses all of it. */
  goTo(line: number, mark?: boolean): void;
  put(cursor: number): void;
}

/**
 * The text in colours. The letters are written by a layer below a clear text field, and both wrap in the same way.
 * The stripe on the left has the colour that the scene has on the timeline.
 */
export function Editor({ md, colors, active, onChange, onScene, handle }: { md: string; colors: string[]; active: number; onChange: (md: string) => void; /** The cursor was put into a scene. */ onScene: (scene: number) => void; handle: Ref<EditorHandle> }) {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => colored(md), [md]);
  useImperativeHandle(handle, () => ({
    cursor: () => field.current?.selectionStart ?? md.length,
    put: (cursor) => field.current?.setSelectionRange(cursor, cursor),
    goTo: (line, mark) => {
      const [el, row] = [box.current, page.current?.children[line - 1] as HTMLElement | undefined];
      if (!el || !row) return;
      if (mark) {
        const from = md.split("\n").slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
        field.current?.focus({ preventScroll: true });
        field.current?.setSelectionRange(from, from + (md.split("\n")[line - 1]?.length ?? 0));
      }
      const { offsetTop: top, offsetHeight: tall } = row;
      if (mark ? top < el.scrollTop || top + tall > el.scrollTop + el.clientHeight : true) el.scrollTo({ top: Math.max(0, top - (mark ? el.clientHeight / 2 : 16)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    },
  }), [md]);
  const layer = "col-start-1 row-start-1 min-w-0 py-3 pr-4 pl-5 font-mono text-[13px] leading-[1.65] whitespace-pre-wrap [overflow-wrap:anywhere] [tab-size:2]";
  return (
    <div ref={box} className="relative h-[45dvh] overflow-y-auto bg-muted/30 focus-within:ring-2 focus-within:ring-ring focus-within:ring-inset lg:h-auto lg:min-h-0 lg:flex-1">
      <div className="grid min-h-full">
        <div ref={page} aria-hidden className={`md-colors pointer-events-none ${layer}`}>
          {lines.map(({ pieces, scene }, i) => (
            <div key={i} className={`relative min-h-[1.65em] ${scene >= 0 && scene === active ? "md-active" : ""}`}>
              {scene >= 0 && <i className="absolute -left-5 h-full w-[3px]" style={{ background: colors[scene] }} />}
              {pieces.map(([kind, text], k) => (kind ? <span key={k} className={`md-${kind}`}>{text}</span> : text))}
            </div>
          ))}
        </div>
        <textarea
          ref={field} aria-label="Markdown" value={md} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => {
            const line = md.slice(0, e.currentTarget.selectionStart).split("\n").length;
            const { scene } = lines[line - 1] ?? { scene: -1 };
            if (scene >= 0) onScene(scene);
          }}
          className={`relative block resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-video/30 selection:text-transparent ${layer}`}
        />
      </div>
    </div>
  );
}
