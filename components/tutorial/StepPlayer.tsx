"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene } from "./DemoScene";
import type { StepScript } from "@/lib/demo-scripts";

const AUTO_PLAY_MS = 4000;
const DRAG_THRESHOLD = 45;

/** 可播放、可点击、可拖动的分步动画，不再只能点「下一步」 */
export function StepPlayer({ script }: { script: StepScript }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const pointerStart = useRef<number | null>(null);
  const step = script.steps[index];
  const isLast = index === script.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value === script.steps.length - 1 ? 0 : value + 1));
    }, AUTO_PLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, playing, script.steps.length]);

  function goTo(nextIndex: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(script.steps.length - 1, nextIndex)));
  }

  function next() {
    setPlaying(false);
    setIndex((value) => (value === script.steps.length - 1 ? 0 : value + 1));
  }

  function previous() {
    goTo(index - 1);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStart.current = event.clientX;
    setDragging(true);
    setPlaying(false);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current === null) return;
    setDragX(event.clientX - pointerStart.current);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current === null) return;
    const distance = event.clientX - pointerStart.current;
    pointerStart.current = null;
    setDragging(false);
    setDragX(0);

    if (distance <= -DRAG_THRESHOLD) next();
    else if (distance >= DRAG_THRESHOLD) previous();
    else if (Math.abs(distance) < 8) next();
  }

  function cancelDrag() {
    pointerStart.current = null;
    setDragging(false);
    setDragX(0);
  }

  return (
    <DemoShell
      title={script.title}
      hint={script.hint}
      controls={
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={previous}
              disabled={index === 0}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              上一步
            </button>
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm"
              aria-label={playing ? "暂停动画" : "播放动画"}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? "暂停" : "播放"}
            </button>
            <button
              type="button"
              onClick={next}
              className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
            >
              {isLast ? "从头再看" : "下一步"}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2" aria-label="选择动画步骤">
            {script.steps.map((item, stepIndex) => (
              <button
                key={item.title}
                type="button"
                title={item.title}
                aria-label={`第 ${stepIndex + 1} 步：${item.title}`}
                aria-current={stepIndex === index ? "step" : undefined}
                onClick={() => goTo(stepIndex)}
                className={`h-2.5 rounded-full transition-all ${
                  stepIndex === index ? "w-7 bg-primary" : "w-2.5 bg-muted-foreground/30 hover:bg-primary/60"
                }`}
              />
            ))}
          </div>
        </div>
      }
      footer="点一下画面继续，或在画面上左右拖动切换；拖动画面的操作会暂停自动播放。"
    >
      <style>{`
        @keyframes tutorial-progress { from { width: 0 } to { width: 100% } }
        @keyframes tutorial-caption-in { from { opacity: 0; transform: translateY(5px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>

      <div>
        <div
          role="group"
          tabIndex={0}
          aria-label="互动动画：点击继续，左右方向键或左右拖动切换步骤"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={cancelDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") next();
            if (event.key === "ArrowLeft") previous();
          }}
          className="relative cursor-grab touch-pan-y select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
        >
          <div
            style={{
              transform: `translateX(${dragX * 0.22}px)`,
              transition: dragging ? "none" : "transform 200ms ease-out",
            }}
          >
            <DemoScene key={step.visual.kind} visual={step.visual} />
          </div>

          <div className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] text-white">
            {playing ? "正在播放" : "手动体验"} · 点画面 / 左右拖动
          </div>

          {playing && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/25">
              <div
                key={index}
                className="h-full bg-primary"
                style={{ animation: `tutorial-progress ${AUTO_PLAY_MS}ms linear forwards` }}
              />
            </div>
          )}
        </div>

        <div
          key={index}
          aria-live="polite"
          className="border-t bg-background/95 p-3"
          style={{ animation: "tutorial-caption-in 240ms ease-out" }}
        >
          <div className="text-sm font-medium">
            {index + 1}. {step.title}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
        </div>
      </div>
    </DemoShell>
  );
}
