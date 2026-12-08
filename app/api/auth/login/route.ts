import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, AUTH_MAX_AGE, signToken } from "@/lib/auth";

/** POST /api/auth/login 管理员登录，成功后写 httpOnly cookie */
export async function POST(req: Request) {
  const { username, password } = await req.json();

  const admin = username
    ? await prisma.admin.findUnique({ where: { username: String(username) } })
    : null;

  if (!admin || !password || !(await bcrypt.compare(String(password), admin.passwordHash))) {
    return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
  }

  const token = await signToken(admin.id);
  const res = NextResponse.json({ data: { ok: true } });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_MAX_AGE,
  });
  return res;
}
