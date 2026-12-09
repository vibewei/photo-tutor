/** 场景分类（与 schema 里 Scene.category 的取值保持一致） */
export const SCENE_CATEGORIES = [
  { value: "portrait", label: "人像" },
  { value: "landscape", label: "风光" },
  { value: "night", label: "夜景" },
  { value: "food", label: "美食" },
  { value: "street", label: "街拍" },
  { value: "pets", label: "宠物" },
  { value: "kids", label: "儿童" },
  { value: "architecture", label: "建筑" },
  { value: "backlight", label: "逆光" },
  { value: "star", label: "星空" },
  { value: "other", label: "其他" },
] as const;

export type SceneCategoryValue = (typeof SCENE_CATEGORIES)[number]["value"];

/** 把 URL 参数转成合法分类，非法值一律当作「全部」 */
export function parseSceneCategory(
  value: string | null | undefined
): SceneCategoryValue | undefined {
  return SCENE_CATEGORIES.find((item) => item.value === value)?.value;
}

export function sceneCategoryLabel(value: string): string {
  return SCENE_CATEGORIES.find((item) => item.value === value)?.label ?? value;
}

/** 各场景的光位示意图（按分类固定，放在 public/scenes 下） */
const SCENE_LIGHT_IMAGES: Record<string, string> = {
  portrait: "/scenes/light-portrait.svg",
  landscape: "/scenes/light-landscape.svg",
  night: "/scenes/light-night.svg",
  food: "/scenes/light-food.svg",
  street: "/scenes/light-street.svg",
  pets: "/scenes/light-pets.svg",
  kids: "/scenes/light-kids.svg",
  architecture: "/scenes/light-architecture.svg",
  backlight: "/scenes/light-backlight.svg",
  star: "/scenes/light-star.svg",
};

export function sceneLightImage(category: string): string | undefined {
  return SCENE_LIGHT_IMAGES[category];
}

/**
 * 各场景的效果示意照片（AI 生成，用于说明这套参数大概会得到什么画面）。
 * 不是 Z30 实拍，页面上会标注。
 */
const SCENE_SAMPLE_IMAGES: Record<string, string> = {
  "portrait-window-light": "/scenes/samples/portrait-window-light.jpg",
  "sunset-landscape": "/scenes/samples/sunset-landscape.jpg",
  "city-night": "/scenes/samples/city-night.jpg",
  "restaurant-food": "/scenes/samples/restaurant-food.jpg",
  "street-candid": "/scenes/samples/street-candid.jpg",
  "pets-window": "/scenes/samples/pets-window.jpg",
  "kids-running": "/scenes/samples/kids-running.jpg",
  "architecture-lines": "/scenes/samples/architecture-lines.jpg",
  "backlight-silhouette": "/scenes/samples/backlight-silhouette.jpg",
  "starry-sky": "/scenes/samples/starry-sky.jpg",
  "group-photo": "/scenes/samples/group-photo.jpg",
  "rainy-street": "/scenes/samples/rainy-street.jpg",
  "museum-lowlight": "/scenes/samples/museum-lowlight.jpg",
};

export function sceneSampleImage(slug: string): string | undefined {
  return SCENE_SAMPLE_IMAGES[slug];
}

/** 从 "f/2.8"、"ISO 400"、"22" 这类文本里取出第一个数字 */
function firstNumber(text: string | null | undefined): number | undefined {
  if (!text) return undefined;
  const matched = text.match(/\d+(?:\.\d+)?/);
  return matched ? Number(matched[0]) : undefined;
}

/** 把 "1/250s"、"0.008s"、"2s" 统一换算成「秒」 */
export function parseShutterToSeconds(text: string | null | undefined): number | undefined {
  if (!text) return undefined;
  const fraction = text.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator === 0 ? undefined : Number(fraction[1]) / denominator;
  }
  return firstNumber(text);
}

/** 用场景的推荐参数拼出模拟器链接，参数缺失就不带 */
export function buildSimulatorHref(scene: {
  recAperture: string | null;
  recShutter: string | null;
  recIso: string | null;
}): string {
  const params = new URLSearchParams();
  const aperture = firstNumber(scene.recAperture);
  const shutter = parseShutterToSeconds(scene.recShutter);
  const iso = firstNumber(scene.recIso);

  if (aperture) params.set("aperture", String(aperture));
  // 1/60 会算出 0.016666...，保留 6 位有效数字，链接看着清爽
  if (shutter) params.set("shutter", String(Number(shutter.toPrecision(6))));
  if (iso) params.set("iso", String(iso));

  const query = params.toString();
  return query ? `/simulator?${query}` : "/simulator";
}
