"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ExposureTriangle } from "@/components/simulator/ExposureTriangle";
import {
  APERTURE_STOPS,
  DEFAULT_EXPOSURE,
  ISO_STOPS,
  SHUTTER_STOPS,
  calcExposure,
  fmtShutter,
  nearestStopIndex,
  type ExposureParams,
} from "@/lib/exposure";

const BASE_IMAGE = "/samples/sunset-scene.svg";

const STATUS_TEXT = {
  underexposed: "欠曝",
  normal: "正常",
  overexposed: "过曝",
} as const;

const STATUS_DOT = {
  underexposed: "bg-blue-500",
  normal: "bg-green-500",
  overexposed: "bg-red-500",
} as const;

export function SimulatorClient({ initial }: { initial: ExposureParams }) {
  const [params, setParams] = useState<ExposureParams>(initial);

  const result = useMemo(() => calcExposure(params, DEFAULT_EXPOSURE), [params]);
  const evOffset = Math.log2(result.ratio);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-black">
            <Image
              src={BASE_IMAGE}
              alt="曝光模拟画面"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-[filter] duration-150"
              style={{ filter: `brightness(${result.brightness})` }}
            />
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
              <span className={`h-2 w-2 rounded-full ${STATUS_DOT[result.status]}`} />
              {STATUS_TEXT[result.status]}
            </div>
            <div className="absolute bottom-3 left-3 rounded bg-black/60 px-3 py-1 font-mono text-xs text-white">
              f/{params.aperture} · {fmtShutter(params.shutter)} · ISO {params.iso}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <StopSlider
            label="光圈"
            stops={APERTURE_STOPS}
            value={params.aperture}
            format={(value) => `f/${value}`}
            onChange={(aperture) => setParams({ ...params, aperture })}
          />
          <StopSlider
            label="快门"
            stops={SHUTTER_STOPS}
            value={params.shutter}
            format={fmtShutter}
            onChange={(shutter) => setParams({ ...params, shutter })}
          />
          <StopSlider
            label="ISO"
            stops={ISO_STOPS}
            value={params.iso}
            format={(value) => `ISO ${value}`}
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
        </div>
      </div>

      <div className="mt-8">
        <ExposureTriangle current={params} />
      </div>
    </div>
  );
}

/** 只能停在真实相机档位上的滑块 */
function StopSlider({
  label,
  stops,
  value,
  format,
  onChange,
}: {
  label: string;
  stops: number[];
  value: number;
  format: (value: number) => string;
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
    </div>
  );
}
