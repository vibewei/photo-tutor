"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene } from "./DemoScene";
import type { CompareScript } from "@/lib/demo-scripts";

/** 左右对比：直接拖动照片里的分割线，也支持滑块与键盘微调 */
export function CompareSlider({ script }: { script: CompareScript }) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  function updatePosition(clientX: number) {
    const bounds = trackRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const next = ((clientX - bounds.left) / bounds.width) * 100;
    setPosition(Math.max(0, Math.min(100, next)));
    setInteracted(true);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updatePosition(event.clientX);
  }

  function onPointerUp() {
    setDragging(false);
  }

  return (
    <DemoShell
      title={script.title}
      hint={script.hint}
      controls={
        <div>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => {
              setPosition(Number(event.target.value));
              setInteracted(true);
            }}
            className="w-full accent-primary"
            aria-label="对比分割位置"
          />
          <p className="mt-1 text-center text-[11px] text-muted-foreground">
            直接拖动照片里的手柄；选中手柄后，也可以用左右方向键微调
          </p>
        </div>
      }
      footer={script.takeaway}
    >
      <style>{`
        @keyframes compare-handle-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgb(255 255 255 / .55) }
          50% { box-shadow: 0 0 0 9px rgb(255 255 255 / 0) }
        }
      `}</style>
      <div
        ref={trackRef}
        className={`relative touch-pan-y select-none overflow-hidden ${
          dragging ? "cursor-grabbing" : "cursor-ew-resize"
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => {
          if (dragging) updatePosition(event.clientX);
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <DemoScene visual={script.left} />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <DemoScene visual={script.right} />
        </div>

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-lg"
          style={{ left: `${position}%` }}
        />

        <div
          role="slider"
          tabIndex={0}
          aria-label="拖动对比分割线"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`分割线位于 ${Math.round(position)}%，右侧显示${script.rightLabel}`}
          onKeyDown={(event) => {
            let next = position;
            if (event.key === "ArrowLeft") next -= 2;
            else if (event.key === "ArrowRight") next += 2;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = 100;
            else return;
            event.preventDefault();
            setInteracted(true);
            setPosition(Math.max(0, Math.min(100, next)));
          }}
          className="absolute top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-black/55 text-white shadow-xl outline-none backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-primary"
          style={{
            left: `${position}%`,
            animation: interacted ? undefined : "compare-handle-pulse 1.6s ease-in-out infinite",
          }}
        >
          <ChevronsLeftRight className="h-6 w-6" />
        </div>

        {!interacted && (
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-[11px] text-white">
            按住手柄，左右拖一拖
          </span>
        )}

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
