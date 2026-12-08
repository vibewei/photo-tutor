import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  defaultCameraId,
  jsonError,
  prismaErrorResponse,
  text,
  toNumber,
} from "@/lib/admin-server";

/** POST /api/admin/presets 新建模拟器预设 */
export async function POST(req: Request) {
  const body = await req.json();
  const cameraId = await defaultCameraId();
  if (!cameraId) return jsonError("还没有机型数据，先跑一次 seed");

  const name = text(body.name);
  const baseImage = text(body.baseImage);
  if (!name || !baseImage) return jsonError("名称和底图必填");

  try {
    const preset = await prisma.simulatorPreset.create({
      data: {
        cameraId,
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
