/** What the page in VS Code and the extension say to each other. */
export type FromPage =
  /** One of the calls of lib/api.ts, which the extension answers from the disk and from Git. */
  | { type: "ask"; id: number; url: string }
  /** `part`: which diagram, or which slides, of the file. */
  | { type: "edit"; as: string; part?: number }
  /** A file of the same repository, which a link leads to. */
  | { type: "open"; file: string }
  | { type: "find" }
  /** The page shows this many topics now. */
  | { type: "shown"; topics: number };
export type ToPage =
  | { type: "answer"; id: number; status: number; data: unknown }
  /** Someone is writing in the file. */
  | { type: "text"; text: string }
  /** The file was committed, or differs from the last commit now. */
  | { type: "versions" };
/** What the page is told when it is made. */
export interface Start {
  repo: string;
  file: string;
  logo: string;
  /** Its address on the website, where the repository is on GitHub. */
  web?: string;
}
