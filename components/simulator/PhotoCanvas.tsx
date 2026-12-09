"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { ScenePreset } from "@/lib/scene-presets";
import type { ExposureStatus } from "@/lib/exposure";

const STATUS_TEXT: Record<ExposureStatus, string> = {
  underexposed: "欠曝",
  normal: "正常",
  overexposed: "过曝",
};

const STATUS_DOT: Record<ExposureStatus, string> = {
  underexposed: "bg-blue-500",
  normal: "bg-green-500",
  overexposed: "bg-red-500",
};

/**
 * 分层渲染一张「假照片」：
 * 底层整图模糊（背景），上层用径向遮罩只露出主体附近（清晰）。
 * 运动模糊作用在两层之上，噪点单独叠在最外层，避免被一起糊掉。
 */
export function PhotoCanvas({
  scene,
  brightness,
  blurRadius,
  motionPx,
  noise,
  sharpPercent,
  status,
  caption,
}: {
  scene: ScenePreset;
  brightness: number;
  blurRadius: number;
  motionPx: number;
  noise: number;
  sharpPercent: number;
  status: ExposureStatus;
  caption: string;
}) {
  const filterId = useId().replace(/:/g, "");
  const [showDepthPreview, setShowDepthPreview] = useState(false);
  const { x, y } = scene.focus;
  const mask = `radial-gradient(ellipse ${sharpPercent}% ${sharpPercent}% at ${x}% ${y}%, #000 0%, #000 42%, transparent 88%)`;

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-black">
      {/* 横向运动模糊 + 整体亮度 */}
      <div
        className="absolute inset-0"
        style={{ filter: `url(#${filterId}) brightness(${brightness})` }}
      >
        {/* 背景层：整图模糊 */}
        <Image
          src={scene.image}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
          style={{ filter: `blur(${blurRadius}px)`, transition: "filter 180ms ease-out" }}
        />
        {/* 主体层：只在中景附近清晰 */}
        {sharpPercent < 96 && (
          <div
            className="absolute inset-0"
            style={{ maskImage: mask, WebkitMaskImage: mask }}
          >
            <Image
              src={scene.image}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>
        )}
      </div>

      {/* 噪点层：feTurbulence 生成的颗粒感 */}
      {noise > 0.005 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <filter id={`${filterId}-noise`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${filterId}-noise)`} opacity={noise} />
        </svg>
      )}

      {/* 隐藏的模糊滤镜定义 */}
      <svg className="absolute h-0 w-0" aria-hidden>
        <defs>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={`${motionPx} 0`} />
          </filter>
        </defs>
      </svg>

      <button
        type="button"
        aria-pressed={showDepthPreview}
        onClick={() => setShowDepthPreview((visible) => !visible)}
        className={`absolute right-3 top-3 z-20 rounded-full border px-3 py-1 text-xs transition-colors ${
          showDepthPreview
            ? "border-white bg-white text-black"
            : "border-white/25 bg-black/65 text-white hover:bg-black/85"
        }`}
      >
        {showDepthPreview ? "关闭预览" : "景深预览"}
      </button>

      {showDepthPreview && (
        <DepthPreview
          filterId={filterId}
          focusX={x}
          focusY={y}
          sharpPercent={sharpPercent}
        />
      )}

      <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
        <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} />
        {STATUS_TEXT[status]}
        <span className="text-white/50">·</span>
        {scene.name}
      </div>

      <div className="absolute bottom-3 left-3 z-20 rounded bg-black/60 px-3 py-1 font-mono text-xs text-white">
        {caption}
      </div>
    </div>
  );
}

/** 把当前径向遮罩画出来：内圈清晰，内外圈之间过渡，外圈以外明显虚化 */
function DepthPreview({
  filterId,
  focusX,
  focusY,
  sharpPercent,
}: {
  filterId: string;
  focusX: number;
  focusY: number;
  sharpPercent: number;
}) {
  const cx = focusX * 8;
  const cy = focusY * 6;
  const innerRx = sharpPercent * 8 * 0.42;
  const innerRy = sharpPercent * 6 * 0.42;
  const outerRx = sharpPercent * 8 * 0.88;
  const outerRy = sharpPercent * 6 * 0.88;
  const maskId = `${filterId}-depth`;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        className="h-full w-full"
        role="img"
        aria-label="绿色内圈为基本清晰范围，内圈到虚线外圈为渐进虚化，外圈以外明显虚化"
      >
        <defs>
          <mask id={maskId}>
            <rect width="800" height="600" fill="white" />
            <ellipse cx={cx} cy={cy} rx={outerRx} ry={outerRy} fill="black" />
          </mask>
        </defs>
        <rect
          width="800"
          height="600"
          fill="#0f172a"
          opacity="0.52"
          mask={`url(#${maskId})`}
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={innerRx}
          ry={innerRy}
          fill="#34d399"
          fillOpacity="0.12"
          stroke="#34d399"
          strokeWidth="3"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={outerRx}
          ry={outerRy}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3"
          strokeDasharray="12 9"
        />
      </svg>

      <div className="absolute bottom-3 right-3 space-y-1 rounded-lg bg-black/75 px-3 py-2 text-[11px] text-white">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          内圈：基本清晰
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-amber-400" />
          内外圈之间：渐进虚化
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          外圈以外：明显虚化
        </div>
      </div>
    </div>
  );
}
