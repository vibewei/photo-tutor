import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  optionalText,
  prismaErrorResponse,
  text,
  toList,
  toNumber,
} from "@/lib/admin-server";

/** PUT /api/admin/scenes/:id 更新场景 */
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sceneId = Number(id);
  if (!Number.isInteger(sceneId)) return jsonError("无效的场景 id");

  const body = await req.json();
  const title = text(body.title);
  const slug = text(body.slug);
  if (!title || !slug) return jsonError("标题和 slug 必填");

  try {
    const scene = await prisma.scene.update({
      where: { id: sceneId },
      data: {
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

/** DELETE /api/admin/scenes/:id 删除场景 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sceneId = Number(id);
  if (!Number.isInteger(sceneId)) return jsonError("无效的场景 id");

  try {
    await prisma.scene.delete({ where: { id: sceneId } });
    return NextResponse.json({ data: { ok: true } });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}
