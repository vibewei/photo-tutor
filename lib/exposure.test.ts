import { describe, it, expect } from "vitest";
import {
  apertureBlurRadius,
  buildHistogram,
  calcExposure,
  equivalentExposures,
  fmtShutter,
  motionBlurPx,
  nearestStop,
  nearestStopIndex,
  noiseOpacity,
  safeShutterSeconds,
  sharpAreaPercent,
  APERTURE_STOPS,
  ISO_STOPS,
  SHUTTER_STOPS,
} from "./exposure";

describe("calcExposure", () => {
  const REF = { aperture: 2.8, shutter: 0.008, iso: 400 }; // 基准 = 正常曝光

  it("基准参数的 ratio 与 brightness 都是 1，状态正常", () => {
    const r = calcExposure(REF, REF);
    expect(r.ratio).toBeCloseTo(1, 5);
    expect(r.brightness).toBeCloseTo(1, 5);
    expect(r.status).toBe("normal");
  });

  it("光圈收到 f/16 画面变暗，判定欠曝", () => {
    const r = calcExposure({ aperture: 16, shutter: 0.008, iso: 400 }, REF);
    expect(r.ratio).toBeLessThan(0.5);
    expect(r.status).toBe("underexposed");
  });

  it("ISO 拉到 6400 画面变亮，判定过曝", () => {
    const r = calcExposure({ aperture: 2.8, shutter: 0.008, iso: 6400 }, REF);
    expect(r.ratio).toBeGreaterThan(2);
    expect(r.status).toBe("overexposed");
  });

  it("brightness 被夹在 0~2 之间", () => {
    const dark = calcExposure({ aperture: 22, shutter: 0.00025, iso: 100 }, REF);
    expect(dark.brightness).toBeGreaterThanOrEqual(0);
    const bright = calcExposure({ aperture: 1.2, shutter: 30, iso: 51200 }, REF);
    expect(bright.brightness).toBeLessThanOrEqual(2);
  });

  it("基准参数下 EV 可用作光圈快门组合的对照值", () => {
    // f/2.8 + 1/125s + ISO400：AV 2*log2(2.8)≈2.97，TV log2(125)≈6.97，SV log2(4)=2
    const r = calcExposure(REF, REF);
    expect(r.ev).toBeCloseTo(2.97 + 6.97 + 2, 1);
  });
});

describe("fmtShutter", () => {
  it("低于 1 秒显示成 1/xxx", () => {
    expect(fmtShutter(0.008)).toBe("1/125");
    expect(fmtShutter(1 / 4000)).toBe("1/4000");
  });

  it("1 秒及以上显示成 Ns", () => {
    expect(fmtShutter(1)).toBe("1s");
    expect(fmtShutter(2.5)).toBe("2.5s");
  });
});

describe("画面模拟参数", () => {
  it("f/2.8 的虚化半径约 10，f/8 明显更小", () => {
    expect(apertureBlurRadius(2.8)).toBeCloseTo(10, 1);
    expect(apertureBlurRadius(8)).toBeLessThan(apertureBlurRadius(2.8));
    expect(apertureBlurRadius(22)).toBeGreaterThan(0);
  });

  it("光圈越小，清晰区域越大，且不超过 100%", () => {
    expect(sharpAreaPercent(1.2)).toBeLessThan(35);
    expect(sharpAreaPercent(22)).toBeLessThanOrEqual(100);
    expect(sharpAreaPercent(22)).toBeGreaterThan(90);
    expect(sharpAreaPercent(8)).toBeGreaterThan(sharpAreaPercent(2.8));
  });

  it("50mm 的手持安全快门吸附到 1/60", () => {
    expect(fmtShutter(safeShutterSeconds(50))).toBe("1/60");
    expect(fmtShutter(safeShutterSeconds(16))).toBe("1/20");
  });

  it("快门越慢，运动模糊越强；静止场景在安全快门下几乎不糊", () => {
    const opts = { subjectSpeed: 60, safeShutter: 1 / 60 };
    expect(motionBlurPx(1 / 1000, opts)).toBeLessThan(motionBlurPx(1 / 8, opts));
    expect(motionBlurPx(1 / 60, { subjectSpeed: 0, safeShutter: 1 / 60 })).toBe(0);
    expect(motionBlurPx(4, opts)).toBeLessThanOrEqual(26);
  });

  it("ISO 400 以下无噪点，高感逐步加重且有上限", () => {
    expect(noiseOpacity(400)).toBe(0);
    expect(noiseOpacity(6400)).toBeGreaterThan(noiseOpacity(1600));
    expect(noiseOpacity(51200)).toBeLessThanOrEqual(0.32);
  });

  it("直方图有 48 个桶，过曝时重心整体右移", () => {
    const REF = { aperture: 2.8, shutter: 1 / 125, iso: 400 };
    const dark = buildHistogram({ ...REF, iso: 100 }, REF);
    const bright = buildHistogram({ ...REF, iso: 6400 }, REF);
    expect(dark).toHaveLength(48);
    const mean = (bins: number[]) =>
      bins.reduce((sum, value, index) => sum + value * index, 0) /
      bins.reduce((sum, value) => sum + value, 0);
    expect(mean(bright)).toBeGreaterThan(mean(dark));
  });

  it("等价曝光给出 3 组不同参数，亮度与当前一致", () => {
    const REF = { aperture: 2.8, shutter: 1 / 125, iso: 400 };
    const combos = equivalentExposures(REF);
    expect(combos).toHaveLength(3);
    for (const item of combos) {
      expect(item).not.toEqual(REF);
      expect(calcExposure(item, REF).ratio).toBeCloseTo(1, 1);
    }
  });
});

describe("档位吸附", () => {
  it("1/60 秒能吸附到标准快门档位", () => {
    expect(nearestStop(SHUTTER_STOPS, 1 / 60)).toBeCloseTo(1 / 60, 8);
    expect(fmtShutter(nearestStop(SHUTTER_STOPS, 0.0166667))).toBe("1/60");
  });

  it("场景页传来的 2.8 光圈能吸附到 f/2.8", () => {
    expect(nearestStop(APERTURE_STOPS, 2.8)).toBe(2.8);
    expect(nearestStopIndex(APERTURE_STOPS, 2.8)).toBe(APERTURE_STOPS.indexOf(2.8));
  });

  it("离谱的 ISO 值吸附到最近的档位而不是越界", () => {
    expect(nearestStop(ISO_STOPS, 1200)).toBe(1250);
    expect(nearestStop(ISO_STOPS, 999999)).toBe(51200);
  });
});
