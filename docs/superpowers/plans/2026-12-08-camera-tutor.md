# 相机摄影教程工具 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从零搭建一个面向新手的尼康 Z30 摄影教程工具，含拍照指南、参数模拟器、图文教程三个前台模块 + 一个内容管理后台，部署到 Vercel。

**Architecture:** Next.js 15 全栈（App Router）单项目，前台展示 + Route Handlers API + `/admin` 后台共用同一套 Prisma + PostgreSQL。三模块平级路由，内容全部落库，管理员登录后可 CRUD。模拟器纯前端计算曝光，画面用 CSS filter 实时变亮变暗。

**Tech Stack:** Next.js 15 · React 19 · TypeScript · TailwindCSS · shadcn/ui · Lucide · Prisma · PostgreSQL · jose (JWT) · bcryptjs · react-markdown · Vitest

**Spec:** `docs/superpowers/specs/2026-12-08-camera-tutor-design.md`

---

## 前置：数据库准备（执行 Task 0 前必须完成）

本地开发需要一个 PostgreSQL。推荐 **Neon 免费云**（https://neon.tech，无需本地安装）：
1. 注册 → 创建项目 → 拿到连接串。
2. Neon 提供两类连接串：**Pooled connection**（`DATABASE_URL`，带 `-pooler`）和 **Direct connection**（`DIRECT_URL`，不带 pooler）。
3. 记下来，阶段 0 写进 `.env`。

> 若本地已装 Postgres / Docker，也可用本地：`DATABASE_URL` 和 `DIRECT_URL` 填同一个本地连接串即可。

---

## 文件结构映射（阶段 0 结束时应存在）

```
photo-tutor/
├── app/
│   ├── layout.tsx                 根布局：顶部导航 + 容器
│   ├── page.tsx                   首页 → redirect /guide
│   ├── globals.css                Tailwind + shadcn 基础样式
│   ├── guide/page.tsx             (阶段2) 场景列表
│   ├── guide/[slug]/page.tsx      (阶段2) 场景详情
│   ├── simulator/page.tsx         (阶段3) 模拟器
│   ├── tutorials/page.tsx         (阶段1) 教程目录
│   ├── tutorials/[slug]/page.tsx  (阶段1) 教程详情
│   ├── admin/                     (阶段4)
│   └── api/                       (各阶段)
├── components/
│   ├── layout/navbar.tsx          顶部导航
│   ├── ui/                        shadcn 生成的组件
│   ├── PageHeader.tsx             页面标题区（共享）
│   ├── State.tsx                  Loading/Empty/Error（共享）
│   └── ...
├── lib/
│   ├── prisma.ts                  Prisma 客户端单例
│   ├── auth.ts                    (阶段4) JWT 签/验
│   ├── exposure.ts                (阶段3) 曝光计算纯函数
│   └── utils.ts                   cn() 等工具
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                    Z30 + 管理员初始化
├── middleware.ts                  (阶段4) 路由守卫
├── .env / .env.example
└── vitest.config.ts               (阶段3)
```

---

## 阶段 0 · 项目初始化

### Task 0.1：创建 Next.js 项目

