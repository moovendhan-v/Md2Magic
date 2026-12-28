import type { Metadata } from "next";
import { AboutPage } from "./about-page";

export const metadata: Metadata = {
  title: "About",
  description: "md2slides is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <AboutPage />;
}
