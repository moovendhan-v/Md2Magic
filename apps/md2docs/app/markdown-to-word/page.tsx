import type { Metadata } from "next";
import { WORD } from "../../src/components/front/needs";
import Home from "../home";

export const metadata: Metadata = {
  title: WORD.title,
  description: WORD.description,
  alternates: { canonical: WORD.path },
  openGraph: { title: WORD.title, description: WORD.description, url: WORD.path, siteName: "md2docs", type: "website", images: "/opengraph-image.png" },
};

export default function Page() {
  return <Home need={WORD} />;
}
