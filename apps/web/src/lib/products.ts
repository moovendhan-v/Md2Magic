import { FileText, type LucideIcon, Network, Presentation } from "lucide-react";

export type ProductId = "docs" | "slides" | "arch";

export interface ProductInfo {
  id: ProductId;
  name: string;
  makes: string;
  make: string;
  icon: LucideIcon;
  text: string;
  points: string[];
  color: string;
  /** A flat field of the product's colour, with the text colour that is readable on it. */
  field: string;
  /** The colour on the dark editor. */
  accent: string;
}

/** What the hub says about each product. Addresses and status come from the server. */
export const PRODUCTS: ProductInfo[] = [
  {
    id: "docs",
    name: "md2docs",
    makes: "Document",
    make: "document",
    icon: FileText,
    text: "Turn Markdown into a finished Word or PDF document, with templates, math and diagrams.",
    points: ["Word, PDF and HTML export", "Click any part to restyle it", "View-only share links"],
    color: "text-docs",
    field: "bg-docs-field text-zinc-950",
    accent: "text-amber-400",
  },
  {
    id: "slides",
    name: "md2slides",
    makes: "Deck",
    make: "deck",
    icon: Presentation,
    text: "One Markdown file is one deck. Edit on the slide or in the text, then present it.",
    points: ["Presenter view and phone remote", "PowerPoint import", "Charts from CSV files"],
    color: "text-slides",
    field: "bg-slides-field text-white",
    accent: "text-blue-400",
  },
  {
    id: "arch",
    name: "md2arch",
    makes: "Diagram",
    make: "diagram",
    icon: Network,
    text: "Describe a system in a few lines, or have the diagram drawn from a repository.",
    points: ["AWS, Azure, Google Cloud and Kubernetes icons", "Flowcharts, ERDs and sequences", "PNG and SVG export"],
    color: "text-arch",
    field: "bg-arch-field text-white",
    accent: "text-violet-400",
  },
];

/** Which apps can open a file, by its name. */
export const appsFor = (path: string): ProductInfo[] =>
  PRODUCTS.filter((p) => (/\.arch$/i.test(path) ? p.id === "arch" : /\.markdown$/i.test(path) ? p.id === "docs" : true));

const link = (startUrl: string, query: Record<string, string>) => {
  const url = new URL(startUrl);
  url.search = new URLSearchParams(query).toString();
  return url.href;
};
/** The address that opens a file in an app. */
export const openUrl = (startUrl: string, repo: string, file: string) => link(startUrl, { repo, file });
/** The address that starts something new in a repository, with a diagram in it if there is one. */
export const newUrl = (startUrl: string, repo: string, diagram?: string) => link(startUrl, { repo, ...(diagram ? { diagram } : {}) });

export const productInfo = (id: unknown) => PRODUCTS.find((p) => p.id === id);
