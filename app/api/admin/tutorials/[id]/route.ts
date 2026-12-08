import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  optionalText,
  prismaErrorResponse,
  text,
  toNumber,
} from "@/lib/admin-server";
import { parseTutorialCategory } from "@/lib/tutorials";

/** PUT /api/admin/tutorials/:id 更新教程 */
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tutorialId = Number(id);
  if (!Number.isInteger(tutorialId)) return jsonError("无效的教程 id");

  const body = await req.json();
  const title = text(body.title);
  const slug = text(body.slug);
  if (!title || !slug) return jsonError("标题和 slug 必填");

  try {
    const tutorial = await prisma.tutorial.update({
      where: { id: tutorialId },
      data: {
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

/** DELETE /api/admin/tutorials/:id 删除教程 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tutorialId = Number(id);
  if (!Number.isInteger(tutorialId)) return jsonError("无效的教程 id");

  try {
    await prisma.tutorial.delete({ where: { id: tutorialId } });
    return NextResponse.json({ data: { ok: true } });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}
