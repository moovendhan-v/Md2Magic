import { FileText, type LucideIcon, Network, Presentation } from "lucide-react";

export type ProductId = "docs" | "slides" | "arch";

export interface ProductInfo {
  id: ProductId;
  name: string;
  makes: string;
  icon: LucideIcon;
  text: string;
  points: string[];
  color: string;
  tint: string;
}

/** What the hub says about each product. Addresses and status come from the server. */
export const PRODUCTS: ProductInfo[] = [
  {
    id: "docs",
    name: "md2docs",
    makes: "Documents",
    icon: FileText,
    text: "Turn Markdown into a finished Word or PDF document, with templates, math and diagrams.",
    points: ["Word, PDF and HTML export", "Click any part to restyle it", "View-only share links"],
    color: "text-docs",
    tint: "bg-docs/10",
  },
  {
    id: "slides",
    name: "md2slides",
    makes: "Decks",
    icon: Presentation,
    text: "One Markdown file is one deck. Edit on the slide or in the text, then present it.",
    points: ["Presenter view and phone remote", "PowerPoint import", "Charts from CSV files"],
    color: "text-slides",
    tint: "bg-slides/10",
  },
  {
    id: "arch",
    name: "md2arch",
    makes: "Diagrams",
    icon: Network,
    text: "Describe a system in a few lines, or have the diagram drawn from a repository.",
    points: ["AWS, Azure, Google Cloud and Kubernetes icons", "Flowcharts, ERDs and sequences", "PNG and SVG export"],
    color: "text-arch",
    tint: "bg-arch/10",
  },
];

export const productInfo = (id: unknown) => PRODUCTS.find((p) => p.id === id);
