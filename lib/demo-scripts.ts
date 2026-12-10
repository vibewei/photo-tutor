import type { DemoKey } from "./demos";

/** 画面类型：同一套矢量素材，靠参数模拟不同拍摄结果 */
export type VisualKind = "portrait" | "landscape" | "street" | "camera" | "menu";

export interface DemoVisual {
  kind: VisualKind;
  /** 三分构图辅助线 */
  thirds?: boolean;
  /** 取景框（构图收边） */
  frame?: boolean;
  /** 1 = 原始视角，2 = 放大一倍（模拟长焦） */
  zoom?: number;
  /** 色温：-1 冷到 1 暖 */
  warmth?: number;
  /** 整体亮度 */
  brightness?: number;
  /** 噪点强度 0~1 */
  noise?: number;
  /** 背景虚化（CSS 像素） */
  blur?: number;
  /** 引导线箭头 */
  arrow?: boolean;
  /** 相机图上高亮的编号 */
  highlight?: number;
  /** 高亮是否同时是可点击的操作目标，避免装饰性高亮变成误导 */
  hotspot?: boolean;
  /** 偏振镜效果：天空更蓝、反光更少 */
  polarizer?: boolean;
  contrast?: number;
  saturation?: number;
}

export interface DemoStep {
  title: string;
  body: string;
  visual: DemoVisual;
}

export interface StepScript {
  title: string;
  hint: string;
  steps: DemoStep[];
}

export interface CompareScript {
  title: string;
  hint: string;
  leftLabel: string;
  rightLabel: string;
  left: DemoVisual;
  right: DemoVisual;
  /** 一句话总结该看什么 */
  takeaway: string;
}

const landscape = (patch: Partial<DemoVisual> = {}): DemoVisual => ({
  kind: "landscape",
  ...patch,
});

const portrait = (patch: Partial<DemoVisual> = {}): DemoVisual => ({
  kind: "portrait",
  ...patch,
});

const street = (patch: Partial<DemoVisual> = {}): DemoVisual => ({
  kind: "street",
  ...patch,
});

