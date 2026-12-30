//@ts-nocheck
/* The user's documents. Those of no repository are kept in this browser, each under a key of
   its own. For a repository's file only a picture of its first page and its design are kept
   here; the text stays in GitHub, and with the uncommitted edits (useGitStore). */
import { create } from "zustand";
import { TEMPLATES } from "@/lib/templates";
import { normalizeStyles } from "@/lib/styles";
import { parseFrontMatter, frontMatterEnd } from "@/lib/frontMatter";
import { loadAll, loadItem, saveItem, removeItem } from "@/lib/storage";
import { useDocStore, templatesReady } from "@/store/useDocStore";
import { resumeFileTemplate } from "@/store/fileSettings";
import { useGitStore } from "@/store/useGitStore";

const DOC = "md2docs_doc:";
const WAIT = 300;
const BIG_PICTURE = 150_000;

const DESIGN = ["templateKey", "styles", "elementOverrides", "hrPageBreak", "tocOptions", "cover", "documentMeta", "customCss"];
const designNow = () => Object.fromEntries(DESIGN.map((k) => [k, useDocStore.getState()[k]]));
const { tocOptions } = useDocStore.getState();

/* What a new document starts with. */
export function plainDesign(templateKey = "boardroom") {
  const s = useDocStore.getState();
  const source = s.customTemplates[templateKey] || TEMPLATES[templateKey] || TEMPLATES.boardroom;
  return {
    templateKey, styles: normalizeStyles(source.styles), elementOverrides: {}, hrPageBreak: false, tocOptions,
    cover: { ...s.cover, enabled: false, title: "", subtitle: "", abstract: "" }, customCss: "",
    documentMeta: { title: "", subtitle: "", author: "", organization: "", version: "", logoUrl: "", date: s.documentMeta.date },
  };
}

