import { describe, it, expect } from "vitest";
import {
  calcExposure,
  fmtShutter,
  nearestStop,
  nearestStopIndex,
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
