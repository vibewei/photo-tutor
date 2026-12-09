"use client";

import Image from "next/image";
import { useId } from "react";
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

      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
        <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} />
        {STATUS_TEXT[status]}
        <span className="text-white/50">·</span>
        {scene.name}
      </div>

      <div className="absolute bottom-3 left-3 rounded bg-black/60 px-3 py-1 font-mono text-xs text-white">
        {caption}
      </div>
    </div>
  );
}
