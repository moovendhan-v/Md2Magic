/** The pages of the documentation, in the order they are read. Each is a file in /docs. */
export const DOC_GROUPS: [name: string, pages: string[]][] = [
  ["Start", ["start", "file-format"]],
  ["The apps", ["documents", "slides", "diagrams", "databases", "apis", "canvas"]],
  ["Show it", ["present", "shared-voice", "github", "docs-check", "explain", "runbooks"]],
  ["For developers", ["ai-tools", "vscode", "obsidian", "command-line", "self-hosting", "taskflow", "security"]],
];
export const DOC_ORDER = DOC_GROUPS.flatMap(([, pages]) => pages);