/* The first line that says what a document is about. */
export function titleOf(text = "") {
  const { meta } = parseFrontMatter(text);
  const lines = text.split("\n");
  const heading = lines.slice(frontMatterEnd(lines) + 1).find((l) => /^#{1,3}\s+\S/.test(l)) || "";
  return (meta.title || heading.replace(/^#+\s+/, "").replace(/[*_`]|\[([^\]]*)\]\([^)]*\)/g, "$1")).trim();
}
const asFileName = (title) => title.replace(/[\\/:*?"<>|#]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);

/* The first page as it is drawn now, for its card on the home page. */
function firstPage() {
  const page = document.querySelector(".page-content-wrapper");
  if (!page) return null;
  const copy = page.cloneNode(true);
  copy.className = "";
  copy.querySelectorAll(":scope > style").forEach((el) => el.remove());
  copy.querySelectorAll(".preview-interactive").forEach((el) => el.classList.remove("preview-interactive"));
  copy.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    if (!src.startsWith("data:") || src.length < BIG_PICTURE) return;
    img.removeAttribute("src");
    img.style.background = "#8883";
  });
  return { html: copy.outerHTML, width: page.offsetWidth, height: page.offsetHeight };
}

let timer = 0;
let autoName = false; // the name follows the first heading until the user gives one
const put = (doc) => saveItem(DOC + doc.id, JSON.stringify(doc), "your document");
const newId = () => crypto.randomUUID().slice(0, 13);
const gitId = (key) => `git:${key}`;

export const useLibrary = create((set, get) => {
  const remember = (doc) => set({ docs: [doc, ...get().docs.filter((d) => d.id !== doc.id)] });

  const save = () => {
    clearTimeout(timer);
    timer = 0;
    const { open } = get();
    if (!open) return Promise.resolve();
    const was = get().docs.find((d) => d.id === open);
    const { markdown, fileName } = useDocStore.getState();
    const page = firstPage() || was?.page;
    const base = { id: open, name: fileName, at: Date.now(), design: designNow(), page };
    let doc;
    if (open.startsWith("git:")) doc = { ...base, key: open.slice(4) };
    else {
      if (!was && !markdown.trim()) return Promise.resolve(); // nothing written yet
      if (autoName) {
        const name = asFileName(titleOf(markdown)) || "document";
        if (name !== fileName) {
          doc = { ...base, name };
          useDocStore.setState({ fileName: name });
          clearTimeout(timer);
          timer = 0;
        }
      }
      doc = { ...(doc || base), text: markdown, autoName };
    }
    remember(doc);
    return put(doc);
  };

  /* Puts a document in the editor. */
  const show = async (doc) => {
    await get().leave();
    await templatesReady();
    autoName = Boolean(doc.autoName);
    const design = { ...plainDesign(), ...doc.design };
    useDocStore.setState({ ...design, markdown: doc.text, fileName: doc.name, assetBase: "", pages: [] });
    resumeFileTemplate(plainDesign());
    set({ open: doc.id, session: get().session + 1 });
  };

  return {
    docs: [],
    loaded: false,
    open: "", // the document in the editor
    session: 0, // one more each time another document is opened

    load: async () => {
      const all = (await loadAll(DOC).catch(() => [])).map((d) => JSON.parse(d)).sort((a, b) => b.at - a.at);
      set({ docs: all, loaded: true });
    },

    save,

    /* Before something else is shown: keep what is open. */
    leave: async () => {
      const done = timer || get().open ? save() : null;
      set({ open: "" });
      await done;
      useGitStore.getState().detach();
    },

    start: ({ text = "", name = "", template } = {}) =>
      show({ id: newId(), text, name: name || "document", autoName: !name, design: plainDesign(template) }),

    openDoc: async (id) => {
      const stored = await loadItem(DOC + id).catch(() => null);
      if (!stored) return false;
      await show(JSON.parse(stored));
      return true;
    },

    openFile: async (repo, path) => {
      await get().leave();
      await useGitStore.getState().openFile(repo, path);
      return get().open !== "";
    },

    openFolder: async (repo, folder) => {
      await get().leave();
      const made = await useGitStore.getState().openFolder(repo, folder);
      if (!made) return false;
      autoName = false;
      set({ open: newId(), session: get().session + 1 });
      get().touch();
      return true;
    },

    /* A repository's file is about to be drawn: bring back the design it had here. */
    design: async (key) => {
      const stored = await loadItem(DOC + gitId(key)).catch(() => null);
      await templatesReady();
      useDocStore.setState({ ...plainDesign(), ...(stored ? JSON.parse(stored).design : {}) });
    },
    shown: (key) => {
      const id = gitId(key);
      if (get().open !== id) set({ open: id, session: get().session + 1 });
    },

    /* The open document went into a repository, so this browser needs no second copy. */
    moved: async (key) => {
      const { open } = get();
      set({ open: gitId(key), docs: get().docs.filter((d) => d.id !== open) });
      if (open && !open.startsWith("git:")) await removeItem(DOC + open);
      get().touch();
    },

    /* The text in the editor has no file in a repository any more: it is a document of this browser now. */
    keepHere: () => {
      if (!get().open.startsWith("git:")) return;
      autoName = false;
      set({ open: newId() });
      get().touch();
    },

    /* Another account, or none: nothing of the repositories stays behind. */
    forgetRepositories: async () => {
      clearTimeout(timer);
      if (get().open.startsWith("git:")) set({ open: "" });
      const all = (await loadAll(DOC).catch(() => [])).map((d) => JSON.parse(d));
      set({ docs: get().docs.filter((d) => !d.key) });
      await Promise.all(all.filter((d) => d.key).map((d) => removeItem(DOC + d.id)));
    },

    rename: async (id, name) => {
      const doc = { ...get().docs.find((d) => d.id === id), name: asFileName(name) || "document", autoName: false };
      set({ docs: get().docs.map((d) => (d.id === id ? doc : d)) });
      await put(doc);
    },
    /* A name typed in the editor. */
    nameOpen: (name) => {
      autoName = false;
      useDocStore.setState({ fileName: name });
    },
    copy: async (id) => {
      const doc = { ...get().docs.find((d) => d.id === id), id: newId(), at: Date.now(), autoName: false };
      doc.name = `${doc.name} copy`;
      remember(doc);
      await put(doc);
    },
    remove: async (id) => {
      set({ docs: get().docs.filter((d) => d.id !== id) });
      await removeItem(DOC + id);
    },

    /* Something changed: save when it has been quiet for a moment. */
    touch: () => {
      if (!get().open) return;
      clearTimeout(timer);
      timer = window.setTimeout(save, WAIT);
    },
  };
});

if (typeof window !== "undefined") {
  const watched = ["markdown", "fileName", "pages", ...DESIGN];
  useDocStore.subscribe((s, prev) => {
    if (watched.some((k) => s[k] !== prev[k])) useLibrary.getState().touch();
  });
  window.addEventListener("pagehide", () => { if (timer) useLibrary.getState().save(); });
}
