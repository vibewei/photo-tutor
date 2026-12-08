# 相机摄影教程工具 · 设计文档

- 日期：2026-12-08
- 状态：已确认，待实现
- 项目目录：`d:\code\photo-tutor`

## 1. 项目概述

### 1.1 目标
做一个**面向新手小白**的相机摄影教程在线工具，先针对**尼康 Z30** 机型，把「相机怎么用」和「用相机怎么拍」讲清楚，并通过一个交互式参数模拟器让小白动手理解曝光。

### 1.2 三大模块（平级导航）
| 模块 | 路由 | 做什么 |
|------|------|--------|
| A · 拍照指南 | `/guide` | 按场景（人像/风光/夜景/美食…）给推荐参数、拍摄步骤、注意事项 |
| B · 参数模拟器 | `/simulator` | 拖光圈/快门/ISO 滑块，画面实时变亮变暗，理解曝光三角 |
| C · 摄影教程 | `/tutorials` | 图文教程，分「相机操作(device)」和「拍摄技巧(shooting)」两类 |

外加一个管理后台 `/admin`（仅管理员登录），用于增删改内容。

### 1.3 非目标（第一阶段不做）
- 普通用户注册/登录/账号体系（仅管理员有登录）
- 支付、社区、商城、评论
- 拍照打卡/练习上传（模块 D，暂缓）
- 多机型内容（架构预留 `Camera` 表，但 MVP 只填充 Z30）
- 高 ISO 噪点模拟、慢门运动模糊等进阶画面效果（留作增强）

## 2. 技术栈 & 项目结构

### 2.1 技术选型
| 层 | 选型 | 说明 |
|----|------|------|
| 框架 | Next.js 15（App Router）+ React 19 + TypeScript | 全栈一体 |
| 样式 | TailwindCSS + shadcn/ui + Lucide 图标 | 组件现成 |
| 数据库 | PostgreSQL + Prisma ORM | 类型安全 |
| 部署 | Vercel + Vercel Postgres（或 Neon） | Serverless |
| 鉴权 | 单一管理员 + JWT（jose 签 token，存 httpOnly cookie）+ bcrypt 密码哈希 | 轻量，不引入 next-auth |
| 内容 | Markdown（react-markdown 渲染） | 后台好写、前台好排 |
| 状态 | React Hooks（页面内独立） | 三模块互不打通，无需全局状态库 |

