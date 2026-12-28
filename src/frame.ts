import { type App, Component } from "obsidian";
import { htmlOf, type Kind } from "./page";

export type Message = { type: string } & Record<string, unknown>;
export const isDark = () => activeDocument.body.hasClass("theme-dark");

/** A frame in a view or a note, and what the two say to each other. */
abstract class Frame extends Component {
  el!: HTMLIFrameElement;
  constructor(protected readonly app: App, private readonly box: HTMLElement, private readonly title: string, private readonly hear: (m: Message) => void) { super(); }
  protected abstract fill(el: HTMLIFrameElement): void;
  protected abstract readonly origin: string;
  onload() {
    this.el = this.box.createEl("iframe", { cls: "md2magic-frame", attr: { title: this.title, allow: "fullscreen; autoplay; clipboard-write" } });
    this.registerDomEvent(this.box.win, "message", (e: MessageEvent<unknown>) => {
      if (e.source !== this.el.contentWindow || (this.origin !== "*" && e.origin !== this.origin)) return;
      const m = e.data as Partial<Message> | null;
      if (typeof m?.type !== "string") return;
      if (!this.common(m as Message)) this.hear(m as Message);
    });
    this.fill(this.el);
  }
  onunload() { this.el.remove(); }
  tell(m: Message) { this.el.contentWindow?.postMessage(m, this.origin); }

  /** What every page asks for. */
  private common(m: Message): boolean {
    if (m.type === "open" && typeof m.url === "string") {
      if (/^https?:\/\//.test(m.url)) this.box.win.open(m.url);
      return true;
    }
    if (m.type === "copy" && typeof m.text === "string") {
      void navigator.clipboard.writeText(m.text);
      return true;
    }
    if (m.type !== "key") return false;
    // The shortcuts of Obsidian work while the page has the focus.
    this.box.doc.body.dispatchEvent(new KeyboardEvent("keydown", { ...m, bubbles: true, cancelable: true }));
    return true;
  }
}

/** One of the pages that come with the plugin. */
export class PageFrame extends Frame {
  protected readonly origin = "*";
  constructor(app: App, box: HTMLElement, private readonly kind: Kind, private readonly start: { file: string } & Record<string, unknown>, hear: (m: Message) => void) { super(app, box, start.file, hear); }
  protected fill(el: HTMLIFrameElement) {
    // Those without frames of their own are kept apart from Obsidian completely.
    if (this.kind !== "magic") el.setAttribute("sandbox", "allow-scripts allow-forms");
    el.srcdoc = htmlOf(this.kind, this.start, isDark());
    this.registerEvent(this.app.workspace.on("css-change", () => this.tell({ type: "dark", dark: isDark() })));
  }
}

/** The part of md2arch or md2slides that draws a text for the page around it. */
export class AppFrame extends Frame {
  constructor(app: App, box: HTMLElement, protected readonly origin: string, title: string, private readonly show: Record<string, unknown>, hear: (m: Message) => void) {
    super(app, box, title, (m) => { if (m.type === "md2magic:ready") this.draw(); else hear(m); });
  }
  private draw() { this.tell({ type: "md2magic:show", ...this.show, dark: isDark() }); }
  protected fill(el: HTMLIFrameElement) {
    el.src = `${this.origin}/embed`;
    this.registerEvent(this.app.workspace.on("css-change", () => this.draw()));
  }
}
