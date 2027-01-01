import type { Metadata } from "next";
import { AboutPage } from "./about-page";

export const metadata: Metadata = {
  title: { absolute: "About md2slides and who makes it: Moovendhan V" },
  description: "md2slides is made by Moovendhan V, who writes the CyberTechMind blog about AWS, security and backend development.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <AboutPage />;
}
