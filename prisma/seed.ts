import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("缺少环境变量 DATABASE_URL");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  // 1. 机型：尼康 Z30（MVP 唯一机型）
  const camera = await prisma.camera.upsert({
    where: { slug: "nikon-z30" },
    update: {},
    create: {
      name: "尼康 Z30",
      slug: "nikon-z30",
      brand: "Nikon",
      description: "尼康 APS-C 画幅微单，轻巧易上手，适合摄影与视频入门。",
      isoMin: 100,
      isoMax: 51200,
      apertureMin: 1.2,
      apertureMax: 22,
      shutterMin: 0.00025,
      shutterMax: 30,
      sortOrder: 0,
    },
  });
  console.log("机型:", camera.name);

  // 2. 管理员账号
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });
  console.log("管理员:", username);

  // 3. 示例教程（device = 相机操作，shooting = 拍摄技巧）
  const tutorials = [
    {
      slug: "z30-buttons",
      title: "尼康 Z30 按键与拨盘：10 分钟认全",
      category: "device" as const,
      excerpt: "新手拿到机器最先该认清的几个按键和拨盘，照着摸一遍就会用。",
      sortOrder: 0,
      content: `## 先认这几个地方

Z30 的按键看着多，真正高频的只有 6 个。打开相机，一边看一边按。

### 顶部

| 位置 | 名称 | 干什么用 |
| --- | --- | --- |
| 右侧大拨盘 | 模式拨盘 | 切 P / A / S / M，新手先用 **A（光圈优先）** |
| 快门按钮 | 半按 / 全按 | 半按对焦，全按拍照 |
| 快门旁边的红点 | 录像键 | 一键开始录视频 |

### 背面

1. **i 键**：快捷菜单，常用设置都藏在这里。
2. **放大 / 缩小键**：回放照片时放大看对焦实不实。
3. **多重选择器（方向键）**：移动对焦点。
4. **OK 键**：确认。

## 第一次开机要设的三件事

1. 按 **i 键** → 找到「影像品质」，选 **JPEG 精细**（新手先别碰 RAW）。
2. 找到「自动对焦区域」，选 **单点 AF**，用方向键把对焦点移到主体上。
3. 找到「测光」，先用 **矩阵测光**，绝大多数场景都够用。

## 半按快门是对焦，不是拍照

按到底之前先**半按**，听到「嘀」一声、对焦框变绿，说明对上了，再按到底。这一步没做对，照片十有八九是虚的。

> 记住一句话：**半按对焦，全按拍照，中间不要松手。**`,
    },
    {
      slug: "exposure-triangle",
      title: "曝光三要素：光圈、快门、ISO 怎么配",
      category: "shooting" as const,
      excerpt: "三句话搞懂曝光三角，附 5 个常见场景的起步参数。",
      sortOrder: 0,
      content: `## 照片亮不亮，看这三个数

一张照片的亮度由三个参数决定，它们互相牵制，所以叫「曝光三角」。

| 参数 | 变大时画面 | 副作用 | 新手怎么理解 |
| --- | --- | --- | --- |
| 光圈（f 值变小） | 更亮 | 景深更浅，背景更虚 | 眼睛睁大，进光多，但只看清近处 |
| 快门（时间变长） | 更亮 | 容易拍虚 | 接水的桶，开口越久接得越多 |
| ISO（数字变大） | 更亮 | 噪点变多、画质变差 | 把信号硬放大，放大越狠越糊 |

## 一句话口诀

**先用光圈定虚化，再用快门保清晰，最后用 ISO 补亮度。**

意思是：光圈优先决定「背景虚不虚」，快门优先保证「手抖不抖」，ISO 只当最后的补光手段，能不涨就不涨。

## 五个场景的起步参数

1. **人像**：f/2.8、1/250s、ISO 100，背景虚、脸清晰。
2. **风光**：f/8、1/125s、ISO 100，前后都清楚。
3. **夜景手持**：f/2.8、1/60s、ISO 3200，宁可有点噪点也别拍虚。
4. **美食**：f/4、1/100s、ISO 400，盘子里清楚、桌面柔化。
5. **运动**：f/4、1/1000s、ISO 800，先冻住动作再谈画质。

> 参数不是死的，先照抄拍一张，再根据「太亮 / 太暗」微调快门或 ISO。`,
    },
  ];

  for (const tutorial of tutorials) {
    await prisma.tutorial.upsert({
      where: { slug: tutorial.slug },
      update: { cameraId: camera.id },
      create: { ...tutorial, cameraId: camera.id, published: true },
    });
  }
  console.log("教程:", tutorials.length, "篇");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
