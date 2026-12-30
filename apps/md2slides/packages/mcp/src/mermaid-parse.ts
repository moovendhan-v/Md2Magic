import mermaid from "mermaid";

/** Only reads a diagram and never draws one, so it needs no page. */
export const parse = (code: string) => mermaid.parse(code);
