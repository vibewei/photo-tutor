"use client";

import { useId } from "react";
import type { DemoVisual } from "@/lib/demo-scripts";

/**
 * 一套矢量素材，靠参数模拟不同拍摄结果。
 * 背景虚化用 SVG 滤镜只作用于背景层，主体保持清晰。
 */
export function DemoScene({ visual }: { visual: DemoVisual }) {
  const uid = useId().replace(/:/g, "");
  const zoom = visual.zoom ?? 1;

  const filter = [
    visual.brightness && visual.brightness !== 1 ? `brightness(${visual.brightness})` : "",
    visual.contrast && visual.contrast !== 1 ? `contrast(${visual.contrast})` : "",
    visual.saturation && visual.saturation !== 1 ? `saturate(${visual.saturation})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
      <style>{`
        @keyframes tutorial-grid-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes tutorial-dash { to { stroke-dashoffset: -52 } }
        @keyframes tutorial-draw { to { stroke-dashoffset: 0 } }
        @keyframes tutorial-pulse { 0%, 100% { opacity: .65; transform: scale(.94) } 50% { opacity: 1; transform: scale(1.06) } }
        @keyframes tutorial-walk { from { transform: translateX(-18px) } to { transform: translateX(18px) } }
        .demo-thirds { animation: tutorial-grid-in .55s ease-out }
        .demo-frame { animation: tutorial-dash 1.2s linear infinite }
        .demo-arrow { stroke-dasharray: 700; stroke-dashoffset: 700; animation: tutorial-draw 1.1s ease-out forwards }
        .demo-highlight { transform-box: fill-box; transform-origin: center; animation: tutorial-pulse 1.6s ease-in-out infinite }
        .demo-walker { animation: tutorial-walk 3.2s ease-in-out infinite alternate }
        @media (prefers-reduced-motion: reduce) {
          .demo-thirds, .demo-frame, .demo-arrow, .demo-highlight, .demo-walker { animation: none }
          .demo-arrow { stroke-dashoffset: 0 }
        }
      `}</style>
      <svg
        viewBox="0 0 800 450"
        className="h-full w-full"
        style={{ filter: filter || undefined, transition: "filter 240ms ease-out" }}
        aria-hidden
      >
        <defs>
          <filter id={`${uid}-bgblur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={visual.blur ?? 0} />
          </filter>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="60%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0a868" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={`${uid}-night`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>

        <g
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "400px 225px",
            transition: "transform 500ms ease-out",
          }}
        >
        {renderScene(visual.kind, uid, visual.highlight)}
        {visual.polarizer && (
          <>
            <rect width="800" height="450" fill="#1e5fbf" opacity="0.16" />
            <rect width="800" height="180" fill="#1d4ed8" opacity="0.18" />
          </>
        )}
        {visual.warmth !== undefined && visual.warmth !== 0 && (
          <rect
            width="800"
            height="450"
            fill={visual.warmth > 0 ? "#ff8a3d" : "#3b82f6"}
            opacity={Math.abs(visual.warmth) * 0.34}
          />
        )}

        {visual.thirds && (
          <g className="demo-thirds">
            <g stroke="#0f172a" strokeWidth="5" opacity="0.35">
              <line x1="266.7" y1="0" x2="266.7" y2="450" />
              <line x1="533.3" y1="0" x2="533.3" y2="450" />
              <line x1="0" y1="150" x2="800" y2="150" />
              <line x1="0" y1="300" x2="800" y2="300" />
            </g>
            <g stroke="#ffffff" strokeWidth="2.5" opacity="0.95">
              <line x1="266.7" y1="0" x2="266.7" y2="450" />
              <line x1="533.3" y1="0" x2="533.3" y2="450" />
              <line x1="0" y1="150" x2="800" y2="150" />
              <line x1="0" y1="300" x2="800" y2="300" />
            </g>
          </g>
        )}
        {visual.frame && (
          <rect
            className="demo-frame"
            x="60"
            y="45"
            width="680"
            height="360"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeDasharray="14 12"
            opacity="0.8"
          />
        )}
        {visual.arrow && (
          <g stroke="#fbbf24" strokeWidth="6" fill="none" opacity="0.9">
            <path className="demo-arrow" d="M40 430 Q 220 400 330 300 T 430 220" />
            <path d="M400 210 L 445 200 L 425 240 Z" fill="#fbbf24" stroke="none" />
          </g>
        )}
        {visual.kind === "camera" && visual.highlight !== undefined && renderHighlight(visual)}
        </g>
      </svg>

      {visual.noise !== undefined && visual.noise > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <filter id={`${uid}-noise`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${uid}-noise)`} opacity={visual.noise * 0.5} />
        </svg>
      )}
    </div>
  );
}

function renderScene(kind: DemoVisual["kind"], uid: string, highlight?: number) {
  switch (kind) {
    case "portrait":
      return <PortraitScene uid={uid} />;
    case "landscape":
      return <LandscapeScene uid={uid} />;
    case "street":
      return <StreetScene uid={uid} />;
    case "camera":
      return <CameraScene />;
    case "menu":
      return <MenuScene highlight={highlight} />;
  }
}

function PortraitScene({ uid }: { uid: string }) {
  return (
    <>
      {/* 背景层：会虚化 */}
      <g filter={`url(#${uid}-bgblur)`}>
        <rect width="800" height="450" fill={`url(#${uid}-sky)`} />
        <circle cx="640" cy="120" r="90" fill="#fff7d6" opacity="0.7" />
        <rect y="320" width="800" height="130" fill={`url(#${uid}-sea)`} />
        <g fill="#1e293b" opacity="0.55">
          <ellipse cx="120" cy="150" rx="110" ry="26" />
          <ellipse cx="700" cy="200" rx="120" ry="28" />
        </g>
        <g fill="#14532d" opacity="0.8">
          <rect x="58" y="250" width="14" height="120" />
          <circle cx="65" cy="238" r="42" />
          <rect x="714" y="260" width="14" height="110" />
          <circle cx="721" cy="248" r="38" />
        </g>
      </g>
      {/* 主体：始终清晰 */}
      <g>
        <ellipse cx="400" cy="428" rx="120" ry="16" fill="#000" opacity="0.22" />
        <circle cx="400" cy="176" r="58" fill="#f0c9a4" />
        <path d="M342 168 Q 352 96 400 96 Q 448 96 458 168 Q 430 140 400 138 Q 370 140 342 168 Z" fill="#2f241d" />
        <path d="M400 234 Q 330 258 318 360 L 330 450 L 470 450 L 482 360 Q 470 258 400 234 Z" fill="#b91c1c" />
        <circle cx="380" cy="172" r="5" fill="#3f2a1d" />
        <circle cx="420" cy="172" r="5" fill="#3f2a1d" />
        <path d="M386 198 Q 400 208 414 198" stroke="#a16207" strokeWidth="4" fill="none" />
        <path d="M318 360 Q 268 392 250 440 L 272 450 Q 292 408 330 384 Z" fill="#b91c1c" />
        <path d="M482 360 Q 532 392 550 440 L 528 450 Q 508 408 470 384 Z" fill="#b91c1c" />
      </g>
    </>
  );
}

function LandscapeScene({ uid }: { uid: string }) {
  return (
    <>
      <rect width="800" height="450" fill={`url(#${uid}-sky)`} />
      <circle cx="600" cy="110" r="38" fill="#fff1b8" />
      <circle cx="600" cy="110" r="72" fill="#fff1b8" opacity="0.25" />
      <g fill="#ffffff" opacity="0.45">
        <ellipse cx="160" cy="86" rx="100" ry="18" />
        <ellipse cx="280" cy="106" rx="76" ry="13" />
      </g>
      {/* 远山 */}
      <path d="M0 250 L80 176 L150 226 L236 152 L320 240 L410 180 L500 246 L586 168 L670 232 L750 180 L800 220 L800 300 L0 300 Z" fill="#64748b" />
      <path d="M0 290 L110 224 L200 280 L300 220 L400 288 L500 228 L610 290 L720 236 L800 276 L800 340 L0 340 Z" fill="#475569" />
      {/* 湖面 */}
      <rect y="300" width="800" height="80" fill={`url(#${uid}-sea)`} />
      <g stroke="#fde68a" strokeWidth="3" opacity="0.6">
        <line x1="560" y1="314" x2="620" y2="314" />
        <line x1="576" y1="330" x2="644" y2="330" />
        <line x1="540" y1="348" x2="600" y2="348" />
      </g>
      {/* 中景小屋 */}
      <g>
        <rect x="372" y="248" width="56" height="36" fill="#92400e" />
        <polygon points="364,248 400,222 436,248" fill="#78350f" />
        <rect x="392" y="264" width="12" height="20" fill="#451a03" />
      </g>
      {/* 前景草叶 */}
      <g>
        <path d="M0 380 Q 200 356 400 376 T 800 362 L800 450 L0 450 Z" fill="#14532d" />
        <g stroke="#4d7c0f" strokeWidth="3">
          <line x1="60" y1="450" x2="48" y2="386" />
          <line x1="80" y1="450" x2="86" y2="392" />
          <line x1="700" y1="450" x2="690" y2="384" />
          <line x1="726" y1="450" x2="738" y2="392" />
        </g>
      </g>
    </>
  );
}

function StreetScene({ uid }: { uid: string }) {
  return (
    <>
      <rect width="800" height="450" fill={`url(#${uid}-night)`} />
      <g fill="#111827">
        <rect x="0" y="90" width="210" height="360" />
        <rect x="590" y="60" width="210" height="390" />
      </g>
      <g fill="#fbbf24">
        {Array.from({ length: 12 }).map((_, index) => (
          <rect
            key={index}
            x={24 + (index % 3) * 56}
            y={120 + Math.floor(index / 3) * 48}
            width="26"
            height="18"
            opacity={index % 4 === 0 ? 0.4 : 0.95}
          />
        ))}
        {Array.from({ length: 12 }).map((_, index) => (
          <rect
            key={`r${index}`}
            x={614 + (index % 3) * 58}
            y={96 + Math.floor(index / 3) * 50}
            width="26"
            height="18"
            fill="#67e8f9"
            opacity={index % 3 === 0 ? 0.4 : 0.9}
          />
        ))}
      </g>
      <circle cx="300" cy="150" r="80" fill="#fde68a" opacity="0.25" />
      <circle cx="300" cy="150" r="14" fill="#fff7cc" />
      <rect x="296" y="150" width="7" height="230" fill="#374151" />
      <rect y="350" width="800" height="100" fill="#1f2937" />
      <g opacity="0.4">
        <rect x="270" y="380" width="70" height="7" rx="3" fill="#fde68a" />
        <rect x="288" y="404" width="44" height="6" rx="3" fill="#fde68a" />
        <rect x="620" y="398" width="80" height="7" rx="3" fill="#67e8f9" />
      </g>
      <g fill="#0b1120" className="demo-walker">
        <circle cx="420" cy="270" r="17" />
        <path d="M402 450 L406 306 Q420 288 434 306 L438 450 Z" />
        <path d="M410 314 Q392 338 386 376 L396 380 Q404 348 418 332 Z" />
        <path d="M430 314 Q450 338 456 376 L446 380 Q438 348 422 332 Z" />
      </g>
    </>
  );
}

const CAMERA_BUTTONS = [
  { n: 1, x: 400, y: 396, label: "电池/卡" },
  { n: 2, x: 400, y: 240, label: "镜头" },
  { n: 3, x: 520, y: 185, label: "i 键" },
  { n: 4, x: 520, y: 140, label: "播放" },
  { n: 5, x: 520, y: 275, label: "多选择器" },
  { n: 6, x: 520, y: 320, label: "放大" },
  { n: 7, x: 520, y: 230, label: "MENU" },
  { n: 8, x: 520, y: 95, label: "快门" },
];

function CameraScene() {
  return (
    <>
      <rect width="800" height="450" fill="#0f172a" />
      <rect x="200" y="70" width="380" height="330" rx="26" fill="#1e293b" stroke="#475569" strokeWidth="3" />
      <rect x="210" y="60" width="120" height="24" rx="8" fill="#334155" />
      {/* 手柄 */}
      <rect x="200" y="90" width="70" height="290" rx="22" fill="#334155" />
      {/* 镜头 */}
      <circle cx="400" cy="240" r="96" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
      <circle cx="400" cy="240" r="76" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="400" cy="240" r="54" fill="#0b1220" />
      <circle cx="382" cy="222" r="14" fill="#38bdf8" opacity="0.4" />
      {/* 白点 */}
      <circle cx="330" cy="120" r="7" fill="#f8fafc" />
      {CAMERA_BUTTONS.map((button) => (
        <g key={button.n}>
          <circle cx={button.x} cy={button.y} r="15" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <text x={button.x} y={button.y + 5} textAnchor="middle" fontSize="15" fill="#e2e8f0">
            {button.n}
          </text>
        </g>
      ))}
    </>
  );
}

const MENU_ROWS = ["图像品质", "自动对焦区域", "测光模式", "格式化存储卡", "白平衡", "视频帧率"];

function MenuScene({ highlight }: { highlight?: number }) {
  return (
    <>
      <rect width="800" height="450" fill="#0f172a" />
      <rect x="170" y="30" width="460" height="390" rx="18" fill="#111827" stroke="#475569" strokeWidth="3" />
      <rect x="190" y="52" width="420" height="34" rx="8" fill="#1e293b" />
      <text x="205" y="75" fontSize="18" fill="#94a3b8">拍摄菜单</text>
      {MENU_ROWS.map((row, index) => {
        const active = highlight === index + 1;
        return (
          <g key={row}>
            <rect
              x="190"
              y={100 + index * 50}
              width="420"
              height="38"
              rx="8"
              fill={active ? "#7c2d12" : index % 2 === 0 ? "#1e293b" : "#172033"}
              stroke={active ? "#f97316" : "none"}
              strokeWidth="2"
            />
            <text x="210" y={100 + index * 50 + 25} fontSize="17" fill={active ? "#ffedd5" : "#e2e8f0"}>
              {index + 1}. {row}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** 可手操目标的命中区域，坐标均为画面百分比 */
export interface DemoHotspot {
  x: number;
  y: number;
  width: number;
  height: number;
  shape: "circle" | "row";
  label: string;
}

/** 相机和菜单步骤要求点中真实目标，而不是点画面任意位置就翻页 */
export function getDemoHotspot(visual: DemoVisual): DemoHotspot | null {
  if (!visual.hotspot || visual.highlight === undefined) return null;

  if (visual.kind === "camera") {
    const button = CAMERA_BUTTONS.find((item) => item.n === visual.highlight);
    if (!button) return null;
    return {
      x: (button.x / 800) * 100,
      y: (button.y / 450) * 100,
      width: 0,
      height: 0,
      shape: "circle",
      label: `点击${button.label}`,
    };
  }

  if (visual.kind === "menu" && visual.highlight >= 1 && visual.highlight <= MENU_ROWS.length) {
    return {
      x: (190 / 800) * 100,
      y: ((100 + (visual.highlight - 1) * 50) / 450) * 100,
      width: (420 / 800) * 100,
      height: (38 / 450) * 100,
      shape: "row",
      label: `点击${MENU_ROWS[visual.highlight - 1]}`,
    };
  }

  return null;
}

/** 相机图上的高亮圈，其余画面类型不显示 */
function renderHighlight(visual: DemoVisual) {
  const button = CAMERA_BUTTONS.find((item) => item.n === visual.highlight);
  if (!button) return null;
  return (
    <g className="demo-highlight">
      <circle cx={button.x} cy={button.y} r="26" fill="none" stroke="#f97316" strokeWidth="4" />
      <circle cx={button.x} cy={button.y} r="34" fill="none" stroke="#f97316" strokeWidth="1.5" opacity="0.5" />
      <rect x={button.x - 40} y={button.y + 38} width="80" height="22" rx="6" fill="#f97316" />
      <text x={button.x} y={button.y + 54} textAnchor="middle" fontSize="13" fill="#0b1120">
        {button.label}
      </text>
    </g>
  );
}
