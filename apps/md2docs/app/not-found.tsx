import type { Metadata } from "next";

export const metadata: Metadata = { title: "This page is not here · md2docs", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="front-page grid min-h-dvh place-content-center gap-4 bg-zinc-950 p-6 text-zinc-50">
      <h1 className="display text-4xl sm:text-5xl">This page is not here</h1>
      <p className="text-lg text-zinc-400">The address may be wrong, or the page has moved.</p>
      <p className="mt-2 flex flex-wrap gap-3">
        <a href="/" className="flex h-11 items-center rounded-lg bg-zinc-50 px-5 font-medium text-zinc-950 hover:bg-zinc-200">Go to the front page</a>
        <a href="/app" className="flex h-11 items-center rounded-lg border border-zinc-800 px-5 font-medium hover:bg-zinc-900">Open the app</a>
      </p>
    </main>
  );
}
