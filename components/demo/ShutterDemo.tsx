"use client";

import { useState } from "react";
import { DemoShell, StopSlider } from "./DemoShell";

const SHUTTERS = [1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8];

function formatShutter(seconds: number) {
  return `1/${Math.round(1 / seconds)}s`;
}

/** 快门越慢，运动物体留下的拖影越长 */
function trailConfig(seconds: number) {
  const ratio = seconds / (1 / 125);
  const count = Math.min(9, Math.max(0, Math.round(ratio * 3)));
  const delay = 0.02 + ratio * 0.055;
  return { count, delay };
}

export function ShutterDemo() {
  const [shutter, setShutter] = useState(1 / 500);
  const { count, delay } = trailConfig(shutter);

  return (
    <DemoShell
      title="拖动快门，看运动物体的拖影"
      hint="小球一直在跑，只有快门速度在变。快 → 冻住，慢 → 拉出尾巴。"
      controls={
        <StopSlider
          label="快门速度"
          value={shutter}
          format={formatShutter(shutter)}
          stops={SHUTTERS}
          onChange={setShutter}
        />
      }
      footer={
        count === 0
          ? "高速快门把瞬间冻住了，小球边缘干净利落。"
          : count < 4
            ? "轻微拖影：看得出运动方向，但主体还清楚。"
            : "明显拖影：拍跑步、骑车时画面会糊成一片，这就是要提到 1/500s 以上的原因。"
      }
    >
      <style>{`
        @keyframes demo-run {
          0% { transform: translateX(-22%); }
          100% { transform: translateX(22%); }
        }
      `}</style>
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-b from-sky-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
        {/* 地面 */}
        <div className="absolute bottom-0 h-10 w-full bg-emerald-700/70" />
        {/* 参照物：静止的栏杆 */}
        <div className="absolute bottom-10 left-1/2 h-24 w-1 -translate-x-1/2 bg-slate-400/60" />
        <div className="absolute bottom-24 left-1/2 h-1 w-16 -translate-x-1/2 bg-slate-400/60" />

        {/* 拖影层 */}
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="absolute top-1/2 h-8 w-8 rounded-full bg-orange-500"
            style={{
              left: "50%",
              marginTop: "-16px",
              opacity: 0.5 / (index + 1),
              filter: `blur(${1 + index * 0.6}px)`,
              animation: `demo-run 2.2s ease-in-out infinite alternate`,
              animationDelay: `${-delay * (index + 1)}s`,
            }}
          />
        ))}

        {/* 主体 */}
        <div
          className="absolute top-1/2 h-8 w-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg"
          style={{
            left: "50%",
            marginTop: "-16px",
            animation: `demo-run 2.2s ease-in-out infinite alternate`,
          }}
        />

        <div className="absolute left-3 top-3 rounded bg-black/65 px-2 py-1 font-mono text-xs text-white">
          {formatShutter(shutter)}
        </div>
      </div>
    </DemoShell>
  );
}
