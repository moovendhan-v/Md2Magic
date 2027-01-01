import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name}: Markdown to slides, PDF and PowerPoint` },
  description: "Write slides in Markdown, present them, and save them as PDF, PowerPoint or HTML. Free, open source, and every version stays in your GitHub.",
  alternates: { canonical: "/" },
};

const about = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "md2slides",
  url: "https://md2slides.cybertechmind.com/",
  description: metadata.description,
  image: "https://md2slides.cybertechmind.com/opengraph-image.png",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  license: "https://opensource.org/license/mit",
  author: { "@type": "Person", "@id": "https://profile.cybertechmind.com/#person", name: "Moovendhan V", url: "https://profile.cybertechmind.com" },
};

export default function Home() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} /><LandingPage /></>;
}