**Files:**
- Create: `d:\code\photo-tutor\`（整个项目）

- [ ] **Step 1：用 create-next-app 脚手架**

Run（在 `d:\code` 下执行）：
```bash
npx create-next-app@latest photo-tutor --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --use-npm
```
Expected: 生成项目，`cd photo-tutor && npm run dev` 能在 localhost:3000 打开默认页。

- [ ] **Step 2：安装依赖**
```bash
npm install @prisma/client react-markdown remark-gfm lucide-react jose bcryptjs
npm install -D prisma @types/bcryptjs vitest
```
Expected: 安装成功，无 peer dependency 报错。

- [ ] **Step 3：初始化 shadcn/ui**
```bash
npx shadcn@latest init
```
按提示选：Yes（force）→ 样式 default → 基础色 neutral → CSS 变量 Yes → 其它默认。
Expected: 生成 `components.json`、`app/globals.css` 更新、`lib/utils.ts` 含 `cn()`。

- [ ] **Step 4：添加会用到的 shadcn 组件**
```bash
npx shadcn@latest add button card input label textarea badge select separator skeleton tabs sonner
```
Expected: `components/ui/` 下生成对应组件。

---

### Task 0.2：配置 Prisma + 写 schema + 迁移 + seed

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `lib/prisma.ts`
- Create/Modify: `.env`, `.env.example`, `package.json`

- [ ] **Step 1：初始化 Prisma**
```bash
npx prisma init --datasource-provider postgresql
```
Expected: 生成 `prisma/schema.prisma` 和 `.env`。

- [ ] **Step 2：写 `.env`（用 Neon 的连接串）**
```env
DATABASE_URL="postgresql://user:pass@host-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:pass@host.region.aws.neon.tech/neondbdb?sslmode=require"
ADMIN_JWT_SECRET="dev-secret-change-me-in-prod-very-long-random-string"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123"
```
复制一份为 `.env.example`（去掉真实密码，保留占位）。

- [ ] **Step 3：写完整 `prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Camera {
  id            Int      @id @default(autoincrement())
  name          String
  slug          String   @unique
  brand         String
  description   String?
  coverImage    String?
  isoMin        Int      @default(100)
  isoMax        Int      @default(51200)
  apertureMin   Float    @default(1.2)
  apertureMax   Float    @default(22)
  shutterMin    Float    @default(0.00025) // 1/4000s
  shutterMax    Float    @default(30)      // 30s
  sortOrder     Int      @default(0)
  scenes        Scene[]
  tutorials     Tutorial[]
  presets       SimulatorPreset[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Scene {
  id           Int      @id @default(autoincrement())
  cameraId     Int
  camera       Camera   @relation(fields: [cameraId], references: [id], onDelete: Cascade)
  title        String
  slug         String   @unique
  category     String   @default("other") // portrait/landscape/night/food/street/other
  coverImage   String?
  summary      String?
  recAperture  String?
  recShutter   String?
  recIso       String?
  steps        Json     @default("[]")  // string[]
  tips         Json     @default("[]")  // string[]
  sortOrder    Int      @default(0)
  published    Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

enum TutorialCategory {
  device
  shooting
}

model Tutorial {
  id          Int              @id @default(autoincrement())
  cameraId    Int
  camera      Camera           @relation(fields: [cameraId], references: [id], onDelete: Cascade)
  title       String
  slug        String           @unique
  coverImage  String?
  excerpt     String?
  category    TutorialCategory @default(shooting)
  content     String           @default("") // Markdown
  sortOrder   Int              @default(0)
  published   Boolean          @default(false)
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
}

model SimulatorPreset {
  id               Int      @id @default(autoincrement())
  cameraId         Int
  camera           Camera   @relation(fields: [cameraId], references: [id], onDelete: Cascade)
  name             String
  baseImage        String
  defaultAperture  Float    @default(2.8)
  defaultShutter   Float    @default(0.008) // 1/125s, 单位秒
  defaultIso       Int      @default(400)
  sortOrder        Int      @default(0)
  published        Boolean  @default(false)
}

model Admin {
  id           Int      @id @default(autoincrement())
  username     String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}
```

- [ ] **Step 4：写 `lib/prisma.ts` 单例（避免热重载多实例）**

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- [ ] **Step 5：写 `prisma/seed.ts`（Z30 机型 + 管理员）**

```ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. 机型：尼康 Z30
  const camera = await prisma.camera.upsert({
    where: { slug: "nikon-z30" },
    update: {},
    create: {
      name: "尼康 Z30",
      slug: "nikon-z30",
      brand: "Nikon",
      description: "尼康 APS-C 画幅微单，面向视频与摄影入门用户。",
      isoMin: 100,
      isoMax: 51200,
      apertureMin: 1.2,
      apertureMax: 22,
      shutterMin: 0.00025,
      shutterMax: 30,
      sortOrder: 0,
    },
  });
  console.log("Camera:", camera.name);

  // 2. 管理员
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });
  console.log("Admin created:", username);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 6：在 `package.json` 加 seed 配置**

在 `package.json` 加：
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```
并安装 `tsx`：`npm install -D tsx`

- [ ] **Step 7：生成迁移并执行**
```bash
npx prisma migrate dev --name init
```
Expected: 生成 `prisma/migrations/` 并应用到数据库，无报错。
> 若 Windows 报 `EPERM`（引擎文件被占用）：先停掉正在运行的 `npm run dev` 等 node 进程，再重试。

- [ ] **Step 8：生成 Prisma Client + 跑 seed**
```bash
npx prisma generate
npx prisma db seed
```
Expected: 控制台打印 `Camera: 尼康 Z30` 和 `Admin created: admin`。

- [ ] **Step 9：验证数据库连接**
```bash
npx prisma studio
```
Expected: 打开 Prisma Studio，能看到 Camera 表有 1 条 Z30 记录、Admin 表有 1 条。

- [ ] **Step 10：Commit**
```bash
git add -A && git commit -m "chore: init next.js project + prisma schema + seed z30"
```

---

### Task 0.3：搭全局布局基线（导航 + 共享组件）

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Create: `components/layout/navbar.tsx`
- Create: `components/PageHeader.tsx`
- Create: `components/State.tsx`
- Create: `app/guide/page.tsx`, `app/simulator/page.tsx`, `app/tutorials/page.tsx`（占位）

- [ ] **Step 1：写 `components/layout/navbar.tsx`（顶部导航，含机型选择器）**

```tsx
import Link from "next/link";
import { Camera as CameraIcon } from "lucide-react";

const NAV = [
  { href: "/guide", label: "拍照指南" },
  { href: "/simulator", label: "参数模拟器" },
  { href: "/tutorials", label: "摄影教程" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <CameraIcon className="h-5 w-5" />
          <span>相机教程</span>
        </Link>
        <nav className="flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">尼康 Z30</span>
          <Link
            href="/admin"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            管理
          </Link>
        </div>
      </div>
    </header>
  );
}
```
> 机型选择器 MVP 先显示固定文本「尼康 Z30」，多机型时再改下拉（数据已预留 Camera 表）。

- [ ] **Step 2：改 `app/layout.tsx` 引入导航**

把默认 layout 的 `<body>` 内改成：
```tsx
<body className={`${geistSans.variable} font-sans antialiased`}>
  <Navbar />
  <main className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-6xl px-4 py-8">
    {children}
  </main>
</body>
```
顶部 import：`import { Navbar } from "@/components/layout/navbar";`

- [ ] **Step 3：写共享组件 `components/PageHeader.tsx`**

```tsx
import { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
```

- [ ] **Step 4：写共享状态组件 `components/State.tsx`（Loading/Empty/Error）**

```tsx
import { Loader2 } from "lucide-react";

export function Loading({ label = "加载中..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-12 text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Empty({ message = "暂无内容" }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function ErrorState({ message = "加载失败，请稍后重试" }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-destructive">
      {message}
    </div>
  );
}
```

- [ ] **Step 5：改 `app/page.tsx` 重定向到 /guide**

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/guide");
}
```

- [ ] **Step 6：创建三个占位页面，验证导航**

`app/guide/page.tsx`：
```tsx
import { PageHeader } from "@/components/PageHeader";
export default function GuidePage() {
  return <PageHeader title="拍照指南" description="选一个你想拍的场景" />;
}
```
`app/simulator/page.tsx` 和 `app/tutorials/page.tsx` 同理（标题分别为「参数模拟器」「摄影教程」）。

- [ ] **Step 7：启动验证**
```bash
npm run dev
```
Expected:
- 访问 `/` → 跳转到 `/guide`，看到标题「拍照指南」。
- 顶部 3 个 tab 可切换，每个页面显示对应标题。
- 顶部右侧显示「尼康 Z30」+「管理」。

- [ ] **Step 8：Commit**
```bash
git add -A && git commit -m "feat: global layout baseline (navbar, pageheader, states)"
```

---

## 阶段 1 · 模块 C 摄影教程（先打通前台→API→DB 链路）

### Task 1.1：教程公开 API

**Files:**
- Create: `app/api/tutorials/route.ts`
- Create: `app/api/tutorials/[slug]/route.ts`

- [ ] **Step 1：写列表接口 `app/api/tutorials/route.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cameraId = searchParams.get("cameraId");
  const category = searchParams.get("category");

  const where = {
    published: true,
    ...(cameraId ? { cameraId: Number(cameraId) } : {}),
    ...(category ? { category } : {}),
  };

  const tutorials = await prisma.tutorial.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true, title: true, slug: true, excerpt: true,
      category: true, coverImage: true, createdAt: true,
    },
  });
  return NextResponse.json({ data: tutorials });
}
```

- [ ] **Step 2：写详情接口 `app/api/tutorials/[slug]/route.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  const tutorial = await prisma.tutorial.findFirst({
    where: { slug: params.slug, published: true },
  });
  if (!tutorial) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ data: tutorial });
}
```

- [ ] **Step 3：插一条测试教程，验证 API**

用 Prisma Studio 或写个临时脚本插一条 `published: true` 的教程（slug 如 `z30-buttons`）。然后：
```bash
curl http://localhost:3000/api/tutorials | python -m json.tool
```
Expected: 返回 `{ "data": [ ... ] }`，包含刚插的教程。

---

### Task 1.2：教程目录页 `/tutorials`

**Files:**
- Modify: `app/tutorials/page.tsx`
- Create: `components/tutorial/TutorialCard.tsx`

- [ ] **Step 1：写 `TutorialCard.tsx`**

```tsx
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORY_LABEL: Record<string, string> = {
  device: "相机操作",
  shooting: "拍摄技巧",
};

export function TutorialCard({ tutorial }: {
  tutorial: { id: number; title: string; slug: string; excerpt: string | null; category: string; coverImage: string | null };
}) {
  return (
    <Link href={`/tutorials/${tutorial.slug}`}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="p-5">
          <div className="mb-2">
            <Badge variant="secondary">{CATEGORY_LABEL[tutorial.category] ?? tutorial.category}</Badge>
          </div>
          <h3 className="font-semibold">{tutorial.title}</h3>
          {tutorial.excerpt && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tutorial.excerpt}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
```

- [ ] **Step 2：写目录页 `app/tutorials/page.tsx`（含分类切换）**

```tsx
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/PageHeader";
import { TutorialCard } from "@/components/tutorial/TutorialCard";
import { Empty } from "@/components/State";
import Link from "next/link";

const CATEGORIES = [
  { value: "", label: "全部" },
  { value: "device", label: "相机操作" },
  { value: "shooting", label: "拍摄技巧" },
];

export default async function TutorialsPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const category = searchParams.category;
  const tutorials = await prisma.tutorial.findMany({
    where: { published: true, ...(category ? { category } : {}) },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <PageHeader title="摄影教程" description="从认识相机到拍出好照片" />
      <div className="mb-6 flex gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={`/tutorials${c.value ? `?category=${c.value}` : ""}`}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              (category ?? "") === c.value
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-accent"
            }`}
          >
            {c.label}
          </Link>
        ))}
      </div>
      {tutorials.length === 0 ? (
        <Empty message="还没有教程" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tutorials.map((t) => (
            <TutorialCard key={t.id} tutorial={t} />
          ))}
        </div>
      )}
    </div>
  );
}
```
> 说明：列表页直接用 Server Component 查库（更简单、利于 SEO），API 路由主要供后台/未来扩展用。两条路径都验证通过。

- [ ] **Step 3：浏览器验证**

访问 `/tutorials`，Expected: 看到测试教程卡片；点「相机操作」筛选只显示该类。

---

### Task 1.3：教程详情页 `/tutorials/[slug]`

**Files:**
- Create: `app/tutorials/[slug]/page.tsx`

- [ ] **Step 1：安装 remark-gfm（支持表格/删除线）**
```bash
npm install remark-gfm
```
（Task 0.1 已装 react-markdown，这里补 remark-gfm）

- [ ] **Step 2：写详情页**

```tsx
import { prisma } from "@/lib/prisma";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const CATEGORY_LABEL: Record<string, string> = {
  device: "相机操作",
  shooting: "拍摄技巧",
};