/** 分步演示：点「下一步」，画面与说明同步变化 */
export const STEP_SCRIPTS: Partial<Record<DemoKey, StepScript>> = {
  setup: {
    title: "从开箱到第一张，四步走完",
    hint: "点下一步，看每一步相机上该动哪里。",
    steps: [
      {
        title: "装电池和卡",
        body: "机身底部推开仓盖，电池触点朝里推进去听到「咔」，存储卡芯片面朝下插到底，合上盖子。",
        visual: { kind: "camera", highlight: 1, hotspot: true },
      },
      {
        title: "装镜头",
        body: "机身与镜头的白点对齐，顺时针拧 60 度到锁死。换镜头时把机身朝下，减少落灰。",
        visual: { kind: "camera", highlight: 2, hotspot: true },
      },
      {
        title: "开机并格式化卡",
        body: "电源拨到 ON，首次开机设置语言和时间，然后进菜单格式化存储卡。新卡必须先格式化。",
        visual: { kind: "menu", highlight: 4, hotspot: true },
      },
      {
        title: "转到 AUTO，半按对焦再按到底",
        body: "模式拨盘转到 AUTO。屏幕上构图，半按快门等绿框亮起，保持半按再按到底。",
        visual: portrait({ frame: true }),
      },
    ],
  },
  buttons: {
    title: "四个最常用的按键",
    hint: "先把这四个摸熟，其余可以慢慢认。",
    steps: [
      {
        title: "快门按钮",
        body: "半按对焦、全按拍摄，中间别松手。它是你按得最多的键。",
        visual: { kind: "camera", highlight: 8, hotspot: true },
      },
      {
        title: "i 键",
        body: "按一下弹出快捷菜单，光圈、快门、ISO、对焦模式都在里面，比翻主菜单快得多。",
        visual: { kind: "camera", highlight: 3, hotspot: true },
      },
      {
        title: "多重选择器（含 OK）",
        body: "拍摄时上下左右移动对焦点，菜单里当方向键用，中间按下去确认。",
        visual: { kind: "camera", highlight: 5, hotspot: true },
      },
      {
        title: "播放与放大",
        body: "回放看照片，按放大键放大检查对焦实不实。检查完半按快门回到拍摄。",
        visual: { kind: "camera", highlight: 6, hotspot: true },
      },
    ],
  },
  screen: {
    title: "屏幕上这四块信息要先看懂",
    hint: "半按快门时屏幕会出现对焦框和参数，别只看画面。",
    steps: [
      {
        title: "对焦框",
        body: "绿框 = 已对上焦；红框 = 没对上。主体不在框里就移动对焦点，别用「先对焦再大幅移动相机」的土办法。",
        visual: portrait({ frame: true }),
      },
      {
        title: "曝光标尺",
        body: "底部那条 -3…0…+3 的标尺表示相机认为的亮度偏差。指到 0 附近通常正常，拍雪要 +，拍黑要 -。",
        visual: { kind: "menu", highlight: 3 },
      },
      {
        title: "参数区",
        body: "光圈、快门、ISO 三个数一直显示。任何一张照片出问题，先回来看这三个数。",
        visual: { kind: "menu", highlight: 1 },
      },
      {
        title: "直方图（可选打开）",
        body: "按 DISP 切换显示，图形堆在最右边说明亮部溢出，堆在最左边说明暗部死黑。",
        visual: { kind: "menu", highlight: 4 },
      },
    ],
  },
  menu: {
    title: "菜单只用改这几项",
    hint: "新手别乱翻，先把这四项设对。",
    steps: [
      {
        title: "图像品质",
        body: "菜单 → 拍摄菜单 → 图像品质：先用 JPEG 精细，熟悉后再切 RAW。",
        visual: { kind: "menu", highlight: 1, hotspot: true },
      },
      {
        title: "自动对焦区域",
        body: "设成单点 AF，自己选对焦点，比全自动区域可靠得多。",
        visual: { kind: "menu", highlight: 2, hotspot: true },
      },
      {
        title: "测光模式",
        body: "默认矩阵测光就够用。逆光人像再切点测光，对准脸部测。",
        visual: { kind: "menu", highlight: 3, hotspot: true },
      },
      {
        title: "格式化存储卡",
        body: "换新卡或卡满了先备份再格式化，别用电脑直接删照片。",
        visual: { kind: "menu", highlight: 4, hotspot: true },
      },
    ],
  },
  "exposure-steps": {
    title: "曝光三兄弟，各管一件事",
    hint: "点下一步，看同一个场景里谁在变。",
    steps: [
      {
        title: "光圈管「虚不虚」",
        body: "f 值越小孔越大：背景越虚，进光越多。人像开大，风光收小。",
        visual: portrait({ blur: 7 }),
      },
      {
        title: "快门管「动不动」",
        body: "快门越慢，运动越糊；越快，瞬间越容易被冻住。手持别慢于 1/60s。",
        visual: street({ blur: 3 }),
      },
      {
        title: "ISO 管「脏不脏」",
        body: "ISO 越高画面越亮，但噪点越多。它是补光用的最后手段，不是常规手段。",
        visual: portrait({ noise: 0.3 }),
      },
      {
        title: "三个一起看，才有曝光",
        body: "任何一项变了，另外两项就要补回来。这就是「等价曝光」。",
        visual: landscape({ brightness: 1 }),
      },
    ],
  },
  composition: {
    title: "构图四招，立刻能用",
    hint: "点下一步，画面上的辅助线会跟着变。",
    steps: [
      {
        title: "三分法：主体别放正中间",
        body: "把画面横竖各切三刀，主体放在交叉点上，画面立刻不那么呆板。",
        visual: landscape({ thirds: true }),
      },
      {
        title: "留白：给视线一个方向",
        body: "人往哪看，哪边就多留空间。人物贴着画面边缘看外面，会显得很闷。",
        visual: portrait({ frame: true }),
      },
      {
        title: "引导线：把眼睛带进去",
        body: "道路、栏杆、河岸都能当引导线，从画面一角延伸向主体。",
        visual: landscape({ arrow: true }),
      },
      {
        title: "框架：用前景框住主体",
        body: "门洞、树枝、窗户都行。加一层框，画面立刻有纵深。",
        visual: landscape({ frame: true }),
      },
    ],
  },
  "composition-advanced": {
    title: "进阶构图：让画面有层次",
    hint: "每点一步，注意前景、中景、背景的关系。",
    steps: [
      {
        title: "前景 + 中景 + 背景",
        body: "一层草、一座房子、一排山，三层叠起来，平面照片就有了深度。",
        visual: landscape({ arrow: true }),
      },
      {
        title: "负空间：敢留空",
        body: "大片空天空不是浪费，是让主体喘气。空得越干净，主体越突出。",
        visual: landscape({ frame: true }),
      },
      {
        title: "重复与打破",
        body: "一排相同的窗户里放一个不同的人，秩序感马上变成故事感。",
        visual: street({ thirds: true }),
      },
      {
        title: "低角度：换个视角",
        body: "蹲下来拍，前景变大、主体变高，照片立刻和站着拍的不一样。",
        visual: landscape({ zoom: 1.25 }),
      },
    ],
  },
  light: {
    title: "光从哪来，脸就长什么样",
    hint: "同样是拍人，光的方向一换，情绪全变。",
    steps: [
      {
        title: "顺光：清楚但平",
        body: "光从相机后面来，脸全亮、细节多，但缺少立体感，适合证件照和记录。",
        visual: portrait({ brightness: 1.12 }),
      },
      {
        title: "侧光：有立体感",
        body: "光从侧面来，一半亮一半暗，脸部轮廓立刻出来。人像最常用的光位。",
        visual: portrait({ warmth: 0.35, contrast: 1.15 }),
      },
      {
        title: "逆光：氛围最强，也最容易翻车",
        body: "光从背后来，人物容易变成剪影。想保留脸部细节，就要给脸补光或提高曝光。",
        visual: portrait({ brightness: 0.72, warmth: 0.5 }),
      },
    ],
  },
  lens: {
    title: "同一位置，只换焦距",
    hint: "点下一步，画面会像拧变焦环一样推进。",
    steps: [
      {
        title: "16mm：装得下，但会变形",
        body: "广角能拍下整片风景，代价是边缘拉伸、人物离近了会变大鼻子。",
        visual: landscape({ zoom: 1 }),
      },
      {
        title: "35mm：最像人眼",
        body: "进退都方便，扫街和环境人像的首选，视角自然不夸张。",
        visual: landscape({ zoom: 1.5 }),
      },
      {
        title: "50mm：开始有压缩感",
        body: "背景被拉近、人物更突出，套机拧到 50mm 端就能拍到这种效果。",
        visual: landscape({ zoom: 2.2 }),
      },
    ],
  },
  raw: {
    title: "RAW 后期四步走",
    hint: "拍 RAW 不是为了好看，是为了「还能救」。",
    steps: [
      {
        title: "拍之前：格式设成 RAW",
        body: "菜单里把图像品质切到 RAW。文件大 2~3 倍，但高光暗部都能拉回来。",
        visual: { kind: "menu", highlight: 1, hotspot: true },
      },
      {
        title: "第一步：拉回曝光",
        body: "先调整体亮度，再看高光有没有死白、暗部有没有死黑。",
        visual: landscape({ brightness: 0.65 }),
      },
      {
        title: "第二步：调白平衡",
        body: "RAW 的白平衡可以后期随便改。现场拍歪了也不怕，这是它最大的价值。",
        visual: portrait({ warmth: -0.5 }),
      },
      {
        title: "第三步：局部与导出",
        body: "最后压一点高光、提一点阴影，锐化后导出 JPEG。别一次拉太猛。",
        visual: landscape({ contrast: 1.2, saturation: 1.15 }),
      },
    ],
  },
  flash: {
    title: "闪光灯：先学会减光",
    hint: "机顶闪最容易拍出「白脸黑墙」，关键在减法。",
    steps: [
      {
        title: "为什么直闪难看",
        body: "光从镜头方向正面打过去，脸一片白、背后没光，立刻变证件照。",
        visual: portrait({ brightness: 1.2, contrast: 1.2 }),
      },
      {
        title: "减一档闪光补偿",
        body: "闪光补偿调到 -1，脸不再过曝，肤色也更自然。",
        visual: portrait({ brightness: 1.02 }),
      },
      {
        title: "跳闪：把光打到天花板",
        body: "灯头抬起来打向白墙或天花板，光变成大面积漫反射，立刻柔和。",
        visual: portrait({ brightness: 1.05, blur: 2 }),
      },
    ],
  },
  gear: {
    title: "出门前 60 秒检查",
    hint: "点下一步，照这个顺序过一遍。",
    steps: [
      {
        title: "电池与存储卡",
        body: "至少一块满电、一张空卡。养成「出门前充电、回家就导片」的习惯。",
        visual: { kind: "camera", highlight: 1 },
      },
      {
        title: "镜头擦干净",
        body: "气吹先吹灰，再用镜头纸从中心向外擦。别用衣角。",
        visual: { kind: "camera", highlight: 2 },
      },
      {
        title: "背带与收纳",
        body: "背带穿好、机器放进有隔层的包。镜头朝下放，避免机身压镜头。",
        visual: { kind: "camera", highlight: 3 },
      },
    ],
  },
  transfer: {
    title: "照片进手机的三条路",
    hint: "选一条顺手的就行，不用全装。",
    steps: [
      {
        title: "SnapBridge 蓝牙直传",
        body: "相机连手机热点，传 2MP 小图最快，发朋友圈够用。",
        visual: { kind: "camera", highlight: 4 },
      },
      {
        title: "读卡器 + 手机",
        body: "把卡插进读卡器，接手机用「文件」App 直接导，原图不压缩。",
        visual: { kind: "camera", highlight: 5 },
      },
      {
        title: "电脑中转",
        body: "卡插电脑，先备份到硬盘再挑片修图。拍得多时这是唯一靠谱的方式。",
        visual: { kind: "camera", highlight: 6 },
      },
    ],
  },
  portrait: {
    title: "不会摆？先解决这三点",
    hint: "点下一步，换一个最简单的调整。",
    steps: [
      {
        title: "给手找事做",
        body: "空手站着最尴尬。摸头发、扶帽檐、拿杯咖啡，手有事做，人立刻就放松了。",
        visual: portrait({ frame: true }),
      },
      {
        title: "侧身 45 度",
        body: "正对镜头显宽，侧身 45 度显瘦，再让下巴微微前伸，脖子线条更好看。",
        visual: portrait({ zoom: 1.18, warmth: 0.2 }),
      },
      {
        title: "别喊「看镜头」",
        body: "让ta看你身后某个点，或者讲个笑话抓拍。真笑永远比摆笑自然。",
        visual: portrait({ zoom: 1.3, brightness: 1.06 }),
      },
    ],
  },
  street: {
    title: "扫街三步：等、藏、连拍",
    hint: "点下一步，看街头照片是怎么「等」出来的。",
    steps: [
      {
        title: "先找背景",
        body: "找一面干净墙或一束光，站定等有人走进来。比追着人拍成功率高得多。",
        visual: street({ frame: true }),
      },
      {
        title: "藏起相机",
        body: "相机挂胸前，用屏幕取景，不要举起来对着人。别人不紧张，表情才真实。",
        visual: street({ brightness: 0.95 }),
      },
      {
        title: "连拍抓瞬间",
        body: "预判动作，半按对焦后连拍三张。街头的好照片，一半靠选片。",
        visual: street({ blur: 2, thirds: true }),
      },
    ],
  },
  video: {
    title: "视频三件事：帧率、快门、收音",
    hint: "点下一步，别一上来就研究参数。",
    steps: [
      {
        title: "先定帧率",
        body: "日常记录用 30p，想要慢动作用 60p 或 120p。帧率定错，后期救不回来。",
        visual: street({ frame: true }),
      },
      {
        title: "快门守 1/50 规则",
        body: "30p 视频用 1/60s，60p 用 1/125s。快门太快，运动看起来会一顿一顿。",
        visual: street({ blur: 1.5 }),
      },
      {
        title: "收音比画质重要",
        body: "观众能忍画面一般，忍不了声音糟糕。尽量靠近声源，或加一个领夹麦。",
        visual: street({ zoom: 1.2 }),
      },
    ],
  },
  practice: {
    title: "三十天练习怎么排",
    hint: "每天一个主题，比漫无目的拍一百张有用。",
    steps: [
      {
        title: "第一周：只练对焦",
        body: "每天 20 张，全部要求主体清楚。别管构图，先解决「不糊」。",
        visual: portrait({ frame: true }),
      },
      {
        title: "第二周：只练曝光",
        body: "同一场景拍 -2、0、+2 三档，回家对比，建立亮度直觉。",
        visual: landscape({ brightness: 0.6 }),
      },
      {
        title: "第三周：只练构图",
        body: "每个题材强制用三分法拍 3 张，再尝试打破它。",
        visual: landscape({ thirds: true }),
      },
      {
        title: "第四周：完整出片",
        body: "选一个主题拍一组 9 张，自己选片、修图、发出去。",
        visual: landscape({ saturation: 1.15, contrast: 1.1 }),
      },
    ],
  },
};

