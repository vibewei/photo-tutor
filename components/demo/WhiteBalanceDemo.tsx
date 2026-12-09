"use client";

import { useState } from "react";
import { DemoShell, StopSlider } from "./DemoShell";

const TEMPERATURES = [2500, 3200, 4000, 5000, 5500, 6500, 7500, 9000];

const LABELS: Record<number, string> = {
  2500: "烛光 / 很暖的灯",
  3200: "白炽灯",
  4000: "荧光灯",
  5000: "清晨 / 傍晚",
  5500: "正午日光（标准）",
  6500: "阴天",
  7500: "晴天阴影处",
  9000: "很蓝的环境光",
};

export function WhiteBalanceDemo() {
  const [kelvin, setKelvin] = useState(5500);

  const warmer = kelvin < 5500;
  const strength = warmer
    ? ((5500 - kelvin) / 3000) * 0.6
    : ((kelvin - 5500) / 3500) * 0.6;

  return (
    <DemoShell
      title="拖动色温，看画面怎么变黄变蓝"
      hint="同一张白桌布，在不同光源下拍出来颜色完全不同。选不对白平衡，白色就不白。"
      controls={
        <StopSlider
          label="光源色温"
          value={kelvin}
          format={`${kelvin}K`}
          stops={TEMPERATURES}
          onChange={setKelvin}
        />
      }
      footer={
        Math.abs(kelvin - 5500) < 200
          ? "这是标准日光，白桌布是白的——白平衡设对了。"
          : warmer
            ? `现在是${LABELS[kelvin]}，画面偏黄。想还原白色，白平衡要选「白炽灯」。`
            : `现在是${LABELS[kelvin]}，画面偏蓝。想还原白色，白平衡要选「阴天」或「阴影」。`
      }
    >
      <div className="relative aspect-video w-full">
        <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full" aria-hidden>
          {/* 墙面 */}
          <rect width="800" height="300" fill="#e5e7eb" />
          {/* 窗户（提供光源暗示） */}
          <rect x="520" y="60" width="200" height="180" rx="6" fill="#bfdbfe" stroke="#9ca3af" strokeWidth="6" />
          <line x1="620" y1="60" x2="620" y2="240" stroke="#9ca3af" strokeWidth="6" />
          <line x1="520" y1="150" x2="720" y2="150" stroke="#9ca3af" strokeWidth="6" />
          {/* 桌面 */}
          <rect y="300" width="800" height="150" fill="#f9fafb" />
          <rect y="300" width="800" height="10" fill="#d1d5db" />
          {/* 白盘子 */}
          <ellipse cx="300" cy="352" rx="120" ry="26" fill="#ffffff" stroke="#d1d5db" strokeWidth="2" />
          <ellipse cx="300" cy="348" rx="86" ry="17" fill="#f3f4f6" />
          {/* 盘子里的食物 */}
          <ellipse cx="300" cy="344" rx="52" ry="12" fill="#fbbf24" />
          <circle cx="282" cy="340" r="9" fill="#dc2626" />
          <circle cx="312" cy="346" r="7" fill="#15803d" />
          {/* 白杯子 */}
          <rect x="470" y="286" width="54" height="62" rx="8" fill="#ffffff" stroke="#d1d5db" strokeWidth="2" />
          <path d="M524 300 q30 8 0 26" stroke="#d1d5db" strokeWidth="5" fill="none" />
          <ellipse cx="497" cy="288" rx="27" ry="7" fill="#e5e7eb" />
          {/* 白色餐巾 */}
          <rect x="580" y="330" width="150" height="70" rx="4" fill="#ffffff" stroke="#e5e7eb" strokeWidth="2" />
        </svg>

        {/* 色偏叠加层：暖 / 冷 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: warmer ? "#ff9d2e" : "#5b8bff",
            mixBlendMode: "multiply",
            opacity: strength,
            transition: "opacity 200ms ease-out, background-color 200ms ease-out",
          }}
        />

        <div className="absolute left-3 top-3 rounded bg-black/65 px-2 py-1 font-mono text-xs text-white">
          {kelvin}K · {LABELS[kelvin]}
        </div>
      </div>
    </DemoShell>
  );
}