export default async function TutorialDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const tutorial = await prisma.tutorial.findFirst({
    where: { slug: params.slug, published: true },
  });
  if (!tutorial) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link href="/tutorials"><ArrowLeft className="mr-1 h-4 w-4" />返回教程</Link>
      </Button>
      <div className="mb-6">
        <Badge variant="secondary" className="mb-3">
          {CATEGORY_LABEL[tutorial.category] ?? tutorial.category}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">{tutorial.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {new Date(tutorial.createdAt).toLocaleDateString("zh-CN")}
        </p>
      </div>
      <div className="prose prose-neutral max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{tutorial.content}</ReactMarkdown>
      </div>
    </article>
  );
}
```
> `prose` 样式需安装 `@tailwindcss/typography`：`npm install -D @tailwindcss/typography`，并在 `tailwind.config.ts` 的 plugins 加 `require("@tailwindcss/typography")`。

- [ ] **Step 3：浏览器验证**

点进教程，Expected: Markdown 标题、列表、代码块渲染正常。

- [ ] **Step 4：Commit**
```bash
git add -A && git commit -m "feat: module C tutorials (api + list + detail with markdown)"
```

---

## 阶段 2 · 模块 A 拍照指南

### Task 2.1：场景 API + 列表页

**Files:**
- Create: `app/api/scenes/route.ts`, `app/api/scenes/[slug]/route.ts`
- Modify: `app/guide/page.tsx`
- Create: `components/scene/SceneCard.tsx`

- [ ] **Step 1：写 `app/api/scenes/route.ts`（公开列表，支持 cameraId/category）**

```ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cameraId = searchParams.get("cameraId");
  const category = searchParams.get("category");
  const scenes = await prisma.scene.findMany({
    where: { published: true, ...(cameraId ? { cameraId: Number(cameraId) } : {}), ...(category ? { category } : {}) },
    orderBy: [{ sortOrder: "asc" }],
  });
  return NextResponse.json({ data: scenes });
}
```

- [ ] **Step 2：写 `app/api/scenes/[slug]/route.ts`（公开详情）**

```ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const scene = await prisma.scene.findFirst({ where: { slug: params.slug, published: true } });
  if (!scene) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: scene });
}
```

- [ ] **Step 3：写 `SceneCard.tsx` + 改 `app/guide/page.tsx`（结构同 Task 1.2，数据换成 scene，分类标签换成场景分类）**

场景分类标签：`[{value:"",label:"全部"},{value:"portrait",label:"人像"},{value:"landscape",label:"风光"},{value:"night",label:"夜景"},{value:"food",label:"美食"},{value:"street",label:"街拍"}]`

卡片显示：标题 + summary + 推荐参数小标签（recAperture/recShutter/recIso）。

- [ ] **Step 4：插一条测试场景（published:true）后浏览器验证 `/guide`**

---

### Task 2.2：场景详情页 `/guide/[slug]` + 跳模拟器

**Files:**
- Create: `app/guide/[slug]/page.tsx`

- [ ] **Step 1：写详情页（参数卡 + 步骤 + 注意事项 + 跳模拟器按钮）**

```tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowLeft, Play } from "lucide-react";

