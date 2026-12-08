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
