import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseTutorialCategory } from "@/lib/tutorials";

/** GET /api/tutorials?category=device&cameraId=1 教程列表（只返回已发布） */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = parseTutorialCategory(searchParams.get("category"));
  const cameraId = Number(searchParams.get("cameraId"));

  const tutorials = await prisma.tutorial.findMany({
    where: {
      published: true,
      ...(category ? { category } : {}),
      ...(cameraId > 0 ? { cameraId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      category: true,
      coverImage: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ data: tutorials });
}
