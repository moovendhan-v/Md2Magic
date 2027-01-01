import type { MetadataRoute } from "next";

/** The pages for everyone. The app and shared files are not for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/markdown-to-slides", "/playground", "/contributors", "/about"].map((path) => ({ url: `https://md2slides.cybertechmind.com${path}` }));
}
