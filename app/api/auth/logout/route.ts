import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";

/** POST /api/auth/logout 清掉登录 cookie */
export async function POST() {
  const res = NextResponse.json({ data: { ok: true } });
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
