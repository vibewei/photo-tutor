import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  defaultCameraId,
  jsonError,
  optionalText,
  prismaErrorResponse,
  text,
  toNumber,
} from "@/lib/admin-server";
import { parseTutorialCategory } from "@/lib/tutorials";

/** POST /api/admin/tutorials 新建教程 */
export async function POST(req: Request) {
  const body = await req.json();
  const cameraId = await defaultCameraId();
  if (!cameraId) return jsonError("还没有机型数据，先跑一次 seed");

  const title = text(body.title);
  const slug = text(body.slug);
  if (!title || !slug) return jsonError("标题和 slug 必填");

  try {
    const tutorial = await prisma.tutorial.create({
      data: {
        cameraId,
        title,
        slug,
        excerpt: optionalText(body.excerpt),
        category: parseTutorialCategory(text(body.category)) ?? "shooting",
        content: text(body.content),
        sortOrder: toNumber(body.sortOrder, 0),
        published: Boolean(body.published),
      },
    });
    return NextResponse.json({ data: tutorial });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}
