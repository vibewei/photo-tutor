/**
 * 通过 Neon HTTP 接口推送教程与场景内容。
 *
 * 用途：某些网络环境下本地到数据库的 5432 长连接会被阻断，
 * `npm run db:seed` 连不上，此时用这个脚本走 HTTPS（443）发布内容。
 * 用 curl 发请求而不是 Node 的 fetch，因为该环境下 undici 会被重置。
 *
 * 用法：
 *   npm run content:push                      推送全部教程与场景
 *   npm run content:push -- z30-focus         只推指定 slug
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { tutorialSeeds } from "../prisma/content/tutorials";
import { sceneSeeds } from "../prisma/content/scenes";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("缺少环境变量 DATABASE_URL");
}

const host = new URL(connectionString.replace(/^postgresql:/, "https:")).host;
const endpoint = `https://${host}/sql`;
const curl = process.platform === "win32" ? "curl.exe" : "curl";

type SqlResult = { rows?: Record<string, unknown>[]; message?: string };

/** 执行一条参数化 SQL。该网络环境下 TLS 握手偶发失败，失败自动重试 */
function runSql(query: string, params: unknown[] = [], attempt = 1): SqlResult {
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
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 800);
    return runSql(query, params, attempt + 1);
  }
}

const TUTORIAL_SQL = `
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

const SCENE_SQL = `
  INSERT INTO "Scene"
    (slug, "cameraId", title, category, summary, "recAperture", "recShutter", "recIso",
     steps, tips, "sortOrder", published, "updatedAt")
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, true, now())
  ON CONFLICT (slug) DO UPDATE SET
    title         = EXCLUDED.title,
    category      = EXCLUDED.category,
    summary       = EXCLUDED.summary,
    "recAperture" = EXCLUDED."recAperture",
    "recShutter"  = EXCLUDED."recShutter",
    "recIso"      = EXCLUDED."recIso",
    steps         = EXCLUDED.steps,
    tips          = EXCLUDED.tips,
    "sortOrder"   = EXCLUDED."sortOrder",
    published     = true,
    "updatedAt"   = now()
`;

function main() {
  const cameraRows = runSql(`SELECT id FROM "Camera" WHERE slug = 'nikon-z30'`).rows;
  if (!cameraRows || cameraRows.length === 0) {
    throw new Error("数据库里没有 nikon-z30 机型，请先跑一次 seed");
  }
  const cameraId = cameraRows[0].id as number;

  const onlySlugs = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const pick = <T extends { slug: string }>(list: T[]) =>
    onlySlugs.length > 0 ? list.filter((item) => onlySlugs.includes(item.slug)) : list;

  const tutorials = pick(tutorialSeeds);
  const scenes = pick(sceneSeeds);

  if (tutorials.length === 0 && scenes.length === 0) {
    throw new Error(`没找到这些 slug：${onlySlugs.join(", ")}`);
  }

  for (const tutorial of tutorials) {
    const result = runSql(TUTORIAL_SQL, [
      tutorial.slug,
      cameraId,
      tutorial.title,
      tutorial.excerpt,
      tutorial.category,
      tutorial.content,
      tutorial.sortOrder,
    ]);
    if (result.message) {
      throw new Error(`推送教程 ${tutorial.slug} 失败: ${result.message}`);
    }
  }

  for (const scene of scenes) {
    const result = runSql(SCENE_SQL, [
      scene.slug,
      cameraId,
      scene.title,
      scene.category,
      scene.summary,
      scene.recAperture,
      scene.recShutter,
      scene.recIso,
      JSON.stringify(scene.steps),
      JSON.stringify(scene.tips),
      scene.sortOrder,
    ]);
    if (result.message) {
      throw new Error(`推送场景 ${scene.slug} 失败: ${result.message}`);
    }
  }

  console.log(`推送完成：教程 ${tutorials.length} 篇，场景 ${scenes.length} 个`);
}

main();
