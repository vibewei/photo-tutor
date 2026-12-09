/**
 * 通过 Neon HTTP 接口推送教程内容。
 *
 * 用途：某些网络环境下本地到数据库的 5432 长连接会被阻断，
 * `npm run db:seed` 连不上，此时用这个脚本走 HTTPS（443）发布内容。
 * 用 curl 发请求而不是 Node 的 fetch，因为该环境下 undici 会被重置。
 *
 * 用法：npm run content:push
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { tutorialSeeds } from "../prisma/content/tutorials";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("缺少环境变量 DATABASE_URL");
}

const host = new URL(connectionString.replace(/^postgresql:/, "https:")).host;
const endpoint = `https://${host}/sql`;
const curl = process.platform === "win32" ? "curl.exe" : "curl";

/** 执行一条参数化 SQL，返回 { rows }。该网络环境下 TLS 握手偶发失败，失败自动重试 */
function runSql(query: string, params: unknown[] = [], attempt = 1): { rows?: Record<string, unknown>[]; message?: string } {
  const body = JSON.stringify({ query, params });
  try {
    const output = execFileSync(
      curl,
      [
        "-sS",
        "--max-time",
        "25",
        "-X",
        "POST",
        endpoint,
        "-H",
        `Neon-Connection-String: ${connectionString}`,
        "-H",
        "Content-Type: application/json",
        "-d",
        body,
      ],
      { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
    );
    return JSON.parse(output);
  } catch (error) {
    if (attempt >= 4) throw error;
    // 等待 800ms 后重试
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 800);
    return runSql(query, params, attempt + 1);
  }
}

const UPSERT_SQL = `
  INSERT INTO "Tutorial"
    (slug, "cameraId", title, excerpt, category, content, "sortOrder", published, "updatedAt")
  VALUES ($1, $2, $3, $4, $5::"TutorialCategory", $6, $7, true, now())
  ON CONFLICT (slug) DO UPDATE SET
    title       = EXCLUDED.title,
    excerpt     = EXCLUDED.excerpt,
    category    = EXCLUDED.category,
    content     = EXCLUDED.content,
    "sortOrder" = EXCLUDED."sortOrder",
    published   = true,
    "updatedAt" = now()
`;

function main() {
  const cameraRows = runSql(`SELECT id FROM "Camera" WHERE slug = 'nikon-z30'`).rows;
  if (!cameraRows || cameraRows.length === 0) {
    throw new Error("数据库里没有 nikon-z30 机型，请先跑一次 seed");
  }
  const cameraId = cameraRows[0].id as number;

  // 可以只推指定 slug：npm run content:push -- z30-focus z30-color
  const onlySlugs = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const list =
    onlySlugs.length > 0
      ? tutorialSeeds.filter((tutorial) => onlySlugs.includes(tutorial.slug))
      : tutorialSeeds;

  if (list.length === 0) {
    throw new Error(`没找到这些 slug：${onlySlugs.join(", ")}`);
  }

  for (const tutorial of list) {
    const result = runSql(UPSERT_SQL, [
      tutorial.slug,
      cameraId,
      tutorial.title,
      tutorial.excerpt,
      tutorial.category,
      tutorial.content,
      tutorial.sortOrder,
    ]);
    if (result.message) {
      throw new Error(`推送 ${tutorial.slug} 失败: ${result.message}`);
    }
  }

  const stats = runSql(
    `SELECT category, count(*)::int AS n FROM "Tutorial"
     WHERE published = true GROUP BY category ORDER BY category`,
  ).rows;
  console.log("教程推送完成，共", list.length, "篇");
  console.log("库内统计:", JSON.stringify(stats));
}

main();
