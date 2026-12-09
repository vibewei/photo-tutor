"use client";

import { useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene } from "./DemoScene";

const ISO_STOPS = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];

/** ISO 与噪点：拖到哪一档，颗粒就长到哪一层 */
export function IsoNoiseDemo() {
  const [index, setIndex] = useState(2);
  const iso = ISO_STOPS[index];
  const noise = Math.min(0.62, Math.max(0, Math.log2(iso / 100) / 8));

  return (
    <DemoShell
      title="拉高 ISO，噪点是怎么长出来的"
      hint="同一张脸，只改 ISO。注意暗部和头发里的颗粒。"
      controls={
        <div>
          <div className="mb-1 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">ISO</span>
            <span className="font-mono text-base font-semibold">{iso}</span>
          </div>
          <input
            type="range"
            min={0}
            max={ISO_STOPS.length - 1}
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
            className="w-full accent-primary"
          />
        </div>
      }
      footer={
        iso <= 400
          ? "低感画面干净，白天和开灯室内都应该停在这一档。"
          : iso <= 3200
            ? "颗粒开始出现，但缩图发朋友圈基本看不出来。"
            : "暗部已经明显发脏。要么补光，要么把快门放慢上三脚架。"
      }
    >
      <DemoScene visual={{ kind: "portrait", noise, blur: 2 }} />
    </DemoShell>
  );
}
