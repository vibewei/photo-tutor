import type { ExposureParams } from "./exposure";

/** 模拟器的拍摄场景：不同场景对景深、快门的诉求完全不同 */
export interface ScenePreset {
  id: string;
  name: string;
  /** 一句话说明这个场景最怕什么 */
  tip: string;
  image: string;
  /** 主体在画面里的位置（百分比），决定哪块区域保持清晰 */
  focus: { x: number; y: number };
  /** 实际焦距（mm），用来算手持安全快门 */
  focalLength: number;
  /** 画面里运动的剧烈程度：静物 0，流水 60 */
  subjectSpeed: number;
  /** 这个场景本身能虚到什么程度（1 = 人像最虚） */
  maxBlur: number;
  /** 新手在这个场景里最该用的参数 */
  ideal: ExposureParams;
}

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: "portrait",
    name: "海边人像",
    tip: "要背景虚化，也要防手抖",
    image: "/samples/sunset-scene.svg",
    focus: { x: 24, y: 50 },
    focalLength: 50,
    subjectSpeed: 0,
    maxBlur: 1,
    ideal: { aperture: 2.8, shutter: 1 / 125, iso: 400 },
  },
  {
    id: "landscape",
    name: "山野风光",
    tip: "前后都清楚，景深越大越好",
    image: "/samples/mountain-scene.svg",
    focus: { x: 50, y: 58 },
    focalLength: 16,
    subjectSpeed: 0,
    maxBlur: 0.45,
    ideal: { aperture: 8, shutter: 1 / 125, iso: 100 },
  },
  {
    id: "night",
    name: "夜市街头",
    tip: "光少、人动，最容易糊",
    image: "/samples/night-street.svg",
    focus: { x: 50, y: 60 },
    focalLength: 35,
    subjectSpeed: 20,
    maxBlur: 0.8,
    ideal: { aperture: 2.8, shutter: 1 / 60, iso: 3200 },
  },
  {
    id: "waterfall",
    name: "山谷流水",
    tip: "慢门把水拍成绸缎，但手不能抖",
    image: "/samples/waterfall-scene.svg",
    focus: { x: 50, y: 46 },
    focalLength: 35,
    subjectSpeed: 60,
    maxBlur: 0.6,
    ideal: { aperture: 11, shutter: 1 / 4, iso: 100 },
  },
];

export const DEFAULT_SCENE = SCENE_PRESETS[0];

export function findScene(id: string | null | undefined): ScenePreset {
  return SCENE_PRESETS.find((scene) => scene.id === id) ?? DEFAULT_SCENE;
}