/** 左右对比：拖动分割线看差别 */
export const COMPARE_SCRIPTS: Partial<Record<DemoKey, CompareScript>> = {
  "exposure-pair": {
    title: "欠曝、正常、过曝，差在哪",
    hint: "拖动中间的分割线，对比亮度与细节。",
    leftLabel: "曝光不足",
    rightLabel: "曝光正常",
    left: landscape({ brightness: 0.55 }),
    right: landscape({ brightness: 1 }),
    takeaway: "欠曝的暗部细节提回来会起噪点，宁可略亮一点再压高光。",
  },
  "lens-wide": {
    title: "广角与长焦的区别",
    hint: "拖动分割线，看构图范围怎么变。",
    leftLabel: "16mm 广角",
    rightLabel: "50mm 长焦",
    left: landscape({ zoom: 1 }),
    right: landscape({ zoom: 2.2 }),
    takeaway: "广角装得多、边缘变形；长焦装得少、背景被压缩，人像更好看。",
  },
  "color-warm": {
    title: "色温一变，情绪就变",
    hint: "拖动分割线对比冷暖。",
    leftLabel: "冷（偏蓝）",
    rightLabel: "暖（偏黄）",
    left: portrait({ warmth: -0.55 }),
    right: portrait({ warmth: 0.6 }),
    takeaway: "日落、室内暖灯用暖调更舒服；阴天、雪景用冷调更通透。",
  },
  "filter-polarizer": {
    title: "偏振镜到底有什么用",
    hint: "拖动分割线，注意天空和反光。",
    leftLabel: "没装偏振镜",
    rightLabel: "装了偏振镜",
    left: landscape({ saturation: 0.95 }),
    right: landscape({ saturation: 1.3, contrast: 1.15, polarizer: true }),
    takeaway: "偏振镜压掉反光和雾感，天空更蓝、树叶更绿，但会吃掉约一档半光。",
  },
  "edit-pair": {
    title: "修图前后差多少",
    hint: "拖动分割线对比，注意别修过头。",
    leftLabel: "原图",
    rightLabel: "简单调整后",
    left: landscape({ saturation: 0.9, contrast: 0.95 }),
    right: landscape({ saturation: 1.25, contrast: 1.18, brightness: 1.04 }),
    takeaway: "修图的标准是「像当时看到的样子」，不是把滑块拉到最右。",
  },
};

/** 分步脚本里用到的画面说明，避免 each 文件里重复写 */
export const VISUAL_NOTES: Record<VisualKind, string> = {
  portrait: "人像",
  landscape: "风光",
  street: "街头",
  camera: "机身",
  menu: "菜单",
};