export default async function SceneDetailPage({ params }: { params: { slug: string } }) {
  const scene = await prisma.scene.findFirst({ where: { slug: params.slug, published: true } });
  if (!scene) notFound();

  const steps = (scene.steps as string[]) ?? [];
  const tips = (scene.tips as string[]) ?? [];

  // 解析推荐参数，用于带参跳模拟器（取范围第一个值）
  const firstNum = (s?: string) => {
    if (!s) return undefined;
    const m = s.match(/[\d.]+/);
    return m ? parseFloat(m[0]) : undefined;
  };
  const simParams = new URLSearchParams();
  const a = firstNum(scene.recAperture); if (a) simParams.set("aperture", String(a));
  const s = firstNum(scene.recShutter); if (s) simParams.set("shutter", String(1 / s)); // 1/xx -> 秒
  const i = firstNum(scene.recIso); if (i) simParams.set("iso", String(i));
  const simHref = `/simulator?${simParams.toString()}`;

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link href="/guide"><ArrowLeft className="mr-1 h-4 w-4" />返回场景</Link>
      </Button>
      <PageHeader title={scene.title} description={scene.summary ?? ""} />

      {(scene.recAperture || scene.recShutter || scene.recIso) && (
        <div className="mb-8 grid grid-cols-3 gap-3">
          {[
            { label: "推荐光圈", v: scene.recAperture },
            { label: "推荐快门", v: scene.recShutter },
            { label: "推荐 ISO", v: scene.recIso },
          ].map((x) => x.v && (
            <Card key={x.label}><CardContent className="p-4 text-center">
              <div className="text-xs text-muted-foreground">{x.label}</div>
              <div className="mt-1 text-lg font-semibold">{x.v}</div>
            </CardContent></Card>
          ))}
        </div>
      )}

      {steps.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">拍摄步骤</h2>
          <ol className="space-y-2">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {tips.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <AlertTriangle className="h-5 w-5 text-amber-500" />注意事项
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {tips.map((tip, i) => <li key={i}>• {tip}</li>)}
          </ul>
        </section>
      )}

      <Button asChild>
        <Link href={simHref}><Play className="mr-2 h-4 w-4" />去模拟器试试这些参数</Link>
      </Button>
    </div>
  );
}
```

- [ ] **Step 2：验证**：点进场景 → 看到参数卡/步骤/注意事项 → 点按钮跳到 `/simulator?aperture=...`。

- [ ] **Step 3：Commit**
```bash
git add -A && git commit -m "feat: module A guide (api + scene list + detail + simulator link)"
```

---

## 阶段 3 · 模块 B 参数模拟器

### Task 3.1：曝光计算纯函数（TDD）

**Files:**
- Create: `vitest.config.ts`
- Create: `lib/exposure.ts`
- Create: `lib/exposure.test.ts`

- [ ] **Step 1：配 vitest**
`vitest.config.ts`：
```ts
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { environment: "node" } });
```
`package.json` scripts 加 `"test": "vitest run"`。

- [ ] **Step 2：先写失败测试 `lib/exposure.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { calcExposure } from "./exposure";

