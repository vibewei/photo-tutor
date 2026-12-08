import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { tutorialSeeds } from "./content/tutorials";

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

  // 3. 教程（正文维护在 prisma/content/ 下）
  for (const tutorial of tutorialSeeds) {
    const data = {
      cameraId: camera.id,
      title: tutorial.title,
      excerpt: tutorial.excerpt,
      category: tutorial.category,
      content: tutorial.content,
      sortOrder: tutorial.sortOrder,
      published: true,
    };
    await prisma.tutorial.upsert({
      where: { slug: tutorial.slug },
      update: data,
      create: { slug: tutorial.slug, ...data },
    });
  }
  console.log("教程:", tutorialSeeds.length, "篇");

  // 4. 示例场景（拍照指南）
  const scenes = [
    {
      slug: "portrait-window-light",
      title: "窗边人像",
      category: "portrait",
      summary: "没有闪光灯也能拍出柔和的人像，靠一扇窗就够。",
      recAperture: "f/2.8",
      recShutter: "1/250s",
      recIso: "ISO 100",
      sortOrder: 0,
      steps: [
        "让人侧对窗户站着，脸朝窗户方向偏 45 度。",
        "模式拨盘切到 A（光圈优先），光圈调到 f/2.8，背景自然虚化。",
        "对焦点放在离你更近的那只眼睛上，半按快门对焦。",
        "看取景器里的快门速度，低于 1/100s 就把 ISO 提到 200~400。",
        "按到底连拍两张，手不稳的第二张常常更清楚。",
      ],
      tips: [
        "别让人背对窗户，那样脸会黑成剪影。",
        "阴天窗边的光最柔，正午直射光会在脸上留硬阴影。",
        "拍半身别用广角，用 35~50mm 段，脸不会变形。",
      ],
    },
    {
      slug: "sunset-landscape",
      title: "日落风光",
      category: "landscape",
      summary: "把天空的橙红留住，地面也别死黑。",
      recAperture: "f/8",
      recShutter: "1/125s",
      recIso: "ISO 100",
      sortOrder: 1,
      steps: [
        "提前 20 分钟到场，太阳刚贴地平线的光最好看。",
        "找一条引导线：栈道、海岸线、栏杆都行，从近处延伸向远处。",
        "模式切到 A，光圈收到 f/8，画面从近到远基本都能拍清楚。",
        "对焦点放在画面下 1/3 处的地面，而不是太阳。",
        "如果天空太亮、地面太黑，把测光模式换成「中央重点」。",
      ],
      tips: [
        "别长时间把太阳对准镜头，会伤传感器。",
        "手持快门不要低于 1/60s，风大时把 ISO 提到 200 换快门。",
        "地平线要么放正中，要么压在 1/3 线上，别歪。",
      ],
    },
    {
      slug: "city-night",
      title: "城市夜景",
      category: "night",
      summary: "手持夜景的关键不是画质，是先拍清楚。",
      recAperture: "f/2.8",
      recShutter: "1/60s",
      recIso: "ISO 3200",
      sortOrder: 2,
      steps: [
        "先找一块能靠着的地方：栏杆、墙面、自己的膝盖。",
        "光圈开到最大（f/2.8 或镜头的最大档），让进光量最多。",
        "ISO 大胆提到 3200，先把快门保住 1/60s。",
        "对焦点选在灯箱、招牌这类明亮处，暗处对不上焦。",
        "拍完放大看有没有虚，虚了就再提 ISO 换更快快门。",
      ],
      tips: [
        "ISO 3200 有噪点很正常，比一张糊照片强。",
        "关掉自动对焦辅助灯，别拍到路人。",
        "想拍车流拉丝得用三脚架 + 长曝光，手持做不到。",
      ],
    },
    {
      slug: "restaurant-food",
      title: "餐厅美食",
      category: "food",
      summary: "把盘子拍得像菜单封面，关键是角度和一点侧光。",
      recAperture: "f/4",
      recShutter: "1/100s",
      recIso: "ISO 400",
      sortOrder: 3,
      steps: [
        "把手机电筒当补光，从侧面 45 度打过去，食物立刻有立体感。",
        "模式切到 A，光圈用 f/4，主体清楚、桌面微微虚化。",
        "俯拍 45 度最容易出片，正上方俯拍适合摆盘平的菜。",
        "对焦点放在最靠近镜头的食物边缘。",
        "夹一筷子、倒一点酱，让画面有「正在吃」的感觉。",
      ],
      tips: [
        "餐厅暖黄灯会让白盘子发黄，白平衡可以切到「白炽灯」。",
        "别用机顶闪，一闪画面就平了。",
        "背景里别出现餐巾纸、手机、筷子套，画面越干净越高级。",
      ],
    },
    {
      slug: "street-candid",
      title: "街头抓拍",
      category: "street",
      summary: "不打扰别人的前提下，抓一个正在发生的故事。",
      recAperture: "f/5.6",
      recShutter: "1/500s",
      recIso: "ISO 400",
      sortOrder: 4,
      steps: [
        "先把快门定到 1/500s，走动的行人也不会糊。",
        "光圈收到 f/5.6，因为抓拍来不及对焦，靠景深兜住。",
        "找有光的地方等：橱窗边、巷口、夕阳打在墙上的一段路。",
        "把人放在画面的三分之一处，别总放正中间。",
        "连拍三张，抓表情变化最自然的那一张。",
      ],
      tips: [
        "别怼脸拍陌生人，拍背影、侧脸、局部更容易被接受。",
        "开静音快门，尽量不打扰现场。",
        "街拍最重要的是有耐心，站着等 10 分钟比走 1 小时出片多。",
      ],
    },
  ];

  for (const scene of scenes) {
    await prisma.scene.upsert({
      where: { slug: scene.slug },
      update: { cameraId: camera.id },
      create: { ...scene, cameraId: camera.id, published: true },
    });
  }
  console.log("场景:", scenes.length, "个");

  // 5. 模拟器预设（演示用底图）
  const presetName = "日落人像";
  const presetData = {
    cameraId: camera.id,
    name: presetName,
    baseImage: "/samples/sunset-scene.svg",
    defaultAperture: 2.8,
    defaultShutter: 1 / 125,
    defaultIso: 400,
    sortOrder: 0,
    published: true,
  };
  const existingPreset = await prisma.simulatorPreset.findFirst({
    where: { name: presetName },
  });
  if (existingPreset) {
    await prisma.simulatorPreset.update({
      where: { id: existingPreset.id },
      data: presetData,
    });
  } else {
    await prisma.simulatorPreset.create({ data: presetData });
  }
  console.log("预设:", presetName);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
