import { createContext, useContext } from "react";

/* How parts of the app ask for a document. App.tsx does it, as it also changes the address. */
export interface Open {
  blank: () => void;
  text: (text: string, name?: string, template?: string) => void;
  doc: (id: string) => void;
  file: (repo: string, path: string) => void;
  folder: (repo: string, folder: string) => void;
  files: (files: File[]) => void;
  home: (place?: "documents" | "templates") => void;
}
const nothing = () => {};
export const OpenContext = createContext<Open>({ blank: nothing, text: nothing, doc: nothing, file: nothing, folder: nothing, files: nothing, home: nothing });
export const useOpen = () => useContext(OpenContext);