describe("calcExposure", () => {
  const REF = { aperture: 2.8, shutter: 0.008, iso: 400 }; // 基准 = 正常

  it("基准参数 ratio=1, brightness=1, 状态 normal", () => {
    const r = calcExposure(REF, REF);
    expect(r.ratio).toBeCloseTo(1, 5);
    expect(r.brightness).toBeCloseTo(1, 5);
    expect(r.status).toBe("normal");
  });

  it("光圈收小到 f/16 → 变暗 → underexposed", () => {
    const r = calcExposure({ aperture: 16, shutter: 0.008, iso: 400 }, REF);
    expect(r.ratio).toBeLessThan(0.5);
    expect(r.status).toBe("underexposed");
  });

  it("ISO 拉到 6400 → 变亮 → overexposed", () => {
    const r = calcExposure({ aperture: 2.8, shutter: 0.008, iso: 6400 }, REF);
    expect(r.ratio).toBeGreaterThan(2);
    expect(r.status).toBe("overexposed");
  });

  it("brightness 被夹取在 0~2", () => {
    const dark = calcExposure({ aperture: 22, shutter: 0.00025, iso: 100 }, REF);
    expect(dark.brightness).toBeGreaterThanOrEqual(0);
    const bright = calcExposure({ aperture: 1.2, shutter: 30, iso: 51200 }, REF);
    expect(bright.brightness).toBeLessThanOrEqual(2);
  });
});
```

- [ ] **Step 3：跑测试，确认失败**
```bash
npm test
```
Expected: FAIL（`calcExposure` 未定义）。

- [ ] **Step 4：写实现 `lib/exposure.ts`**

```ts
export interface ExposureParams {
  aperture: number; // f 值，如 2.8
  shutter: number;  // 秒，如 0.008 = 1/125s
  iso: number;      // 如 400
}

export type ExposureStatus = "underexposed" | "normal" | "overexposed";

export interface ExposureResult {
  ratio: number;       // 相对基准的进光倍率
  brightness: number;  // 映射到 0~2 的画面亮度
  ev: number;          // 曝光值（含 ISO 修正）
  status: ExposureStatus;
}

/** 进光量 ∝ (光圈² / 快门) × (ISO/100) */
function lightAmount(p: ExposureParams) {
  return (p.aperture ** 2 / p.shutter) * (p.iso / 100);
}

export function calcExposure(current: ExposureParams, ref: ExposureParams): ExposureResult {
  const ratio = lightAmount(current) / lightAmount(ref);
  const brightness = Math.max(0, Math.min(2, Math.sqrt(ratio))); // gamma 0.5 压缩
  const ev = Math.log2(current.aperture ** 2 / current.shutter) + Math.log2(current.iso / 100);
  let status: ExposureStatus = "normal";
  if (ratio > 2) status = "overexposed";
  else if (ratio < 0.5) status = "underexposed";
  return { ratio, brightness, ev, status };
}

