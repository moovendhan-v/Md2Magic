import type { Metadata } from "next";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "@fontsource-variable/archivo/wdth.css";
import "katex/dist/katex.min.css";
import "./globals.css";

const title = "md2docs: Markdown to Word and PDF converter";
const description = "Turn Markdown into styled Word (.docx) and PDF files in your browser or in VS Code, with templates, diagrams, math and GitHub sync.";

export const metadata: Metadata = {
  metadataBase: new URL("https://md2docs.cybertechmind.com"),
  title,
  description,
  authors: [{ name: "Moovendhan V", url: "https://profile.cybertechmind.com" }],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "md2docs", type: "website" },
  twitter: { card: "summary_large_image" },
};

/* Runs before anything is drawn. A share link opens the shared document, so the front page isn't flashed first;
   and the app begins in its own colours. */
const beforeDrawing = `(function(d,l){
if(/[#&?]share=/.test(l.hash))d.dataset.shared="";
if(/^\\/(app|dashboard)\\/?$/.test(l.pathname)){var t;try{t=localStorage.getItem("md2docs_theme")}catch(e){}
if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)d.classList.add("dark")}
})(document.documentElement,location)`;

/* For a moment after a release, a page can ask for a script that is not there yet (or not any more) and get
   HTML instead. The app then never starts, so the page is loaded again, a few times and later each time. */
const startAgain = `(function(d,K){var waiting,started;
window.md2docsStarted=function(){started=true;try{sessionStorage.removeItem(K)}catch(e){}};
addEventListener("error",function(e){var t=e.target,tag=t&&t.tagName==="SCRIPT";
if(started||waiting||!/\\/_next\\//.test(tag?t.src:e.filename||"")||!(tag||e.error instanceof SyntaxError))return;
waiting=true;var n=9;try{n=+sessionStorage.getItem(K)||0;sessionStorage.setItem(K,n+1)}catch(x){}
var wait=[500,2000,5000,10000,20000,30000][n];
if(!wait){try{sessionStorage.removeItem(K)}catch(x){}d.dataset.start="failed";return}
if(n)d.dataset.start="again";setTimeout(function(){location.reload()},wait)},true)
})(document.documentElement,"md2docs_start")`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: beforeDrawing + ";" + startAgain }} />
        {children}
      </body>
    </html>
  );
}
