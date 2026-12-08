import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/scenes/:slug 场景详情 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const scene = await prisma.scene.findFirst({
    where: { slug, published: true },
  });

  if (!scene) {
    return NextResponse.json({ error: "场景不存在" }, { status: 404 });
  }

  return NextResponse.json({ data: scene });
}
