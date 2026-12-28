/* What the open file asks for in its front matter, on top of the panel's settings. */
import { useEffect, useMemo } from "react";
import { useDocStore } from "./useDocStore";
import { parseFrontMatter, findTemplate, setFileLine } from "@/lib/frontMatter";
import { TEMPLATES } from "@/lib/templates";
import { getVsCodeApi } from "@/lib/vscode";

export const docMeta = () => {
  const { documentMeta, markdown } = useDocStore.getState();
  return { ...documentMeta, ...parseFrontMatter(markdown).meta };
};

export function useDocMeta() {
  const documentMeta = useDocStore((s) => s.documentMeta);
  const markdown = useDocStore((s) => s.markdown);
  return useMemo(() => {
    const { meta } = parseFrontMatter(markdown);
    return { ...documentMeta, ...meta, fileTitle: meta.title, fileDate: meta.date };
  }, [documentMeta, markdown]);
}

let before: { templateKey: string; styles: any } | null = null;
const wantedTemplate = () => {
  const s = useDocStore.getState();
  return findTemplate(parseFrontMatter(s.markdown).template, s.customTemplates, TEMPLATES);
};

/* Switch to the file's template, and back again for a file that names none.
   `fresh` is for when something else has just chosen the template. */
export function applyFileTemplate(fresh = false) {
  if (fresh) before = null;
  const key = wantedTemplate();
  const s = useDocStore.getState();
  if (key) {
    if (before && s.templateKey === key) return; // already on, perhaps with changes of the user's own
    before ||= { templateKey: s.templateKey, styles: s.styles };
    s.setTemplate(key);
  } else if (before) {
    useDocStore.setState(before);
    before = null;
  }
}

export function useFileTemplate() {
  const key = useDocStore((s) => findTemplate(parseFrontMatter(s.markdown).template, s.customTemplates, TEMPLATES));
  useEffect(() => { applyFileTemplate(); }, [key]);
}

/* A saved document comes back as it was left: its template is not put on again over its changes. */
export function resumeFileTemplate(plain: { templateKey: string; styles: any }) {
  const key = wantedTemplate();
  if (key && key === useDocStore.getState().templateKey) before = plain;
  else applyFileTemplate(true);
}

/* The user's own choice in the app. When the file names that setting itself, its line changes
   along, or the file would win again. (In VS Code the text belongs to VS Code.) */
const setLine = (name: string, value: string) => {
  const { markdown, setMarkdown } = useDocStore.getState();
  if (getVsCodeApi()) return;
  const text = setFileLine(markdown, name, value);
  if (text !== markdown) setMarkdown(text);
};
export function chooseTemplate(key: string) {
  const s = useDocStore.getState();
  s.setTemplate(key);
  setLine("template", (s.customTemplates[key] || (TEMPLATES as any)[key]).name);
}
export function choosePage(name: "orientation" | "margin", value: string) {
  useDocStore.getState().updateStyle("page", name, value);
  setLine(name === "orientation" ? "page" : name, value);
}
export function chooseCover(on: boolean) {
  useDocStore.getState().setCover({ enabled: on });
  setLine("cover", on ? "true" : "false");
}
