"use client";

import { useMemo, useState } from "react";
import { ExposureTriangle } from "@/components/simulator/ExposureTriangle";
import { Histogram } from "@/components/simulator/Histogram";
import { PhotoCanvas } from "@/components/simulator/PhotoCanvas";
import { RiskMeters, type RiskItem } from "@/components/simulator/RiskMeters";
import { ScenarioPicker } from "@/components/simulator/ScenarioPicker";
import {
  APERTURE_STOPS,
  DEFAULT_EXPOSURE,
  ISO_STOPS,
  SHUTTER_STOPS,
  apertureBlurRadius,
  buildHistogram,
  calcExposure,
  equivalentExposures,
  fmtShutter,
  motionBlurPx,
  nearestStopIndex,
  noiseOpacity,
  safeShutterSeconds,
  sharpAreaPercent,
  type ExposureParams,
} from "@/lib/exposure";
import { SCENE_PRESETS, type ScenePreset } from "@/lib/scene-presets";

export function SimulatorClient({ initial }: { initial: ExposureParams }) {
  const [scene, setScene] = useState<ScenePreset>(SCENE_PRESETS[0]);
  const [params, setParams] = useState<ExposureParams>(initial);

  const result = useMemo(() => calcExposure(params, DEFAULT_EXPOSURE), [params]);
  const histogram = useMemo(() => buildHistogram(params, DEFAULT_EXPOSURE), [params]);
  const equivalents = useMemo(() => equivalentExposures(params), [params]);
  const evOffset = Math.log2(result.ratio);

  const safeShutter = safeShutterSeconds(scene.focalLength);
  const blurRadius = apertureBlurRadius(params.aperture, scene.maxBlur);
  const sharpPercent = sharpAreaPercent(params.aperture);
  const motion = motionBlurPx(params.shutter, {
    subjectSpeed: scene.subjectSpeed,
    safeShutter,
  });
  const noise = noiseOpacity(params.iso);

  const risks = buildRisks(scene, params, safeShutter);
  const caption = `f/${params.aperture} · ${fmtShutter(params.shutter)} · ISO ${params.iso}`;

  function applyScene(next: ScenePreset) {
    setScene(next);
    setParams(next.ideal);
  }

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <PhotoCanvas
            scene={scene}
            brightness={result.brightness}
            blurRadius={blurRadius}
            motionPx={motion}
            noise={noise}
            sharpPercent={sharpPercent}
            status={result.status}
            caption={caption}
          />
          <Histogram bins={histogram} />
          <p className="text-xs text-muted-foreground">
            画面分层模拟：亮度随曝光变化，背景按光圈虚化，快门变慢时画面整体柔化，ISO 升高时暗部起噪点。
            真实拍摄还有镜头差异，这里只保证「方向对」。
          </p>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <ScenarioPicker
            scenes={SCENE_PRESETS}
            activeId={scene.id}
            onSelect={applyScene}
          />

          <StopSlider
            label="光圈"
            stops={APERTURE_STOPS}
            value={params.aperture}
            format={(value) => `f/${value}`}
            hint={
              blurRadius > 5
                ? "背景虚化强，适合突出主体"
                : blurRadius > 1.5
                  ? "背景开始柔化，还能看出轮廓"
                  : "前后都清楚，适合风光和纪实"
            }
            onChange={(aperture) => setParams({ ...params, aperture })}
          />
          <StopSlider
            label="快门"
            stops={SHUTTER_STOPS}
            value={params.shutter}
            format={fmtShutter}
            hint={
              params.shutter < safeShutter
                ? `快于安全快门 ${fmtShutter(safeShutter)}，手持能端稳`
                : `慢于安全快门 ${fmtShutter(safeShutter)}，需要三脚架`
            }
            onChange={(shutter) => setParams({ ...params, shutter })}
          />
          <StopSlider
            label="ISO"
            stops={ISO_STOPS}
            value={params.iso}
            format={(value) => `ISO ${value}`}
            hint={
              params.iso <= 400
                ? "画面干净，暗部几乎没有噪点"
                : params.iso <= 3200
                  ? "暗部开始出现细颗粒"
                  : "噪点明显，细节被颗粒吃掉"
            }
            onChange={(iso) => setParams({ ...params, iso })}
          />

          <div className="rounded-lg border p-4 text-center">
            <div className="text-xs text-muted-foreground">EV 曝光值</div>
            <div className="mt-1 text-2xl font-bold">{result.ev.toFixed(1)}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              比基准 {evOffset >= 0 ? "+" : ""}
              {evOffset.toFixed(1)} 档
            </div>
          </div>

          <RiskMeters risks={risks} />

          <div>
            <div className="mb-2 text-sm font-medium">同样的亮度，换一套参数</div>
            <div className="space-y-2">
              {equivalents.map((item) => (
                <button
                  key={`${item.aperture}-${item.shutter}-${item.iso}`}
                  type="button"
                  onClick={() => setParams(item)}
                  className="flex w-full items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs transition-colors hover:bg-muted/60"
                >
                  <span>
                    f/{item.aperture} · {fmtShutter(item.shutter)} · ISO {item.iso}
                  </span>
                  <span className="text-muted-foreground">套用</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => applyScene(scene)}
              className="mt-3 w-full rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/60"
            >
              恢复这个场景的推荐参数
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <ExposureTriangle current={params} />
      </div>
    </div>
  );
}

/** 三条风险提示的计算：只做数量级判断，够用来提醒新手 */
function buildRisks(
  scene: ScenePreset,
  params: ExposureParams,
  safeShutter: number
): RiskItem[] {
  return [depthRisk(scene, params.aperture), shakeRisk(scene, params.shutter, safeShutter), noiseRisk(params.iso)];
}

function depthRisk(scene: ScenePreset, aperture: number): RiskItem {
  const wantsShallow = scene.maxBlur >= 0.9;

  if (wantsShallow) {
    if (aperture >= 5.6) {
      return { label: "景深", level: "bad", text: "背景已经清楚了，主体不突出" };
    }
    if (aperture >= 4) {
      return { label: "景深", level: "warn", text: "虚化偏弱，再开大一两档" };
    }
    return { label: "景深", level: "ok", text: "背景虚化足够，主体跳出来" };
  }

  if (aperture <= 4) {
    return { label: "景深", level: "warn", text: "景深偏浅，远景可能发虚" };
  }
  return { label: "景深", level: "ok", text: "前后都在清晰范围内" };
}

function shakeRisk(scene: ScenePreset, shutter: number, safeShutter: number): RiskItem {
  const ratio = shutter / safeShutter;

  if (ratio >= 2) {
    return { label: "手抖", level: "bad", text: `1/${Math.round(1 / shutter)} 太慢，手持必糊` };
  }
  if (ratio >= 1) {
    return {
      label: "手抖",
      level: scene.subjectSpeed >= 50 ? "ok" : "warn",
      text:
        scene.subjectSpeed >= 50
          ? "水流正在拉成绸缎，记得用三脚架"
          : "到了安全快门边缘，建议再快一点",
    };
  }
  return { label: "手抖", level: "ok", text: "快门足够快，手持能端稳" };
}

function noiseRisk(iso: number): RiskItem {
  if (iso >= 6400) {
    return { label: "噪点", level: "bad", text: "颗粒明显，暗部细节会丢" };
  }
  if (iso >= 1600) {
    return { label: "噪点", level: "warn", text: "暗部开始起颗粒，能接受但要当心" };
  }
  return { label: "噪点", level: "ok", text: "画面干净" };
}

/** 只能停在真实相机档位上的滑块 */
function StopSlider({
  label,
  stops,
  value,
  format,
  hint,
  onChange,
}: {
  label: string;
  stops: number[];
  value: number;
  format: (value: number) => string;
  hint: string;
  onChange: (value: number) => void;
}) {
  const index = nearestStopIndex(stops, value);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono">{format(value)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={stops.length - 1}
        step={1}
        value={index}
        onChange={(event) => onChange(stops[Number(event.target.value)])}
        className="w-full accent-primary"
      />
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
