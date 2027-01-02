import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/app-shell/providers";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://md2arch.cybertechmind.com"),
  title: "md2arch",
  description: "Diagrams as code, generated from your repositories and synced to GitHub.",
  authors: [{ name: "Moovendhan V", url: "https://profile.cybertechmind.com/" }],
  openGraph: { title: "md2arch", description: "Diagrams as code, generated from your repositories and synced to GitHub.", siteName: "md2arch", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