- [ ] **Step 5：跑测试，确认通过**
```bash
npm test
```
Expected: 4 passed。

- [ ] **Step 6：Commit**
```bash
git add -A && git commit -m "test(exposure): add exposure calc with TDD"
```

---

### Task 3.2：预设 API + 模拟器页面

**Files:**
- Create: `app/api/presets/route.ts`
- Modify: `app/simulator/page.tsx`
- Create: `components/simulator/ExposureTriangle.tsx`

- [ ] **Step 1：写预设 API `app/api/presets/route.ts`**
```ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cameraId = searchParams.get("cameraId");
  const presets = await prisma.simulatorPreset.findMany({
    where: { published: true, ...(cameraId ? { cameraId: Number(cameraId) } : {}) },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ data: presets });
}
```

- [ ] **Step 2：在 seed 里加一条预设（baseImage 用占位图 URL，如 `https://picsum.photos/seed/z30/800/600`），重跑 seed，确认 `/api/presets` 返回数据。**

- [ ] **Step 3：写模拟器主页面 `app/simulator/page.tsx`（客户端组件，读取 URL query 预填）**

```tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { calcExposure, ExposureParams } from "@/lib/exposure";
import { ExposureTriangle } from "@/components/simulator/ExposureTriangle";

const REF: ExposureParams = { aperture: 2.8, shutter: 0.008, iso: 400 };
const CAMERA = { isoMin: 100, isoMax: 51200, apertureMin: 1.2, apertureMax: 22, shutterMin: 0.00025, shutterMax: 30 };

// 快门显示：秒 → "1/125" 或 "2s"
function fmtShutter(s: number) {
  if (s >= 1) return `${s}s`;
  return `1/${Math.round(1 / s)}`;
}

const STATUS_TEXT = { underexposed: "欠曝", normal: "正常", overexposed: "过曝" } as const;
const STATUS_COLOR = { underexposed: "bg-blue-500", normal: "bg-green-500", overexposed: "bg-red-500" } as const;

export default function SimulatorPage() {
  const sp = useSearchParams();
  const [params, setParams] = useState<ExposureParams>(() => ({
    aperture: Number(sp.get("aperture")) || REF.aperture,
    shutter: Number(sp.get("shutter")) || REF.shutter,
    iso: Number(sp.get("iso")) || REF.iso,
  }));

  const result = useMemo(() => calcExposure(params, REF), [params]);

  return (
    <div>
      <PageHeader title="参数模拟器" description="拖动滑块，看画面和曝光如何变化" />
      <div className="grid gap-6 lg:grid-cols-5">
        {/* 左：实时画面 */}
        <div className="lg:col-span-3">
          <div className="relative overflow-hidden rounded-lg border bg-black">
            <img
              src="https://picsum.photos/seed/z30/800/600"
              alt="预览"
              className="aspect-[4/3] w-full object-cover transition-[filter] duration-150"
              style={{ filter: `brightness(${result.brightness})` }}
            />
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
              <span className={`h-2 w-2 rounded-full ${STATUS_COLOR[result.status]}`} />
              {STATUS_TEXT[result.status]}
            </div>
            <div className="absolute bottom-3 left-3 rounded bg-black/60 px-3 py-1 font-mono text-xs text-white">
              f/{params.aperture} · {fmtShutter(params.shutter)} · ISO {params.iso}
            </div>
          </div>
        </div>

        {/* 右：控制面板 */}
        <div className="space-y-6 lg:col-span-2">
          <Slider label="光圈" value={params.aperture} min={CAMERA.apertureMin} max={CAMERA.apertureMax} step={0.1} display={`f/${params.aperture}`} onChange={(v) => setParams({ ...params, aperture: v })} />
          <Slider label="快门" value={params.shutter} min={CAMERA.shutterMin} max={CAMERA.shutterMax} step={0.0001} display={fmtShutter(params.shutter)} onChange={(v) => setParams({ ...params, shutter: v })} />
          <Slider label="ISO" value={params.iso} min={CAMERA.isoMin} max={CAMERA.isoMax} step={100} display={`ISO ${params.iso}`} onChange={(v) => setParams({ ...params, iso: v })} />
          <div className="rounded-lg border p-4 text-center">
            <div className="text-xs text-muted-foreground">EV 曝光值</div>
            <div className="mt-1 text-2xl font-bold">{result.ev.toFixed(1)}</div>
          </div>
        </div>
      </div>

      {/* 下：原理图 + 讲解 */}
      <div className="mt-8">
        <ExposureTriangle current={params} />
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, display, onChange }: {
  label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span><span className="font-mono">{display}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-primary" />
    </div>
  );
}
```
> 注意：`useSearchParams` 在 Next.js 15 需要页面被 Suspense 包裹。在 `app/simulator/page.tsx` 外层包一层：把上面组件设为 `SimulatorClient`，再默认导出一个 `<Suspense fallback={...}><SimulatorClient/></Suspense>`。

