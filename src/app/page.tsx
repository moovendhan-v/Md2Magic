import type { Metadata } from "next";
import { Front } from "@/features/front/front";

const title = "md2arch: architecture diagrams from text";
const description = "Say what talks to what, and get an architecture diagram. Drag it, play it step by step, and keep it in your GitHub repository. Free and open source.";

export const metadata: Metadata = {
  metadataBase: new URL("https://md2arch.cybertechmind.com"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "md2arch", type: "website" },
  twitter: { card: "summary" },
};

export default function Page() {
  return <Front />;
}
