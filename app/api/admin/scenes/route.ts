import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  defaultCameraId,
  jsonError,
  optionalText,
  prismaErrorResponse,
  text,
  toList,
  toNumber,
} from "@/lib/admin-server";

/** POST /api/admin/scenes 新建场景 */
export async function POST(req: Request) {
  const body = await req.json();
  const cameraId = await defaultCameraId();
  if (!cameraId) return jsonError("还没有机型数据，先跑一次 seed");

  const title = text(body.title);
  const slug = text(body.slug);
  if (!title || !slug) return jsonError("标题和 slug 必填");

  try {
    const scene = await prisma.scene.create({
      data: {
        cameraId,
        title,
        slug,
        category: text(body.category) || "other",
        summary: optionalText(body.summary),
        recAperture: optionalText(body.recAperture),
        recShutter: optionalText(body.recShutter),
        recIso: optionalText(body.recIso),
        steps: toList(body.steps),
        tips: toList(body.tips),
        sortOrder: toNumber(body.sortOrder, 0),
        published: Boolean(body.published),
      },
    });
    return NextResponse.json({ data: scene });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}
