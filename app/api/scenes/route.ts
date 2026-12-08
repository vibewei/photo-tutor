import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSceneCategory } from "@/lib/scenes";

/** GET /api/scenes?category=portrait&cameraId=1 场景列表（只返回已发布） */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = parseSceneCategory(searchParams.get("category"));
  const cameraId = Number(searchParams.get("cameraId"));

  const scenes = await prisma.scene.findMany({
    where: {
      published: true,
      ...(category ? { category } : {}),
      ...(cameraId > 0 ? { cameraId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }],
  });

  return NextResponse.json({ data: scenes });
}
