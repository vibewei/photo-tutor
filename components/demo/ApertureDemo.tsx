"use client";

import { useState } from "react";
import { DemoShell, StopSlider } from "./DemoShell";

const APERTURES = [1.8, 2.8, 4, 5.6, 8, 11, 16, 22];

/** 光圈越大（f 值越小），背景越模糊 */
function backgroundBlur(aperture: number) {
  const blur = 14 * (1.8 / aperture);
  return Math.max(0, Math.min(14, blur));
}

export function ApertureDemo() {
  const [aperture, setAperture] = useState(4);
  const blur = backgroundBlur(aperture);

  return (
    <DemoShell
      title="拖动光圈，看背景怎么虚化"
      hint="主体始终清楚，只有背景在变。这就是「景深」。"
      controls={
        <StopSlider
          label="光圈"
          value={aperture}
          format={`f/${aperture}`}
          stops={APERTURES}
          onChange={setAperture}
        />
      }
      footer={
        blur > 4
          ? "现在景深很浅：只有人物这一层清楚，背景化成一团。"
          : blur > 1.5
            ? "中等景深：背景还能看出轮廓，但细节已经柔化。"
            : "景深很深：从人物到远处的树都在清晰范围内。"
      }
    >
      <div className="relative aspect-video w-full">
        {/* 背景层：随光圈变化而模糊 */}
        <svg
          viewBox="0 0 800 450"
          className="absolute inset-0 h-full w-full"
          style={{ filter: `blur(${blur}px)`, transition: "filter 220ms ease-out" }}
          aria-hidden
        >
          <defs>
            <linearGradient id="bgsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="65%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#bgsSky)" />
          <rect y="330" width="800" height="120" fill="#4d7c0f" />
          {/* 远处的树 */}
          <g fill="#166534">
            <rect x="90" y="250" width="16" height="90" />
            <circle cx="98" cy="240" r="46" />
            <rect x="640" y="235" width="18" height="105" />
            <circle cx="649" cy="222" r="52" />
            <rect x="380" y="265" width="12" height="75" />
            <circle cx="386" cy="258" r="34" />
          </g>
          {/* 远处的房子 */}
          <g fill="#9ca3af">
            <rect x="500" y="270" width="90" height="70" />
            <polygon points="495,270 545,232 595,270" fill="#6b7280" />
          </g>
        </svg>

        {/* 前景层：主体始终清晰 */}
        <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" aria-hidden>
          <g>
            <ellipse cx="400" cy="430" rx="120" ry="18" fill="#000" opacity="0.18" />
            <circle cx="400" cy="238" r="40" fill="#f5d0a9" />
            <path d="M400 278 Q392 330 396 392 L404 392 Q408 330 400 278 Z" fill="#1d4ed8" />
            <path d="M400 292 Q350 320 336 360 L350 366 Q372 332 400 312 Z" fill="#1d4ed8" />
            <path d="M400 292 Q450 320 464 360 L450 366 Q428 332 400 312 Z" fill="#1d4ed8" />
            <path d="M382 392 L378 428 L392 428 L396 392 Z" fill="#111827" />
            <path d="M418 392 L422 428 L408 428 L404 392 Z" fill="#111827" />
            {/* 脸部高光，让清晰度更明显 */}
            <circle cx="386" cy="232" r="3" fill="#3f2a1d" />
            <circle cx="414" cy="232" r="3" fill="#3f2a1d" />
            <path d="M390 252 Q400 260 410 252" stroke="#b45309" strokeWidth="3" fill="none" />
          </g>
        </svg>

        {/* 参数角标 */}
        <div className="absolute left-3 top-3 rounded bg-black/65 px-2 py-1 font-mono text-xs text-white">
          f/{aperture}
        </div>
      </div>
    </DemoShell>
  );
}
