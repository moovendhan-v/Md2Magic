import { NextResponse } from "next/server";
import type { TemplateSource } from "@/engine/types";
import { serverTemplateStore } from "@/server/template-store";

export const runtime = "nodejs";

/** The built-in catalog, for reading only. GET ?source&category&q&page&per — paged search in the Wasm store; ?categories=<source> lists categories. */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const store = await serverTemplateStore();
  const cats = u.get("categories");
  if (cats) return NextResponse.json(store.categories(cats as TemplateSource));
  return NextResponse.json(
    store.query({
      source: (u.get("source") as TemplateSource) || "all",
      category: u.get("category") || undefined,
      q: u.get("q") || undefined,
      page: Number(u.get("page") || 0),
      per: Number(u.get("per") || 0),
    }),
  );
}