### 2.2 Prisma datasource 配置（重要）
适配 Serverless + 托管 Postgres，`schema.prisma` 同时配置两个连接串：
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")   // 运行时，走连接池
  directUrl = env("DIRECT_URL")    // 迁移直连，不走 pgbouncer
}
```
部署时 Vercel 环境变量需同时提供 `DATABASE_URL` 和 `DIRECT_URL`。构建日志若出现 `PrismaClientInitializationError` 或 datasource 校验错误，**判定为阻塞上线**，必须先修复连接串。

### 2.3 环境变量（`.env.example`）
```
DATABASE_URL="postgresql://..."      // 运行时连接串（连接池）
DIRECT_URL="postgresql://..."        // 迁移直连串
ADMIN_JWT_SECRET="随机长字符串"       // JWT 签名密钥
ADMIN_USERNAME="admin"               // 管理员账号（seed 时用）
ADMIN_PASSWORD="admin123"            // 管理员初始密码（seed 时用，上线前改）
```

### 2.4 目录结构
```
photo-tutor/
├── app/
│   ├── layout.tsx              根布局：顶部导航栏
│   ├── page.tsx                首页 → 重定向 /guide
│   ├── guide/                  模块 A
│   │   ├── page.tsx                场景卡片网格
│   │   └── [slug]/page.tsx         场景详情
│   ├── simulator/              模块 B
│   │   └── page.tsx                单页沉浸式
│   ├── tutorials/              模块 C
│   │   ├── page.tsx                章节目录
│   │   └── [slug]/page.tsx         文章详情
│   ├── admin/                  模块 D（需登录）
│   │   ├── login/page.tsx          登录
│   │   ├── layout.tsx              后台布局 + 守卫
│   │   ├── page.tsx                概览
│   │   ├── scenes/                 场景 CRUD
│   │   ├── tutorials/              教程 CRUD
│   │   └── presets/                预设 CRUD
│   └── api/                    Route Handlers
├── components/                 共享 UI 组件
├── lib/                        prisma client、鉴权、工具函数
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                 初始化 Z30 机型 + 管理员
├── middleware.ts               路由守卫（/admin/* + 管理 API）
└── ...
```

## 3. 数据模型（Prisma）

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1e293b','primaryTextColor':'#e2e8f0','primaryBorderColor':'#38bdf8','lineColor':'#64748b','secondaryColor':'#334155','tertiaryColor':'#0f172a','fontSize':'13px'}}}%%
erDiagram
    CAMERA ||--o{ SCENE : "包含"
    CAMERA ||--o{ TUTORIAL : "包含"
    CAMERA ||--o{ SIMULATOR_PRESET : "包含"

    CAMERA {
        int id PK
        string name "尼康 Z30"
        string slug UK
        string brand "Nikon"
        string description
        string cover_image
        int iso_min "100"
        int iso_max "51200"
        float aperture_min "1.2"
        float aperture_max "22"
        float shutter_min "0.00025 (1/4000s)"
        float shutter_max "30 (秒)"
        int sort_order
        datetime created_at
        datetime updated_at
    }

    SCENE {
        int id PK
        int camera_id FK
        string title "夜景人像"
        string slug UK
        string category "portrait"
        string cover_image
        string summary
        string rec_aperture "f/1.8-f/4"
        string rec_shutter "1/60-1/200"
        string rec_iso "800-3200"
        json steps "拍摄步骤数组"
        json tips "注意事项数组"
        int sort_order
        boolean published
        datetime created_at
        datetime updated_at
    }

    TUTORIAL {
        int id PK
        int camera_id FK
        string title "认识 Z30 的按键"
        string slug UK
        string cover_image
        string excerpt
        TutorialCategory category "device / shooting"
        text content "Markdown 正文"
        int sort_order
        boolean published
        datetime created_at
        datetime updated_at
    }

    SIMULATOR_PRESET {
        int id PK
        int camera_id FK
        string name "室内示例"
        string base_image "示例图 URL"
        float default_aperture "2.8"
        float default_shutter "0.008 (1/125s)"
        int default_iso "400"
        int sort_order
        boolean published
    }

    ADMIN {
        int id PK
        string username UK
        string password_hash "bcrypt"
        datetime created_at
    }
```

### 3.1 关键字段说明
- `Scene.category`：场景分类（portrait/landscape/night/food/street…），用于指南页筛选标签。
- `Scene.steps` / `tips`：Prisma `Json` 类型存字符串数组，后台用动态表单编辑，不拆子表。
- `Tutorial.category`：枚举 `TutorialCategory`，`device`=相机怎么用、`shooting`=怎么拍。
- `Camera.iso_min/iso_max`、`aperture_min/max`、`shutter_*`：模拟器滑块边界从这里读，换机型自动适配。
- **快门单位约定（消除歧义）**：快门速度统一存为**秒的浮点数**（如 `0.008` 表示 1/125s，`2` 表示 2s）。计算曝光时 `t` 直接取该值；显示层把它格式化成 "1/125" 或 "2s"。`SimulatorPreset.default_shutter`、场景推荐参数、滑块值都遵循此约定。`Camera.shutter_min`/`shutter_max` 也存秒（Z30 约 0.00025s ~ 30s）。
- 所有内容表带 `published`，草稿前台不可见。

## 4. 全局 UI 基线（防止多页风格漂移）

先定一套全站共享的"唯一真源"，各页只在其上扩展：
- **顶部导航栏**：左 Logo + 中间 3 tab + 右机型选择器 + 管理入口；高度/背景/padding 全站统一。
- **页面标题区**：标题 + 副标题 + 右侧操作位，所有内页同一结构（做成组件 `PageHeader`）。
- **通用卡片**：统一圆角、轻阴影、hover 微动效（场景卡、教程卡、参数卡共用）。
- **状态三件套**：Loading / Empty / Error 统一组件，所有列表页复用。
- **图标**：只用 Lucide，固定尺寸档 16/20/24，`currentColor` 控色，不混 emoji/字体图标。
- **交互态**：行/卡 hover 统一为「轻微提升阴影或边框变色」一套语义，复用 class 组合。

## 5. 页面布局 & 路由

### 5.1 前台路由
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1e293b','primaryTextColor':'#e2e8f0','primaryBorderColor':'#38bdf8','lineColor':'#64748b','secondaryColor':'#334155','tertiaryColor':'#0f172a','fontSize':'12px'}}}%%
flowchart TB
    Root["/  → 重定向 /guide"]
    A1["/guide  场景列表：标题区 + 分类筛选标签 + 卡片网格（3/2/1 列响应式）"]
    A2["/guide/[slug]  场景详情：封面+标题 → 推荐参数卡 → 拍摄步骤 → 注意事项 → 去模拟器按钮 + 相关教程"]
    B1["/simulator  单页：左实时画面 / 右控制面板 / 下三角原理图+讲解"]
    C1["/tutorials  目录：标题区 + 分类切换（全部/相机操作/拍摄技巧）+ 教程卡片列表"]
    C2["/tutorials/[slug]  详情：标题+分类+日期 → Markdown 正文（可内嵌轻量模拟器）→ 上一篇/下一篇"]
    Root --> A1
    Nav["顶部导航栏"] --> A1
    Nav --> B1
    Nav --> C1
    A1 --> A2
    C1 --> C2
    A2 -.带推荐参数跳转.-> B1
```

### 5.2 模拟器页面布局
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1e293b','primaryTextColor':'#e2e8f0','primaryBorderColor':'#38bdf8','lineColor':'#64748b','secondaryColor':'#334155','tertiaryColor':'#0f172a','fontSize':'12px'}}}%%
flowchart TB
    subgraph Desktop["桌面端（左右布局）"]
        direction LR
        subgraph Left["左区 ~60% · 实时画面"]
            L1["Canvas/示例图（filter:brightness 随参数变化）"]
            L2["画面叠加：曝光状态（过曝/正常/欠曝）"]
            L3["底部读数条：f/1.8 · 1/125 · ISO 400"]
        end
        subgraph Right["右区 ~40% · 控制面板"]
            R1["预设切换（不同示例图）"]
            R2["光圈滑块"]
            R3["快门滑块"]
            R4["ISO 滑块"]
            R5["EV 读数 + 状态指示灯"]
        end
    end
    Bottom["下方通栏：曝光三角原理图（SVG） + 文字讲解（可折叠）"]
    Desktop --> Bottom
    Note["移动端：上下堆叠（画面→控制→原理图）"]
```

### 5.3 管理后台
| 路由 | 页面 |
|------|------|
| `/admin/login` | 用户名 + 密码登录 |
| `/admin` | 概览：场景/教程/预设数量统计 |
| `/admin/scenes` | 场景表格 + 新增/编辑表单（动态步骤/注意事项） |
| `/admin/tutorials` | 教程列表 + 编辑（Markdown 框 + 实时预览） |
| `/admin/presets` | 预设列表 + 编辑（示例图 + 默认参数） |

后台布局：左侧固定侧边栏（场景/教程/预设 + 退出），右侧内容区。

## 6. API 设计（REST，Route Handlers）

### 6.1 公开 API（访客可读）
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/cameras` | 机型列表 |
| GET | `/api/cameras/[slug]` | 机型详情 + 参数范围 |
| GET | `/api/scenes?cameraId=` | 场景列表（仅 published） |
| GET | `/api/scenes/[slug]` | 场景详情 |
| GET | `/api/tutorials?cameraId=&category=` | 教程列表（仅 published） |
| GET | `/api/tutorials/[slug]` | 教程详情 |
| GET | `/api/presets?cameraId=` | 模拟器预设（仅 published） |

### 6.2 管理 API（需 JWT）
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录，返回并种 cookie |
| POST | `/api/auth/logout` | 登出，清 cookie |
| POST/PUT/DELETE | `/api/scenes`、`/api/scenes/[id]` | 场景增删改 |
| POST/PUT/DELETE | `/api/tutorials`、`/api/tutorials/[id]` | 教程增删改 |
| POST/PUT/DELETE | `/api/presets`、`/api/presets/[id]` | 预设增删改 |
| POST/PUT/DELETE | `/api/cameras`、`/api/cameras/[id]` | 机型增删改 |

统一响应：成功 `{ data }`，失败 `{ error }` + 对应 HTTP 状态码。

## 7. 鉴权设计

- **密码存储**：`Admin.password_hash` 用 bcrypt 哈希，绝不存明文。
- **登录**：`POST /api/auth/login` 验密 → jose 签 JWT（含 adminId，24h 过期）→ 写入 httpOnly cookie。
- **登出**：`POST /api/auth/logout` 清 cookie。
- **集中拦截（关键）**：用 `middleware.ts` 的 matcher 统一覆盖 `/admin/*` 和管理类 `/api/*`（排除 `/api/auth/login` 及公开只读接口），无有效 JWT → 页面重定向 `/admin/login`，API 返回 401。避免在每个 route.ts 重复校验，减少遗漏面。
- 细粒度差异（如公开 GET vs 管理 POST 同一路由）在单个 route 内按 method 处理。

## 8. 模拟器实现原理

### 8.1 曝光计算
```
进光量 ∝ (光圈² ÷ 快门时间) × (ISO ÷ 100)

相对亮度 ratio = 当前进光量 ÷ 基准进光量
  ratio > 1 → 偏亮（趋向过曝）
  ratio < 1 → 偏暗（趋向欠曝）
  ratio ≈ 1 → 正常

画面亮度 brightness = clamp( ratio ^ 0.5 , 0 , 2 )
```
基准参数默认 `f/2.8, 1/125s, ISO 400`（对应 brightness 1.0）。

### 8.2 为什么开方（gamma 0.5）
人眼对亮度感知非线性，线性映射会导致稍亮就全白、稍暗就全黑，中间可用范围太窄。开方压缩后滑块手感接近真实相机。

### 8.3 数据流
```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1e293b','primaryTextColor':'#e2e8f0','primaryBorderColor':'#38bdf8','lineColor':'#64748b','secondaryColor':'#334155','tertiaryColor':'#0f172a','fontSize':'12px'}}}%%
flowchart LR
    S1["光圈滑块"] --> Calc
    S2["快门滑块"] --> Calc
    S3["ISO 滑块"] --> Calc
    Calc["进光量=(f²/t)×(ISO/100)<br/>ratio=当前/基准<br/>brightness=√ratio 夹取0~2"]
    Calc --> P1["画面 filter:brightness()"]
    Calc --> P2["参数读数"]
    Calc --> P3["EV 读数 + 状态灯"]
    Calc --> P4["原理图高亮当前参数"]
```

### 8.4 实现要点
- 画面用 CSS `filter: brightness()`（MVP 最简，单张示例图），性能够。
- 滑块边界从 `Camera` 参数读取，换机型自动适配。
- 滑块拖动 `useState` + 直接重算，无需节流/Web Worker。
- 曝光三角原理图用 SVG 绘制，三顶点标光圈/快门/ISO，当前值高亮。
- 场景详情跳转带推荐参数：通过 URL query（如 `?aperture=1.8&shutter=125&iso=1600`）传递，模拟器读取后预填。

## 9. MVP 阶段拆分（每阶段可独立运行）

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1e293b','primaryTextColor':'#e2e8f0','primaryBorderColor':'#38bdf8','lineColor':'#64748b','secondaryColor':'#334155','tertiaryColor':'#0f172a','fontSize':'12px'}}}%%
flowchart TB
    S0["阶段 0 · 初始化<br/>建工程+装依赖+Prisma 连库<br/>schema+迁移+seed Z30+管理员<br/>搭全局基线（导航/标题区/共享组件）"]
    S1["阶段 1 · 模块 C 教程<br/>教程 API + 目录页 + 详情页(Markdown)<br/>先打通前台→API→DB 全链路"]
    S2["阶段 2 · 模块 A 拍照指南<br/>场景 API + 卡片列表 + 详情 + 带参跳模拟器"]
    S3["阶段 3 · 模块 B 模拟器<br/>预设 API + 滑块/实时画面/EV/原理图 + 接收场景参数"]
    S4["阶段 4 · 管理后台<br/>登录鉴权 + 后台布局 + 场景/教程/预设 CRUD"]
    S5["阶段 5 · 打磨部署<br/>空/加载/错误态 + 响应式 + 填充 Z30 内容 + 部署 Vercel"]
    S0 --> S1 --> S2 --> S3 --> S4 --> S5
```

| 阶段 | 验证标准 |
|------|---------|
| 0 | `npm run dev` 跑起，导航 3 tab 可切换，DB 连上，Z30 + 管理员已 seed |
| 1 | 插一条教程，`/tutorials` 显示卡片，点进去 Markdown 渲染正常 |
| 2 | `/guide` 显示场景卡，分类可筛，详情显示参数/步骤/注意事项，可带参跳模拟器 |
| 3 | 拖滑块画面实时变亮变暗，EV 灯变色，原理图同步，场景跳转参数已预填 |
| 4 | 登录后台可增删改内容，前台立即反映；草稿前台不可见 |
| 5 | 全状态补齐，移动端正常，Z30 内容齐全，Vercel 线上可访问 |

## 10. 验收 Case（10 条）

| # | 输入 | 预期结果 |
|---|------|---------|
| 1 | 访问 `/` | 重定向到 `/guide` |
| 2 | 访问 `/guide`，DB 有 3 个已发布 + 1 个草稿场景 | 显示 3 张卡片，草稿不显示 |
| 3 | 点击「夜景人像」卡片 | 进入 `/guide/[slug]`，显示推荐参数、步骤、注意事项 |
| 4 | 场景详情点「去模拟器试试这些参数」 | 跳 `/simulator`，滑块预填该场景推荐参数 |
| 5 | 模拟器光圈从 f/1.8 调到 f/16 | 画面变暗，EV 读数变化，状态灯 正常→欠曝 |
| 6 | 模拟器 ISO 从 400 调到 6400 | 画面变亮，状态灯可能 正常→过曝 |
| 7 | 访问 `/tutorials` | 显示教程卡片，可按「相机操作/拍摄技巧」筛选 |
| 8 | 点进一篇教程 | Markdown 正文渲染，标题/列表/代码块正常 |
| 9 | 未登录访问 `/admin` | 重定向到 `/admin/login` |
| 10 | 后台新增场景并发布 | 前台 `/guide` 立即出现；改回草稿则前台消失 |

## 11. 上线检查清单（融入审查经验）
- [ ] `.env` 提供合法 `postgresql://` 的 `DATABASE_URL` 和 `DIRECT_URL`，构建日志无 Prisma 初始化/校验错误
- [ ] `ADMIN_JWT_SECRET` 生产环境使用强随机值，非默认
- [ ] 管理员初始密码已修改，非默认值
- [ ] `middleware.ts` matcher 覆盖 `/admin/*` 与管理 API，公开只读接口放行
- [ ] 所有列表页存在 Loading / Empty / Error 三态
- [ ] 前台不返回 `published=false` 的草稿内容（API 层过滤）
- [ ] 移动端（375px 宽）布局无错位，模拟器上下堆叠可用
- [ ] `npm run build` 通过，无 TS / ESLint 错误
- [ ] API 路由目录结构与前端调用一致（用 Glob 枚举 `/api/**/route.ts` 核对，避免 [id] 动态路由缺失导致 404）
