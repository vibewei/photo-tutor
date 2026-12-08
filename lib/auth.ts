import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "dev-secret-change-me"
);

export const AUTH_COOKIE = "admin_token";
/** Cookie 与 JWT 的有效期：24 小时 */
export const AUTH_MAX_AGE = 60 * 60 * 24;

/** 签发管理员令牌 */
export async function signToken(adminId: number) {
  return new SignJWT({ adminId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(SECRET);
}

/** 校验令牌，通过返回管理员 id，否则 null */
export async function verifyToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return typeof payload.adminId === "number" ? payload.adminId : null;
  } catch {
    return null;
  }
}
