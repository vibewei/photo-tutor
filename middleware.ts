import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";

/**
 * 只守两个地方：
 * - /admin/* 页面（登录页除外）→ 没登录就跳登录页
 * - /api/admin/* 写接口 → 没登录就 401
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin/login") return NextResponse.next();

  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const adminId = token ? await verifyToken(token) : null;
  if (adminId) return NextResponse.next();

  if (pathname.startsWith("/admin")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.json({ error: "未授权" }, { status: 401 });
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
