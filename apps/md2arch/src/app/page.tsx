import type { Metadata } from "next";
import { Front } from "@/features/front/front";

const title = "md2arch: architecture diagrams from text";
const description = "Say what talks to what, and get an architecture diagram. Drag it, play it step by step, and keep it in your GitHub repository. Free and open source.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "md2arch", type: "website" },
  twitter: { card: "summary_large_image" },
};

const about = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "md2arch",
  url: "https://md2arch.cybertechmind.com/",
  description: metadata.description,
  image: "https://md2arch.cybertechmind.com/opengraph-image.png",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  license: "https://opensource.org/license/mit",
  author: { "@type": "Person", "@id": "https://profile.cybertechmind.com/#person", name: "Moovendhan V", url: "https://profile.cybertechmind.com" },
};

export default function Page() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} /><Front /></>;
}
