import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, prismaErrorResponse, text, toNumber } from "@/lib/admin-server";

/** PUT /api/admin/presets/:id 更新预设 */
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const presetId = Number(id);
  if (!Number.isInteger(presetId)) return jsonError("无效的预设 id");

  const body = await req.json();
  const name = text(body.name);
  const baseImage = text(body.baseImage);
  if (!name || !baseImage) return jsonError("名称和底图必填");

  try {
    const preset = await prisma.simulatorPreset.update({
      where: { id: presetId },
      data: {
        name,
        baseImage,
        defaultAperture: toNumber(body.defaultAperture, 2.8),
        defaultShutter: toNumber(body.defaultShutter, 1 / 125),
        defaultIso: toNumber(body.defaultIso, 400),
        sortOrder: toNumber(body.sortOrder, 0),
        published: Boolean(body.published),
      },
    });
    return NextResponse.json({ data: preset });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}

/** DELETE /api/admin/presets/:id 删除预设 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const presetId = Number(id);
  if (!Number.isInteger(presetId)) return jsonError("无效的预设 id");

  try {
    await prisma.simulatorPreset.delete({ where: { id: presetId } });
    return NextResponse.json({ data: { ok: true } });
  } catch (error) {
    return prismaErrorResponse(error);
  }
}
