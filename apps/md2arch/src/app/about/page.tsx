import type { Metadata } from "next";
import { About } from "@/features/front/about";
import { Frame } from "@/features/front/front";

export const metadata: Metadata = {
  title: "About md2arch and who makes it: Moovendhan V",
  description: "md2arch is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <Frame><About /></Frame>;
}
