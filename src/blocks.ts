import { type App, type MarkdownPostProcessorContext, MarkdownRenderChild, Modal, setIcon } from "obsidian";
import { AppFrame, isDark, type Message, PageFrame } from "./frame";
import { ARCH, SLIDES } from "./page";
import { around, fenced } from "./text";

export type Language = "md2arch" | "arch" | "md2slides" | "dbml";
export const LANGUAGES: Language[] = ["md2arch", "arch", "md2slides", "dbml"];
/** The language of diagrams in slides, as Md2Magic knows it. */
const OF_SLIDES = /=>|\]\s*\||^(?!\s*(?:group|entity)\s)[^"\n]*\{\s*$/m;
const MOST = 20_000;
/** An app that says nothing for this long is not there. */
const PATIENCE = 20_000;

/** A block in a note, drawn where it stands. */
export class Block extends MarkdownRenderChild {
  private started = false;
  constructor(private readonly app: App, el: HTMLElement, private readonly language: Language, private readonly source: string, private readonly context: MarkdownPostProcessorContext, private readonly openPage: (path: string) => void) { super(el); }

  onload() {
    this.containerEl.addClass("md2magic-block");
    // A long note only draws what is nearly in sight.
    const watch = new IntersectionObserver((seen) => {
      if (this.started || !seen.at(-1)?.isIntersecting) return;
      this.started = true;
      watch.disconnect();
      this.draw();
    }, { rootMargin: "600px" });
    watch.observe(this.containerEl);
    this.register(() => watch.disconnect());
  }

  private draw() {
    const bar = this.containerEl.createDiv({ cls: "md2magic-bar" });
    const box = this.containerEl.createDiv({ cls: "md2magic-box is-loading" });
    const button = (icon: string, name: string, run: () => void) => {
      const b = bar.createEl("button", { cls: "md2magic-button" });
      setIcon(b.createSpan({ attr: { "aria-hidden": "true" } }), icon);
      b.createSpan({ text: name });
      this.registerDomEvent(b, "click", run);
    };
    const size = (height: unknown) => {
      if (typeof height !== "number" || height <= 0) return;
      box.removeClass("is-loading");
      box.setCssProps({ "--md2magic-height": `${Math.min(MOST, height)}px` });
    };
    button("book-open", "Open as a page", () => this.openPage(this.context.sourcePath));
    if (this.language === "dbml") {
      const frame: PageFrame = this.addChild(new PageFrame(this.app, box, "db", { program: "Obsidian", file: "database.dbml", dark: isDark(), still: true, noSql: true }, (m) => {
        if (m.type === "size") size(m.height);
        else if (m.type === "ask") frame.tell(m.what === "text" ? { type: "answer", id: m.id, value: this.source } : { type: "answer", id: m.id, value: [] });
      }));
      return;
    }
    // Both apps have a language called `arch`.
    const arch = this.language === "md2arch" || (this.language === "arch" && !OF_SLIDES.test(this.source));
    const place = this.context.getSectionInfo(this.containerEl);
    const { heading = this.context.sourcePath.replace(/^.*\//, "").replace(/\.md$/, ""), before, after } = place ? around(place.text, place.lineStart) : { before: "", after: "" };
    const name = heading;
    const origin = arch ? ARCH : SLIDES;
    const md = arch ? `## ${heading}\n\n${before}\n\n${fenced("md2arch", this.source)}\n${after}` : this.language === "arch" ? fenced("arch", this.source) : this.source;
    const present = (mode: "present" | "live", index?: number) => new Present(this.app, origin, name, { md, name, mode, index }).open();
    if (arch) button("activity", "Live traffic", () => present("live"));
    button("play", "Present", () => present("present"));
    const lost = box.win.setTimeout(() => box.setText(`${arch ? "md2arch" : "md2slides"} does not answer, so this can't be drawn now. It is still in the note.`), PATIENCE);
    this.register(() => box.win.clearTimeout(lost));
    this.addChild(new AppFrame(this.app, box, origin, name, { md, name, mode: "view" }, (m) => {
      box.win.clearTimeout(lost);
      if (m.type === "md2magic:size") size(m.height);
      else if (m.type === "md2magic:open") present("present", typeof m.index === "number" ? m.index : 0);
    }));
  }
}

/** Slides, or a diagram step by step, over the whole window. */
class Present extends Modal {
  private frame?: AppFrame;
  constructor(app: App, private readonly origin: string, private readonly name: string, private readonly show: Record<string, unknown>) { super(app); }
  onOpen() {
    this.modalEl.addClass("md2magic-present");
    this.modalEl.setAttribute("aria-label", this.name);
    this.frame = new AppFrame(this.app, this.contentEl, this.origin, this.name, this.show, (m: Message) => {
      if (m.type === "md2magic:close") this.close();
      // From here on the keys belong to the presentation.
      else if (m.type === "md2magic:shown") this.frame?.el.focus();
    });
    this.frame.load();
  }
  onClose() {
    this.frame?.unload();
    this.contentEl.empty();
  }
}
