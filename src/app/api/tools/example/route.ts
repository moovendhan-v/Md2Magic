import { NextResponse } from "next/server";
import { example } from "@/domain/search/library";
import { serverLibrary } from "@/server/library";

export const runtime = "nodejs";

/** GET ?id&slide → one deck, layout or block with its Markdown (UTCP `get_example`). */
export async function GET(req: Request) {
  const asked = new URL(req.url).searchParams;
  const found = example(await serverLibrary(), asked.get("id") ?? "", Number(asked.get("slide")) || undefined);
  return found ? NextResponse.json(found, { headers: { "cache-control": "public, max-age=300" } }) : NextResponse.json({ error: "There is no example with this id. Use search_library to find one." }, { status: 404 });
}
