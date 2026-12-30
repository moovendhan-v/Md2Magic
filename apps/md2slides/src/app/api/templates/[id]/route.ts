import { NextResponse } from "next/server";
import { serverTemplateStore } from "@/server/template-store";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const t = (await serverTemplateStore()).get((await params).id);
  return t ? NextResponse.json(t) : new NextResponse("Not found", { status: 404 });
}
