/** 摄影术语表：一句话解释，新手能看懂就行 */
export interface GlossaryItem {
  term: string;
  en: string;
  desc: string;
  category: GlossaryCategory;
}

export type GlossaryCategory = "exposure" | "focus" | "optics" | "gear" | "color";

export const GLOSSARY_CATEGORIES: { value: GlossaryCategory; label: string }[] = [
  { value: "exposure", label: "曝光" },
  { value: "focus", label: "对焦与景深" },
  { value: "optics", label: "镜头与光学" },
  { value: "color", label: "色彩" },
  { value: "gear", label: "器材" },
];

export const GLOSSARY: GlossaryItem[] = [
  // 曝光
  {
    term: "曝光",
    en: "Exposure",
    category: "exposure",
    desc: "照片的明亮程度，由光圈、快门、ISO 三者共同决定。太亮叫过曝，太暗叫欠曝。",
  },
  {
    term: "光圈",
    en: "Aperture",
    category: "exposure",
    desc: "镜头里让光通过的孔。写成 f/2.8 这种形式，数字越小孔越大、进光越多、背景越虚。",
  },
  {
    term: "快门速度",
    en: "Shutter Speed",
    category: "exposure",
    desc: "传感器曝光的时间长度。1/1000s 能冻住运动，1/15s 会拉出拖影。",
  },
  {
    term: "ISO",
    en: "ISO",
    category: "exposure",
    desc: "传感器信号的放大倍数。数字越大画面越亮，噪点也越多。",
  },
  {
    term: "曝光补偿",
    en: "Exposure Compensation",
    category: "exposure",
    desc: "在 P / A / S 档下人为调亮或调暗，单位是「档」。白加黑减就是用它。",
  },
  {
    term: "一档",
    en: "Stop",
    category: "exposure",
    desc: "进光量翻倍或减半的基本单位。光圈、快门、ISO 都按档计算。",
  },
  {
    term: "互易律",
    en: "Reciprocity",
    category: "exposure",
    desc: "一个参数进一档、另一个退一档，亮度不变。所以同样的亮度有很多种参数组合。",
  },
  {
    term: "测光",
    en: "Metering",
    category: "exposure",
    desc: "相机测量画面亮度、决定曝光值的过程。分矩阵、中央重点、点测光三种。",
  },
  {
    term: "直方图",
    en: "Histogram",
    category: "exposure",
    desc: "横轴是亮度、纵轴是像素数量的图。比看屏幕靠谱，能判断有没有过曝欠曝。",
  },
  {
    term: "过曝",
    en: "Overexposed",
    category: "exposure",
    desc: "画面太亮，高光部分变成纯白，细节彻底丢失，后期救不回来。",
  },
  {
    term: "欠曝",
    en: "Underexposed",
    category: "exposure",
    desc: "画面太暗，暗部糊成一团。轻微欠曝后期还能提亮，严重了会有大量噪点。",
  },
  {
    term: "动态范围",
    en: "Dynamic Range",
    category: "exposure",
    desc: "相机能同时记录的最亮和最暗的差距。超出范围就会死白或死黑。",
  },
  {
    term: "包围曝光",
    en: "Bracketing",
    category: "exposure",
    desc: "连拍几张不同亮度的照片（如 −1/0/+1 档），回去挑一张，或者合成 HDR。",
  },
  {
    term: "安全快门",
    en: "Safe Shutter Speed",
    category: "exposure",
    desc: "手持不抖的快门下限，约等于 1/等效焦距。保守起点是 1/60s。",
  },
  // 对焦与景深
  {
    term: "对焦",
    en: "Focus",
    category: "focus",
    desc: "让镜头的成像平面落在主体上。对不上的地方就会模糊。",
  },
  {
    term: "AF-S",
    en: "Single AF",
    category: "focus",
    desc: "单次对焦：半按一次对上就锁定，适合拍不动的静物和人。",
  },
  {
    term: "AF-C",
    en: "Continuous AF",
    category: "focus",
    desc: "连续对焦：一直追着主体调焦点，适合跑步、宠物、小孩。",
  },
  {
    term: "AF-A",
    en: "Auto AF",
    category: "focus",
    desc: "让相机自己判断该用单次还是连续。省事，但偶尔会判错。",
  },
  {
    term: "MF",
    en: "Manual Focus",
    category: "focus",
    desc: "手动拧对焦环。暗光、微距、拍星空时比自动对焦可靠。",
  },
  {
    term: "景深",
    en: "Depth of Field",
    category: "focus",
    desc: "画面里看起来清楚的那段距离范围。浅景深=背景虚，深景深=前后都清。",
  },
  {
    term: "虚化 / 焦外",
    en: "Bokeh",
    category: "focus",
    desc: "焦点之外区域的模糊效果。大光圈、长焦距、靠近主体都能增强虚化。",
  },
  {
    term: "对焦锁定",
    en: "Focus Lock",
    category: "focus",
    desc: "先对准主体锁定焦点，再移动相机构图，焦点不会跟着跑。用 AF-L 键或半按不放。",
  },
  {
    term: "峰值对焦",
    en: "Focus Peaking",
    category: "focus",
    desc: "手动对焦时，合焦的边缘会显示彩色高亮，判断有没有对上特别直观。",
  },
  {
    term: "眼部侦测",
    en: "Eye AF",
    category: "focus",
    desc: "自动把对焦点吸到人或动物的眼睛上。拍人像时开启能大幅提高清晰率。",
  },
  // 镜头与光学
  {
    term: "焦距",
    en: "Focal Length",
    category: "optics",
    desc: "镜头的光学长度，用毫米表示。数字小=视角宽，数字大=看得远。",
  },
  {
    term: "等效焦距",
    en: "Equivalent Focal Length",
    category: "optics",
    desc: "把不同画幅的焦距换算到全画幅口径，方便比较视角。Z30 要乘 1.5。",
  },
  {
    term: "裁切系数",
    en: "Crop Factor",
    category: "optics",
    desc: "小画幅相对全画幅的倍数。APS-C 是 1.5，所以 16mm 镜头等效 24mm。",
  },
  {
    term: "透视",
    en: "Perspective",
    category: "optics",
    desc: "近大远小的视觉关系。走近用广角会夸张，退远用长焦会压缩。",
  },
  {
    term: "畸变",
    en: "Distortion",
    category: "optics",
    desc: "广角端线条不直、边缘拉伸的现象。拍建筑和人多时要注意。",
  },
  {
    term: "衍射",
    en: "Diffraction",
    category: "optics",
    desc: "光圈收得太小（f/16 以下）时画质反而变软，因为光在边缘绕射。",
  },
  {
    term: "最近对焦距离",
    en: "Minimum Focus Distance",
    category: "optics",
    desc: "镜头能对上焦的最近距离。凑太近会一直对不上焦，退后一点就好。",
  },
  {
    term: "星芒",
    en: "Sunstars",
    category: "optics",
    desc: "小光圈拍点光源时出现的放射光。光圈越小星芒越长。",
  },
  {
    term: "定焦 / 变焦",
    en: "Prime / Zoom",
    category: "optics",
    desc: "定焦焦距固定，光圈大、画质好；变焦能改焦距，方便但光圈通常较小。",
  },
  // 色彩
  {
    term: "白平衡",
    en: "White Balance",
    category: "color",
    desc: "告诉相机当前光源的颜色，好让白色真的是白色。选错就会发黄或发蓝。",
  },
  {
    term: "色温",
    en: "Color Temperature",
    category: "color",
    desc: "用开尔文（K）表示光源的冷暖。数值低偏红黄，数值高偏蓝。日光约 5500K。",
  },
  {
    term: "优化校准",
    en: "Picture Control",
    category: "color",
    desc: "决定 JPEG 直出的对比度、饱和度、锐度。有标准、鲜艳、人像、平面等预设。",
  },
  {
    term: "动态 D-Lighting",
    en: "Active D-Lighting",
    category: "color",
    desc: "机内自动提亮暗部、压住高光的功能。逆光和大光比场景能救细节。",
  },
  {
    term: "黄金时刻",
    en: "Golden Hour",
    category: "color",
    desc: "日出后和日落前一小时，光线暖、角度低、很柔和，是拍人像和风光的最佳时段。",
  },
  {
    term: "蓝调时刻",
    en: "Blue Hour",
    category: "color",
    desc: "日出前和日落后的半小时，天空呈深蓝色，配城市灯光特别好看。",
  },
  {
    term: "光比",
    en: "Contrast Ratio",
    category: "color",
    desc: "画面里最亮和最暗的差距。光比太大就会出现死白和死黑，需要补光或等光。",
  },
  // 器材
  {
    term: "微单",
    en: "Mirrorless",
    category: "gear",
    desc: "没有反光镜的可换镜头相机。Z30 就是微单，比单反轻、法兰距短。",
  },
  {
    term: "APS-C",
    en: "APS-C",
    category: "gear",
    desc: "一种画幅尺寸，约 24×16mm，比全画幅小。Z30 属于 APS-C 画幅。",
  },
  {
    term: "传感器",
    en: "Sensor",
    category: "gear",
    desc: "记录光线的元件，相当于胶片时代底片。面积越大，画质和虚化越好。",
  },
  {
    term: "RAW",
    en: "RAW",
    category: "gear",
    desc: "未加工的原始数据，后期能调整的空间极大，但必须用软件处理才能看。",
  },
  {
    term: "JPEG",
    en: "JPEG",
    category: "gear",
    desc: "相机直接生成的压缩图片，能直接看、直接发，但后期调整空间小。",
  },
  {
    term: "热靴",
    en: "Hot Shoe",
    category: "gear",
    desc: "机身顶部的金属接口，用来装外接闪光灯、麦克风等配件。",
  },
  {
    term: "ND 镜",
    en: "ND Filter",
    category: "gear",
    desc: "相机用的「墨镜」，减少进光量。白天想用慢门拍流水、车流时必须用它。",
  },
  {
    term: "CPL 偏振镜",
    en: "CPL Filter",
    category: "gear",
    desc: "能消除玻璃和水面的反光、加深蓝天。转动镜片找效果最强的角度。",
  },
  {
    term: "果冻效应",
    en: "Rolling Shutter",
    category: "gear",
    desc: "用电子快门拍快速移动物体时，画面会倾斜或变形，因为传感器是逐行扫描的。",
  },
];
