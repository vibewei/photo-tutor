"use client";

import { useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene } from "./DemoScene";
import type { CompareScript } from "@/lib/demo-scripts";

/** 左右对比：拖动分割线，一眼看出差别 */
export function CompareSlider({ script }: { script: CompareScript }) {
  const [position, setPosition] = useState(50);

  return (
    <DemoShell
      title={script.title}
      hint={script.hint}
      controls={
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="w-full accent-primary"
          aria-label="对比分割位置"
        />
      }
      footer={script.takeaway}
    >
      <div className="relative">
        <DemoScene visual={script.left} />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <DemoScene visual={script.right} />
        </div>

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow"
          style={{ left: `${position}%` }}
        />

        <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/65 px-2 py-1 text-[11px] text-white">
          {script.leftLabel}
        </span>
        <span className="pointer-events-none absolute right-2 top-2 rounded bg-black/65 px-2 py-1 text-[11px] text-white">
          {script.rightLabel}
        </span>
      </div>
    </DemoShell>
  );
}
