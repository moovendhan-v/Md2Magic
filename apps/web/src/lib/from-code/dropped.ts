import { type CodeFile, LARGEST, MOST_FILES } from "./index.ts";

/** One letter takes up to four bytes. More than this is never needed to see that a file is too large. */
export const readFile = async (f: File, name = f.name): Promise<CodeFile> => ({ name, text: await f.slice(0, 4 * LARGEST + 4).text().catch(() => "") });

/** What was dropped. Of a folder, only the files that can be meant. */
export async function dropped(data: DataTransfer): Promise<CodeFile[]> {
  // The browser forgets both as soon as something is awaited.
  const entries = [...data.items].map((i) => i.webkitGetAsEntry()).filter((e) => e !== null);
  const files = [...data.files];
  if (!entries.some((e) => e.isDirectory)) return Promise.all(files.map((f) => readFile(f)));
  const out: CodeFile[] = [];
  const walk = async (e: FileSystemEntry, top: boolean): Promise<void> => {
    if (out.length > MOST_FILES) return;
    if (e.isFile) {
      if (!top && !/\.(ya?ml|tf|tofu|json)$/i.test(e.name)) return;
      const f = await new Promise<File>((done, failed) => (e as FileSystemFileEntry).file(done, failed));
      const read = await readFile(f, e.fullPath.replace(/^\//, ""));
      // Folders are full of JSON for other things.
      if (top || !/\.json$/i.test(e.name) || /"(openapi|swagger)"\s*:/.test(read.text)) out.push(read);
    } else if (top || !/^\.|^(node_modules|vendor)$/.test(e.name)) {
      const reader = (e as FileSystemDirectoryEntry).createReader();
      // A folder is given in pieces, and the last one is empty.
      for (;;) {
        const some = await new Promise<FileSystemEntry[]>((done, failed) => reader.readEntries(done, failed));
        if (!some.length) break;
        for (const x of some) await walk(x, false);
      }
    }
  };
  for (const e of entries) await walk(e, true).catch(() => {});
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
