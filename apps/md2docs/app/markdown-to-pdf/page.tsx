import type { Metadata } from "next";
import { PDF } from "../../src/components/front/needs";
import Home from "../home";

export const metadata: Metadata = {
  title: PDF.title,
  description: PDF.description,
  alternates: { canonical: PDF.path },
  openGraph: { title: PDF.title, description: PDF.description, url: PDF.path, siteName: "md2docs", type: "website", images: "/opengraph-image.png" },
};

export default function Page() {
  return <Home need={PDF} />;
}
