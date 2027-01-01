import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** The pages for everyone, with the day each changed (next.config). The app and shared files are not for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  const dates: Record<string, string | undefined> = JSON.parse(process.env.PAGE_DATES!);
  return ["/", "/markdown-to-word", "/markdown-to-pdf", "/about"].map((path) => ({ url: `https://md2docs.cybertechmind.com${path}`, lastModified: dates[path] }));
}
