import { Braces, Clapperboard, Database, FileText, Image, type LucideIcon, Network, Presentation } from "lucide-react";

export type ProductId = "docs" | "slides" | "arch" | "db" | "api";
/** The products that have a page here and take the login. */
export type AppId = Exclude<ProductId, "db" | "api">;

export interface ProductInfo<Id extends string = ProductId> {
  id: Id;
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
export const PRODUCTS: ProductInfo<AppId>[] = [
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

/** It shows databases, and has nothing to edit in a repository here. */
export const DB: ProductInfo<"db"> = {
  id: "db",
  name: "md2db",
  makes: "Database",
  make: "database",
  icon: Database,
  text: "Know why every table is there, how tables are connected, and what changed.",
  points: ["Reasons, relations and private data", "Every commit is a version", "Reads DBML and SQL"],
  color: "text-db",
  field: "bg-db-field text-white",
  accent: "text-emerald-400",
};

/** It shows OpenAPI files, and has nothing to edit in a repository here. */
export const API: ProductInfo<"api"> = {
  id: "api",
  name: "md2api",
  makes: "API",
  make: "API",
  icon: Braces,
  text: "Open a Swagger file and get docs to read, to try, and to check for changes that break apps.",
  points: ["Swagger 2 and OpenAPI 3.0 to 3.2", "Try it, with code in nine languages", "What is new, as a plan for your AI"],
  color: "text-api",
  field: "bg-api-field text-white",
  accent: "text-cyan-400",
};

/** It makes films in the browser. Here a film is shown as its text. */
export const VIDEO: ProductInfo<"video"> = {
  id: "video",
  name: "md2video",
  makes: "Video",
  make: "video",
  icon: Clapperboard,
  text: "One Markdown file becomes a film with a voice. Your browser draws it and saves the MP4.",
  points: ["Diagrams that build themselves", "Voice, subtitles and music", "See each scene before and now"],
  color: "text-video",
  field: "bg-video-field text-white",
  accent: "text-rose-400",
};

/** It makes images in the browser. Here they are shown as their text. */
export const IMAGE: ProductInfo<"image"> = {
  id: "image",
  name: "md2image",
  makes: "Image",
  make: "image",
  icon: Image,
  text: "One Markdown file becomes every image: posts, carousels, infographics and thumbnails.",
  points: ["Infographics from blog posts", "Every size from the same words", "Sharp code and diagrams"],
  color: "text-image",
  field: "bg-image-field text-white",
  accent: "text-fuchsia-400",
};

/** What the first screen shows with an example, in this order. */
export const SUITE = [...PRODUCTS, DB, API, VIDEO, IMAGE];
export type SuiteId = (typeof SUITE)[number]["id"];

/** These need no login here, so they are only links. */
export const SITES = [
  { info: DB, href: "https://db.md2magic.cybertechmind.com", see: "https://db.md2magic.cybertechmind.com/?example", open: "See a database", start: "Database docs", from: "from DBML or SQL" },
  { info: API, href: "https://api.md2magic.cybertechmind.com", see: "https://api.md2magic.cybertechmind.com/?example", open: "See an API", start: "API docs", from: "from Swagger or OpenAPI" },
  { info: VIDEO, href: "https://video.md2magic.cybertechmind.com/app", see: "https://video.md2magic.cybertechmind.com", open: "See a film", start: "Video", from: "from Markdown" },
  { info: IMAGE, href: "https://image.md2magic.cybertechmind.com/app", see: "https://image.md2magic.cybertechmind.com", open: "See an image", start: "Images", from: "from a blog post" },
];

/** The task app beside the suite. It opens no files, so it is no product here. */
export const TASKFLOW = "https://taskflow.cybertechmind.com/";

/** Which apps can open a file, by its name. */
export const appsFor = (path: string): ProductInfo[] =>
  /\.(dbml|ya?ml|json)$/i.test(path) ? [] : PRODUCTS.filter((p) => (/\.arch$/i.test(path) ? p.id === "arch" : /\.markdown$/i.test(path) ? p.id === "docs" : true));

const link = (startUrl: string, query: Record<string, string>) => {
  const url = new URL(startUrl);
  url.search = new URLSearchParams(query).toString();
  return url.href;
};
/** The address that opens a file in an app. */
export const openUrl = (startUrl: string, repo: string, file: string) => link(startUrl, { repo, file });
/** Of a film or images: where they open. They need the app that made them to be seen. */
export const siteUrl = (file: { path: string; site?: "video" | "image" }, repo: string) => {
  const site = file.site && SITES.find((s) => s.info.id === file.site);
  return site && openUrl(site.href, repo, file.path);
};
/** The address that starts something new in a repository, with a diagram in it if there is one. */
export const newUrl = (startUrl: string, repo: string, diagram?: string) => link(startUrl, { repo, ...(diagram ? { diagram } : {}) });

/** What a file is, for its name and colour. */
export const infoOf = (file: { app: ProductId; site?: "video" | "image" }) => (file.site === "video" ? VIDEO : file.site === "image" ? IMAGE : productInfo(file.app)!);
export const suiteInfo = (id: unknown) => SUITE.find((p) => p.id === id);
export const productInfo = (id: unknown) => [...PRODUCTS, DB, API].find((p) => p.id === id);
