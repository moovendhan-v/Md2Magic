"use client";
import { useEffect } from "react";
import { About } from "../../src/components/front/about";
import { Frame } from "../../src/components/LandingPage";

export default function AboutPage() {
  useEffect(() => window.md2docsStarted?.(), []);
  return <Frame onStart={() => window.location.assign("/app")}><About /></Frame>;
}
