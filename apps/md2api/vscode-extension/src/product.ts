/** What is different from the other extensions of Md2Magic. The rest of these files is the same in md2db and md2api. */
export const NAME = "md2api";
export const VIEW = "md2api.file";
export const FILE = /\.(ya?ml|json|md|markdown)$/i;
export const GLOB = "**/*.{yaml,yml,json,md,markdown}";
/** Whether the text is an API, or a Markdown file with one in it. Most YAML and JSON files are something else. */
export function fits(text: string, path: string): boolean {
  if (/\.(md|markdown)$/i.test(path)) return /^ {0,3}(`{3,}|~{3,})[ \t]*(openapi|swagger)\b/im.test(text);
  return /^\s{0,4}(["']?)(openapi|swagger)\1\s*:\s*["']?\d/m.test(text.slice(0, 20_000)) || /^\s*\{\s*"(openapi|swagger)"\s*:\s*"\d/.test(text.slice(0, 200));
}
export const FIRST = "Open an OpenAPI or Swagger file first.";
export const NONE = "There is no OpenAPI or Swagger file in this folder";
