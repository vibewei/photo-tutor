export interface ExposureParams {
  /** f 值，如 2.8 */
  aperture: number;
  /** 秒，如 0.008 = 1/125s */
  shutter: number;
  /** 如 400 */
  iso: number;
}

export type ExposureStatus = "underexposed" | "normal" | "overexposed";

export interface ExposureResult {
  /** 相对基准的进光倍率 */
  ratio: number;
  /** 映射到 0~2 的画面亮度，直接塞给 CSS filter */
  brightness: number;
  /** 曝光值（含 ISO 修正） */
  ev: number;
  status: ExposureStatus;
}

/** 真实相机上的标准档位，滑块只能停在这些值上 */
export const APERTURE_STOPS = [
  1.2, 1.4, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11,
  13, 14, 16, 18, 20, 22,
];

export const SHUTTER_STOPS = [
  1 / 4000, 1 / 3200, 1 / 2500, 1 / 2000, 1 / 1600, 1 / 1250, 1 / 1000, 1 / 800,
  1 / 640, 1 / 500, 1 / 400, 1 / 320, 1 / 250, 1 / 200, 1 / 160, 1 / 125, 1 / 100,
  1 / 80, 1 / 60, 1 / 50, 1 / 40, 1 / 30, 1 / 25, 1 / 20, 1 / 15, 1 / 13, 1 / 10,
  1 / 8, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 0.4, 0.5, 0.6, 0.8, 1, 1.3, 1.6, 2, 2.5, 3.2,
  4, 5, 6, 8, 10, 13, 15, 20, 25, 30,
];

export const ISO_STOPS = [
  100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500,
  3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000, 20000, 25600, 32000, 40000,
  51200,
];

/** 基准曝光参数：模拟器里这套值对应的画面亮度视为「正常」 */
export const DEFAULT_EXPOSURE: ExposureParams = {
  aperture: 2.8,
  shutter: 1 / 125,
  iso: 400,
};

/** 进光量 ∝ (快门时间 / 光圈²) × (ISO/100)
 * 注意是「除以光圈²」：f 值越大光圈越小，进光越少。
 */
function lightAmount(p: ExposureParams) {
  return (p.shutter / p.aperture ** 2) * (p.iso / 100);
}

export function calcExposure(
  current: ExposureParams,
  ref: ExposureParams
): ExposureResult {
  const ratio = lightAmount(current) / lightAmount(ref);
  // 用 gamma 0.5 压一下，否则亮度变化太夸张
  const brightness = Math.max(0, Math.min(2, Math.sqrt(ratio)));
  const ev =
    Math.log2(current.aperture ** 2 / current.shutter) + Math.log2(current.iso / 100);

  let status: ExposureStatus = "normal";
  if (ratio > 2) status = "overexposed";
  else if (ratio < 0.5) status = "underexposed";

  return { ratio, brightness, ev, status };
}

/** 秒 → "1/125" 或 "2.5s" */
export function fmtShutter(seconds: number): string {
  if (seconds >= 1) return `${Number(seconds.toFixed(1))}s`;
  return `1/${Math.round(1 / seconds)}`;
}

/** 在档位表里找最接近的一档（按对数距离，跨数量级也准） */
export function nearestStopIndex(stops: number[], value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  let bestIndex = 0;
  let bestDistance = Infinity;
  stops.forEach((stop, index) => {
    const distance = Math.abs(Math.log(stop) - Math.log(value));
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });
  return bestIndex;
}

export function nearestStop(stops: number[], value: number): number {
  return stops[nearestStopIndex(stops, value)];
}

/** 读取 URL 参数并吸附到标准档位，缺省或非法时用 fallback */
export function readStopParam(
  raw: string | null | undefined,
  stops: number[],
  fallback: number
): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? nearestStop(stops, value) : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/**
 * 背景虚化半径（画面宽 800 的像素单位）。
 * f/2.8 时约 6，f 值越大虚化越弱，近似三段式衰减。
 */
export function apertureBlurRadius(aperture: number, maxBlur = 1): number {
  const radius = 6 * maxBlur * (2.8 / aperture) ** 1.6;
  return clamp(radius, 0, 10);
}

