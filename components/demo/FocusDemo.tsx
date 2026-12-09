"use client";

import { useState } from "react";
import { DemoShell } from "./DemoShell";

const TARGETS = [
  { key: "far", label: "远处山峰", hint: "对焦框落在最远处" },
  { key: "mid", label: "中间的人", hint: "对焦框落在人物脸上" },
  { key: "near", label: "近处的花", hint: "对焦框落在最前面的花上" },
];

/** 对焦层索引：0=远景，1=中景，2=前景 */
const FOCUS_INDEX: Record<string, number> = { far: 0, mid: 1, near: 2 };

/** 离对焦层越远，越模糊 */
function blurFor(layer: number, focusLayer: number) {
  return Math.abs(layer - focusLayer) * 5;
}

export function FocusDemo() {
  const [target, setTarget] = useState("mid");
  const focusLayer = FOCUS_INDEX[target];

  const layerStyle = (layer: number) => ({
    filter: `blur(${blurFor(layer, focusLayer)}px)`,
    transition: "filter 300ms ease-out",
  });

  return (
    <DemoShell
      title="换一个对焦点，看清的东西就换了一层"
      hint="点下面的按钮切换对焦位置。只有对上焦的那一层是清楚的。"
      controls={
        <div className="flex flex-wrap gap-2">
          {TARGETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTarget(item.key)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                target === item.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
      footer={TARGETS.find((item) => item.key === target)?.hint}
    >
      <div className="relative aspect-video w-full">
        {/* 远景 */}
        <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" style={layerStyle(0)} aria-hidden>
          <rect width="800" height="450" fill="#bfdbfe" />
          <circle cx="650" cy="90" r="46" fill="#fde68a" />
          <polygon points="0,300 160,140 320,300" fill="#64748b" />
          <polygon points="220,300 400,110 580,300" fill="#475569" />
          <polygon points="500,300 680,150 800,300" fill="#64748b" />
          <polygon points="330,190 400,110 470,190" fill="#f8fafc" />
          <rect y="300" width="800" height="150" fill="#65a30d" />
        </svg>

        {/* 中景：人物 */}
        <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" style={layerStyle(1)} aria-hidden>
          <ellipse cx="400" cy="400" rx="70" ry="12" fill="#000" opacity="0.2" />
          <circle cx="400" cy="250" r="38" fill="#f5d0a9" />
          <circle cx="388" cy="244" r="3.5" fill="#3f2a1d" />
          <circle cx="412" cy="244" r="3.5" fill="#3f2a1d" />
          <path d="M390 264 Q400 272 410 264" stroke="#b45309" strokeWidth="3" fill="none" />
          <path d="M400 288 Q372 306 360 372 L440 372 Q428 306 400 288 Z" fill="#be123c" />
        </svg>

        {/* 前景：花 */}
        <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" style={layerStyle(2)} aria-hidden>
          <g>
            <path d="M120 450 Q130 390 118 340" stroke="#15803d" strokeWidth="7" fill="none" />
            <circle cx="118" cy="326" r="26" fill="#f472b6" />
            <circle cx="118" cy="326" r="11" fill="#fde047" />
            <path d="M210 450 Q200 400 214 360" stroke="#15803d" strokeWidth="6" fill="none" />
            <circle cx="214" cy="348" r="20" fill="#fb7185" />
            <circle cx="214" cy="348" r="8" fill="#fde047" />
          </g>
        </svg>

        {/* 对焦框 */}
        {target === "far" && (
          <div className="absolute left-[46%] top-[36%] h-16 w-16 rounded border-2 border-emerald-400" />
        )}
        {target === "mid" && (
          <div className="absolute left-[46%] top-[50%] h-16 w-16 rounded border-2 border-emerald-400" />
        )}
        {target === "near" && (
          <div className="absolute left-[11%] top-[68%] h-16 w-16 rounded border-2 border-emerald-400" />
        )}

        <div className="absolute left-3 top-3 rounded bg-black/65 px-2 py-1 font-mono text-xs text-white">
          对焦：{TARGETS.find((item) => item.key === target)?.label}
        </div>
      </div>
    </DemoShell>
  );
}
