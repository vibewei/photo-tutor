import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/presets?cameraId=1 模拟器预设列表（只返回已发布） */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cameraId = Number(searchParams.get("cameraId"));

  const presets = await prisma.simulatorPreset.findMany({
    where: { published: true, ...(cameraId > 0 ? { cameraId } : {}) },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({ data: presets });
}
