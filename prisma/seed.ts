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
    {
      slug: "z30-menu-settings",
      title: "Z30 菜单里只改这 5 项",
      category: "device" as const,
      excerpt: "菜单几百项不用全懂，改完这 5 项，出片率立刻不一样。",
      sortOrder: 1,
      content: `## 只改 5 项，别陷进菜单

Z30 的菜单有几百项，新手最容易在这里劝退。按顺序改下面 5 项就够了，其它保持默认。

### 1. 影像品质 → JPEG 精细

新手先别碰 RAW：文件小、手机能直接看、不用后期软件。

### 2. 自动对焦区域 → 单点 AF

相机自动猜你想拍谁，经常猜错。单点 AF 让你自己把对焦点移过去，指哪打哪。

### 3. 测光 → 矩阵测光

绝大多数场景都够用。只有拍逆光、拍雪地才需要换其他测光模式。

### 4. 白平衡 → 自动（AUTO）

日常光照下自动白平衡很准。只有在餐厅暖黄灯、日光灯下才需要手动改成对应的灯。

### 5. 快门释放 → 静音

Z30 的静音快门几乎没有声音，拍街头、拍小孩、婚礼现场都不打扰别人。

## 一个反直觉的建议

**先别改「自动 ISO」上限。** 新手最怕的不是噪点，是照片拍虚。ISO 上限设到 6400 甚至 12800，宁可噪一点，先保证照片清楚。

> 菜单改完就把相机放下，去拍 100 张，比在菜单里泡两周有用得多。`,
    },
    {
      slug: "composition-basics",
      title: "构图：主体该放哪",
      category: "shooting" as const,
      excerpt: "三个马上能用上的构图办法，不用记几十种构图法则。",
      sortOrder: 1,
      content: `## 别把主体放正中间

把主体放正中间，照片会显得很「证件照」。试试下面三个办法，任意一个都比正中间好。

### 办法一：三分法

想象画面被两条横线、两条竖线切成九宫格，把主体放在**四个交叉点**之一。

- 拍人：眼睛放在上方两个交叉点之一。
- 拍风景：地平线放在上三分之一或下三分之一，别放正中。
- 拍小物件：主体偏一侧，另一侧留白。

### 办法二：留出视线方向的空间

人在往左看，左边就多留空间；人在往前走，前边就多留空间。反过来会让画面「堵」。

### 办法三：用近处的东西做前景

隔着栏杆、树叶、玻璃拍，画面立刻有层次。前景还能顺便把你不想拍进去的东西挡掉。

| 场景 | 主体位置 | 额外注意 |
| --- | --- | --- |
| 人像 | 左/右三分之一 | 眼睛在上三分之一线 |
| 风光 | 地平线在 1/3 处 | 找一个前景引导线 |
| 美食 | 主体偏左或偏右 | 桌面留一点空 |
| 街拍 | 人就放在交叉点 | 别切脚、别切头 |

## 一个练习

连续拍 20 张，每张都把主体放在不同位置。回看时你会发现：**偏一点的照片都比居中的更有味道**。`,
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
