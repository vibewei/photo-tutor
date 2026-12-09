import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { tutorialSeeds } from "./content/tutorials";
import { sceneSeeds } from "./content/scenes";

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

  // 4. 拍照场景（内容维护在 prisma/content/scenes.ts）
  for (const scene of sceneSeeds) {
    const data = {
      cameraId: camera.id,
      title: scene.title,
      category: scene.category,
      summary: scene.summary,
      recAperture: scene.recAperture,
      recShutter: scene.recShutter,
      recIso: scene.recIso,
      steps: scene.steps,
      tips: scene.tips,
      sortOrder: scene.sortOrder,
      published: true,
    };
    await prisma.scene.upsert({
      where: { slug: scene.slug },
      update: data,
      create: { slug: scene.slug, ...data },
    });
  }
  console.log("场景:", sceneSeeds.length, "个");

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