/** 保持清晰的区域半径（画面短边的百分比）：光圈越大，清晰范围越小 */
export function sharpAreaPercent(aperture: number): number {
  return clamp(28 + 3.2 * aperture, 30, 100);
}

/** 手持不出糊的快门线：焦距的倒数再保守一档 */
export function safeShutterSeconds(focalLength: number): number {
  return nearestStop(SHUTTER_STOPS, 1 / (focalLength * 1.2));
}

/**
 * 运动模糊强度（SVG 单位）：主体运动 + 手持抖动叠加。
 * 快门越慢，两项都越大。
 */
export function motionBlurPx(
  shutter: number,
  opts: { subjectSpeed: number; safeShutter: number }
): number {
  const subject = opts.subjectSpeed * shutter * 4;
  // 只有慢于安全快门才叠加手抖；快门更快时不抖
  const shake = Math.max(0, shutter / opts.safeShutter - 1) * 8;
  return clamp(subject + shake, 0, 14);
}

/** 噪点强度：基准 ISO 400 以下几乎无噪点，每翻一倍加一层 */
export function noiseOpacity(iso: number): number {
  return clamp(Math.log2(iso / 400) * 0.035, 0, 0.22);
}

/**
 * 按曝光结果画一条近似直方图（0~255 的 48 个桶）。
 * 不是真实像素统计，只保证形状随亮度、ISO 合理变化。
 */
export function buildHistogram(
  current: ExposureParams,
  ref: ExposureParams,
  bins = 48
): number[] {
  const { brightness } = calcExposure(current, ref);
  const mean = clamp(255 * 0.5 * brightness ** 0.9, 6, 249);
  const sigma = 16 + Math.max(0, Math.log2(current.iso / 100)) * 5;

  return Array.from({ length: bins }, (_, index) => {
    const value = ((index + 0.5) / bins) * 255;
    const main = Math.exp(-((value - mean) ** 2) / (2 * sigma ** 2));
    // 加一点靠左的暗部小丘，避免直方图太像一根针
    const shadow = 0.28 * Math.exp(-((value - mean * 0.35) ** 2) / (2 * (sigma * 0.8) ** 2));
    return Math.min(1, main + shadow);
  });
}

/** 在当前 EV 下换一组等价参数（亮度不变，画面效果不同） */
export function equivalentExposures(
  current: ExposureParams,
  count = 3
): ExposureParams[] {
  const apertureIndex = nearestStopIndex(APERTURE_STOPS, current.aperture);
  const shutterIndex = nearestStopIndex(SHUTTER_STOPS, current.shutter);
  const isoIndex = nearestStopIndex(ISO_STOPS, current.iso);

  // 档位表是 1/3 档一格，3 格才是 1 档
  const aperture = (offset: number) => APERTURE_STOPS[apertureIndex + offset * 3];
  const shutter = (offset: number) => SHUTTER_STOPS[shutterIndex + offset * 3];
  const iso = (offset: number) => ISO_STOPS[isoIndex + offset * 3];

  const candidates: ExposureParams[] = [
    // 光圈收一档（进光 -1）+ 快门慢一档（进光 +1）
    { ...current, aperture: aperture(1), shutter: shutter(1) },
    // 反过来：光圈开一档 + 快门快一档
    { ...current, aperture: aperture(-1), shutter: shutter(-1) },
    // 光圈不动，ISO 降一档 + 快门慢一档
    { ...current, shutter: shutter(1), iso: iso(-1) },
    // 光圈不动，ISO 升一档 + 快门快一档
    { ...current, shutter: shutter(-1), iso: iso(1) },
  ];

  const seen = new Set([paramsKey(current)]);
  const result: ExposureParams[] = [];
  for (const item of candidates) {
    if (!item.aperture || !item.shutter || !item.iso) continue;
    const key = paramsKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
    if (result.length === count) break;
  }
  return result;
}

export function paramsKey(p: ExposureParams): string {
  return `${p.aperture}|${p.shutter}|${p.iso}`;
}
