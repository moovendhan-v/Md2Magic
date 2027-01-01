import { readFileSync } from "node:fs";
import { marked, type Tokens } from "marked";
import type { Plugin } from "vite";

export interface Page {
  /** Its address, such as "/docs". */
  path: string;
  title: string;
  /** Without one, it is the first paragraph of the text. */
  description?: string;
  /** What is on it, for those who don't run its scripts. */
  text?: string;
  /** The page that says the same and is the one to find. */
  same?: string;
  /** What it is, in the words of schema.org. */
  data?: object;
}
/** A page for one thing that people look for. The app shows the same words. */
export interface Need { path: string; title: string; description: string; heading: string; text: string; points: [string, string][]; faq: [string, string][] }
export const pageOf = ({ path, title, description, heading, text, points, faq }: Need): Page => ({
  path, title, description,
  text: [`# ${heading}`, text, ...[...points, ...faq].map(([name, about]) => `## ${name}\n\n${about}`)].join("\n\n"),
});
/** Who makes the apps. Each website points to this one person, so that searches for the name find them all. */
const PERSON = {
  "@type": "Person", "@id": "https://profile.cybertechmind.com/#person", name: "Moovendhan V", alternateName: ["Moovendhan", "CyberTechMind"], url: "https://profile.cybertechmind.com",
  sameAs: ["https://github.com/moovendhan-v", "https://www.linkedin.com/in/moovendhanv", "https://www.youtube.com/@CyberTechMind", "https://www.cybertechmind.com/"],
};
/** The page at /about, for the app with this name. */
export const aboutPage = (name: string): Page => ({
  path: "/about",
  title: `About ${name} and who makes it: Moovendhan V`,
  description: `${name} is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.`,
  text: `# Built by Moovendhan V

[Moovendhan V](https://profile.cybertechmind.com/about) is an AWS Cloud and Backend Engineer in Puducherry, India, also known as CyberTechMind. ${name} is one of the apps that Moovendhan makes. They are free and open source.

- [Profile](https://profile.cybertechmind.com/about)
- [CyberTechMind, the blog](https://www.cybertechmind.com/)
- [GitHub](https://github.com/moovendhan-v)
- [LinkedIn](https://www.linkedin.com/in/moovendhanv)
- [YouTube](https://www.youtube.com/@CyberTechMind)
- [Md2Magic, all the apps](https://md2magic.cybertechmind.com/)`,
  data: { "@type": "AboutPage", name: `About ${name}`, mainEntity: PERSON },
});
interface Site {
  /** Its address, without a slash at the end. */
  site: string;
  name: string;
  /** Where the picture for links is, 1200 × 630. */
  picture: string;
  /** What the front page is about. Its title and description are in index.html. */
  text: string;
  /** Where the links to files lead in the text of the front page. In other texts, they lead to the page beside it. */
  files: string;
  /** What kind of app it is, in the words of schema.org. */
  category?: string;
  pages?: Page[];
}

const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const read = (s: string) => s.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** Markdown as plain HTML: no pictures, and links that work from everywhere. */
function toHtml(text: string, files: string) {
  const renderer = new marked.Renderer();
  renderer.image = () => "";
  renderer.html = () => "";
  renderer.link = function ({ href, tokens }: Tokens.Link) {
    const inside = this.parser.parseInline(tokens);
    if (!inside.trim() || href.startsWith("#")) return inside;
    const to = new URL(href, files);
    // The page of a file, and not the file.
    if (to.origin === new URL(files).origin && !to.hostname.endsWith("github.com")) to.pathname = to.pathname.replace(/\.md$/, "");
    return `<a href="${escape(to.href)}">${inside}</a>`;
  };
  return (marked.parse(text, { renderer, async: false }) as string).replace(/<p>\s*<\/p>\n?/g, "");
}

/** The first whole sentences of a text that fit into a search result. */
export function summary(text: string, most = 200) {
  const first = marked.lexer(text).find((t) => t.type === "paragraph" && !/^!?\[?!\[/.test(t.raw))?.raw ?? "";
  const plain = read((marked.parseInline(first, { async: false }) as string).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
  let out = "";
  for (const sentence of plain.split(/(?<=[.?!]) /)) {
    if (out && out.length + sentence.length >= most) break;
    out += (out && " ") + sentence;
  }
  return out;
}

/** A README, without what is only for people who work on the code. */
export function forReaders(file: string | URL) {
  const tokens = marked.lexer(readFileSync(file, "utf8"));
  const end = tokens.findIndex((t) => t.type === "heading" && /^(Work on|What is in this repository)/.test(t.text));
  return tokens.slice(0, end < 0 ? undefined : end).map((t) => t.raw).join("");
}

/**
 * Lets search engines, chats and AI read a website that is drawn in the browser. Each page gets a file of its own with its title,
 * its description, its one address, the picture for links, and its text for those who don't run scripts. It also writes robots.txt
 * and sitemap.xml.
 */
export function found({ site, name, picture, text, files, category = "DeveloperApplication", pages = [] }: Site): Plugin {
  const page = (html: string, { path, title, description, text, same, data }: Page) => {
    const [url, about] = [site + (same ?? path), escape(description || summary(text ?? ""))];
    if (!about) throw new Error(`${path} has no description`);
    const head = [
      `<link rel="canonical" href="${url}" />`,
      ...Object.entries({ type: "website", site_name: name, url, title: escape(title), description: about, image: site + picture, "image:width": 1200, "image:height": 630, "image:alt": escape(`${name}: what it makes`) }).map(([key, value]) => `<meta property="og:${key}" content="${value}" />`),
      `<meta name="twitter:card" content="summary_large_image" />`,
    ];
    // For search engines: what the app is. The < can't end the script.
    if (path === "/") head.push(`<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name, url, description: read(about), image: site + picture, applicationCategory: category, operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }, license: "https://opensource.org/license/mit", author: PERSON }).replaceAll("<", "\\u003c")}</script>`);
    if (data) head.push(`<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", url, ...data }).replaceAll("<", "\\u003c")}</script>`);
    const put = (from: RegExp, to: string) => {
      if (!from.test(html)) throw new Error(`index.html has no ${from}`);
      html = html.replace(from, () => to);
    };
    put(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
    put(/<meta name="description" content="[^"]*" ?\/?>/, `<meta name="description" content="${about}" />`);
    put(/<\/head>/, `${head.map((l) => `  ${l}\n  `).join("")}</head>`);
    // Outside of #root: what is in there says that the app has started (fresh.js).
    put(/<div id="root"><\/div>/, `<div id="root"></div>\n    <noscript><main style="max-width:44rem;margin:auto;padding:2rem 1rem;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere">\n${toHtml(text ?? `# ${title}\n\n${description}`, path === "/" ? files : url)}</main></noscript>`);
    return html;
  };
  return {
    name: "found",
    apply: "build",
    enforce: "post",
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") return this.error("There is no index.html");
        const html = String(index.source);
        const get = (from: RegExp) => read(from.exec(html)?.[1] ?? "");
        index.source = page(html, { path: "/", title: get(/<title>([^<]*)/), description: get(/<meta name="description" content="([^"]*)"/), text });
        for (const p of pages) this.emitFile({ type: "asset", fileName: `${p.path.slice(1)}.html`, source: page(html, p) });
        this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n` });
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...pages.filter((p) => !p.same).map((p) => p.path)].map((path) => `  <url><loc>${site}${path}</loc></url>\n`).join("")}</urlset>\n` });
      },
    },
  };
}
