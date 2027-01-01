import type { Metadata } from "next";
import { NeedPage } from "@/features/landing/need-page";

export const metadata: Metadata = {
  title: { absolute: "Markdown to slides, PDF and PowerPoint, free · md2slides" },
  description: "Turn Markdown into slides you can present, share as a link, or save as PDF, PowerPoint or HTML. Free and open source, with templates for developers.",
  alternates: { canonical: "/markdown-to-slides" },
};

export default function Page() {
  return <NeedPage />;
}
