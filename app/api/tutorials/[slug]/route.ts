import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/tutorials/:slug 教程详情（含 Markdown 正文） */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const tutorial = await prisma.tutorial.findFirst({
    where: { slug, published: true },
  });

  if (!tutorial) {
    return NextResponse.json({ error: "教程不存在" }, { status: 404 });
  }

  return NextResponse.json({ data: tutorial });
}