- [ ] **Step 4：写 `ExposureTriangle.tsx`（SVG 三角原理图，三顶点标当前值）**

```tsx
import { ExposureParams } from "@/lib/exposure";

export function ExposureTriangle({ current }: { current: ExposureParams }) {
  const fmt = (s: number) => (s >= 1 ? `${s}s` : `1/${Math.round(1 / s)}`);
  const verts = [
    { x: 150, y: 20, label: "光圈", value: `f/${current.aperture}` },
    { x: 20, y: 260, label: "快门", value: fmt(current.shutter) },
    { x: 280, y: 260, label: "ISO", value: `${current.iso}` },
  ];
  return (
    <div className="rounded-lg border p-6">
      <h3 className="mb-2 text-lg font-semibold">曝光三角</h3>
      <p className="mb-4 text-sm text-muted-foreground">三者共同决定进光量：任一个调大都会让画面变亮。</p>
      <svg viewBox="0 0 300 280" className="mx-auto h-64 w-full max-w-md">
        <polygon points="150,30 30,250 270,250" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted-foreground" />
        <text x="150" y="150" textAnchor="middle" className="fill-muted-foreground text-xs">曝光</text>
        {verts.map((v) => (
          <g key={v.label}>
            <circle cx={v.x} cy={v.y} r="5" className="fill-primary" />
            <text x={v.x} y={v.y - 12} textAnchor="middle" className="fill-foreground text-xs font-semibold">{v.label}</text>
            <text x={v.x} y={v.y + 20} textAnchor="middle" className="fill-foreground font-mono text-sm">{v.value}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
```

- [ ] **Step 5：浏览器验证**
  - 访问 `/simulator`，画面正常显示。
  - 拖光圈从 2.8→16：画面变暗，状态灯变蓝「欠曝」。
  - 拖 ISO 到 6400：画面变亮，状态灯变红「过曝」。
  - 从场景详情点「去模拟器」：参数已预填。

- [ ] **Step 6：Commit**
```bash
git add -A && git commit -m "feat: module B simulator (exposure calc + live preview + triangle)"
```

---

## 阶段 4 · 管理后台

### Task 4.1：鉴权 lib + 登录 API + middleware

**Files:**
- Create: `lib/auth.ts`
- Create: `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`
- Create/Modify: `middleware.ts`

- [ ] **Step 1：写 `lib/auth.ts`（jose 签/验 JWT）**

```ts
import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET || "dev-secret");
const COOKIE = "admin_token";

export async function signToken(adminId: number) {
  return new SignJWT({ adminId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.adminId as number;
  } catch {
    return null;
  }
}

export const AUTH_COOKIE = COOKIE;
```

- [ ] **Step 2：写登录接口 `app/api/auth/login/route.ts`**

```ts
import { prisma } from "@/lib/prisma";
import { signToken, AUTH_COOKIE } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { username, password } = await req.json();
  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
  }
  const token = await signToken(admin.id);
  const res = NextResponse.json({ data: { ok: true } });
  res.cookies.set(AUTH_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  return res;
}
```

- [ ] **Step 3：写登出接口 `app/api/auth/logout/route.ts`**
```ts
import { AUTH_COOKIE } from "@/lib/auth";
import { NextResponse } from "next/server";
export async function POST() {
  const res = NextResponse.json({ data: { ok: true } });
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
```

- [ ] **Step 4：写 `middleware.ts`（集中拦截 /admin 和管理 API）**

```ts
import { NextResponse, NextRequest } from "next/server";
import { verifyToken, AUTH_COOKIE } from "@/lib/auth";

const PROTECTED = ["/admin"]; // /admin/* 和 /api 的写操作需登录

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isWriteApi = pathname.startsWith("/api/") && req.method !== "GET" && !pathname.startsWith("/api/auth/login");

  if (isAdminPage || isWriteApi) {
    const token = req.cookies.get(AUTH_COOKIE)?.value;
    const adminId = token ? await verifyToken(token) : null;
    if (!adminId) {
      if (isAdminPage) {
        const url = req.nextUrl.clone();
        url.pathname = "/admin/login";
        return NextResponse.redirect(url);
      }
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
```

- [ ] **Step 5：验证**
  - 未登录访问 `/admin` → 跳 `/admin/login`。
  - 调 `POST /api/scenes`（无 cookie）→ 401。

---

### Task 4.2：后台登录页 + 布局 + 概览

**Files:**
- Create: `app/admin/login/page.tsx`
- Create: `app/admin/layout.tsx`
- Create: `app/admin/page.tsx`
- Create: `components/admin/AdminSidebar.tsx`

- [ ] **Step 1：写登录页（客户端组件，调 /api/auth/login，成功跳 /admin）**

核心逻辑：表单提交 → fetch POST → 成功则 `router.push("/admin")`，失败显示错误。用 shadcn Input/Button。

