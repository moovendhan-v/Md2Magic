/** What is different from the other extensions of Md2Magic. The rest of these files is the same in md2db and md2api. */
export const NAME = "md2db";
export const VIEW = "md2db.file";
export const FILE = /\.(dbml|sql|md|markdown)$/i;
export const GLOB = "**/*.{dbml,sql,md,markdown}";
/** Whether the text describes a database. Most Markdown files, and many SQL files, are something else. */
export function fits(text: string, path: string): boolean {
  if (/\.dbml$/i.test(path)) return true;
  if (/\.sql$/i.test(path)) return /^\s*create\s+(?:(?:global|local|temporary|temp|unlogged)\s+)*table\b/im.test(text);
  return /^ {0,3}(`{3,}|~{3,})[ \t]*dbml\b/im.test(text);
}
export const FIRST = "Open a .dbml or .sql file first, or a Markdown file with a dbml block.";
export const NONE = "There is no file with a database in this folder";
