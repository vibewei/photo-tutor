import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function optionalText(value: unknown): string | null {
  return text(value) || null;
}

/** 后台表单里的「一行一条」数组，过滤空行 */
export function toList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => text(item)).filter(Boolean) : [];
}

export function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** MVP 只有一台机型，后台统一挂到排在最前的那台上 */
export async function defaultCameraId(): Promise<number | null> {
  const camera = await prisma.camera.findFirst({ orderBy: { sortOrder: "asc" } });
  return camera?.id ?? null;
}

/** 把 Prisma 的常见错误翻成能看懂的话 */
export function prismaErrorResponse(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === "P2002") return jsonError("slug 已被占用，换一个再试");
  if (code === "P2025") return jsonError("记录不存在或已被删除", 404);
  console.error(error);
  return jsonError("保存失败，请稍后重试", 500);
}