- [ ] **Step 2：写后台布局 `app/admin/layout.tsx`（左侧边栏 + 右侧内容）**
边栏链接：概览 `/admin`、场景 `/admin/scenes`、教程 `/admin/tutorials`、预设 `/admin/presets`，底部「退出登录」（调 /api/auth/logout）。

- [ ] **Step 3：写概览页 `/admin`：统计卡片（场景数/教程数/预设数，查库 count）**

- [ ] **Step 4：验证**：用 admin/admin123 登录 → 进概览，看到统计数；退出 → 回登录页。

---

### Task 4.3：场景 CRUD（API + 页面）

**Files:**
- Modify: `app/api/scenes/route.ts`（加 POST）
- Create: `app/api/scenes/[id]/route.ts`（PUT/DELETE）
- Create: `app/admin/scenes/page.tsx`（列表 + 新增入口）
- Create: `app/admin/scenes/new/page.tsx`、`app/admin/scenes/[id]/page.tsx`（编辑表单）

- [ ] **Step 1：在 `app/api/scenes/route.ts` 加 POST（需登录，由 middleware 拦截）**
```ts
export async function POST(req: Request) {
  const body = await req.json();
  const scene = await prisma.scene.create({ data: { ...body, steps: body.steps ?? [], tips: body.tips ?? [] } });
  return NextResponse.json({ data: scene });
}
```
- [ ] **Step 2：写 `app/api/scenes/[id]/route.ts` 的 PUT / DELETE**
- [ ] **Step 3：写后台场景列表页（表格：标题/分类/发布状态/操作）+ 编辑表单（标题/slug/category/推荐参数/动态步骤/动态注意事项/published 开关）**
  - 动态步骤/注意事项：一个数组状态，「+ 添加」按钮追加一行输入框，保存时收集为 string[]。
- [ ] **Step 4：验证**：后台新增场景并发布 → 前台 `/guide` 出现；改回草稿 → 前台消失。

---

### Task 4.4：教程 CRUD + 预设 CRUD

**同构于 Task 4.3**，分别针对 Tutorial（含 Markdown textarea + 实时预览）和 SimulatorPreset（示例图 URL + 默认参数）。

- [ ] 教程编辑页：左侧 textarea 写 Markdown，右侧用 react-markdown 实时预览。
- [ ] 验证：后台编辑教程 → 前台详情更新；编辑预设 → 模拟器可用。

- [ ] **Step：Commit**
```bash
git add -A && git commit -m "feat: admin backend (auth + crud for scenes/tutorials/presets)"
```

---

## 阶段 5 · 打磨 + 部署

### Task 5.1：补齐状态 + 响应式

- [ ] 检查所有列表页：有 Loading（Skeleton）/ Empty / Error 三态（前台 Server Component 加载快，主要补 Empty；后台表格补 Skeleton）。
- [ ] 移动端（375px）检查：导航不挤、卡片单列、模拟器上下堆叠、后台边栏可折叠（MVP 可不折叠，保证不溢出）。
- [ ] `npm run build` 通过，无 TS / ESLint 错误。

### Task 5.2：填充 Z30 示例内容

扩展 `prisma/seed.ts`，插入：
- 3~5 个场景（人像/风光/夜景/美食，published），含 steps/tips。
- 3~5 篇教程（device 类：认识按键/菜单设置；shooting 类：曝光三角/构图），published，含 Markdown 正文。
- 1~2 个模拟器预设（published）。
重跑 `npx prisma db seed`，前台浏览一遍确认内容齐全。

### Task 5.3：部署 Vercel

- [ ] 推到 GitHub 仓库。
- [ ] Vercel 导入项目，环境变量填：`DATABASE_URL`、`DIRECT_URL`（用 Neon/Vercel Postgres）、`ADMIN_JWT_SECRET`（强随机）、`ADMIN_USERNAME`、`ADMIN_PASSWORD`（上线前改强密码）。
- [ ] 部署成功后，在 Vercel 上跑一次 `prisma migrate deploy` + `prisma db seed`（或在本地连接生产库跑）。
- [ ] 线上验收：跑一遍第 10 节 10 条 case，全通过。

### Task 5.4：Commit & 上线
```bash
git add -A && git commit -m "chore: polish + seed z30 content + deploy ready"
```

---

## 计划自审记录

1. **Spec 覆盖**：5 个模型 ✓、三模块前台 ✓、模拟器曝光计算 ✓、后台 CRUD + JWT ✓、多机型预留 ✓、10 条验收 case 对应各阶段任务 ✓、上线检查清单见 Task 5 ✓。
2. **占位符扫描**：无 TBD/TODO；同构任务（4.4）明确说明复用 4.3 模式并给出差异点（Markdown 预览、预设字段），未留空。
3. **类型一致性**：`ExposureParams`/`ExposureResult` 在 exposure.ts 定义，模拟器页和 Triangle 组件引用一致；快门单位全文统一为「秒」；`steps`/`tips` 为 `Json` 存 string[]，读取时 `as string[]` 一致。
4. **一致性**：Task 3.1 的 `ev` 计算已修正为使用 `current`，全文代码自洽，无遗留占位。
