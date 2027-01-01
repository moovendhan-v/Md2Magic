import type { Metadata } from "next";
import AboutPage from "./about-page";

const title = "About md2docs and who makes it: Moovendhan V";
const description = "md2docs is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about", siteName: "md2docs", type: "website", images: "/opengraph-image.png" },
};

export default function Page() {
  return <AboutPage />;
}
