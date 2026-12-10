"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, Check, MousePointer2, Pause, Play } from "lucide-react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene, getDemoHotspot } from "./DemoScene";
import type { StepScript } from "@/lib/demo-scripts";

const AUTO_PLAY_MS = 4000;
const DRAG_THRESHOLD = 45;

/** 可播放、可点击、可拖动的分步动画，不再只能点「下一步」 */
export function StepPlayer({ script }: { script: StepScript }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "success" | "miss">("idle");
  const [tap, setTap] = useState<{ x: number; y: number; id: number } | null>(null);
  const pointerStart = useRef<number | null>(null);
  const successTimer = useRef<number | null>(null);
  const navigationVersion = useRef(0);
  const step = script.steps[index];
  const hotspot = getDemoHotspot(step.visual);
  const requiresAction = hotspot !== null;
  const isLast = index === script.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const version = navigationVersion.current;
    const timer = window.setTimeout(() => {
      if (navigationVersion.current !== version) return;
      setIndex((value) => (value === script.steps.length - 1 ? 0 : value + 1));
    }, AUTO_PLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, playing, script.steps.length]);

  useEffect(() => {
    setFeedback("idle");
    if (requiresAction) setPlaying(false);
  }, [index, requiresAction]);

  useEffect(() => {
    if (feedback !== "miss") return;
    const timer = window.setTimeout(() => setFeedback("idle"), 900);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => () => {
    if (successTimer.current !== null) window.clearTimeout(successTimer.current);
  }, []);

  /** 手动导航后，旧的定时回调即使已进入队列也不能再改步骤 */
  function cancelTransitions() {
    navigationVersion.current += 1;
    if (successTimer.current !== null) window.clearTimeout(successTimer.current);
    successTimer.current = null;
    setFeedback("idle");
    setPlaying(false);
  }

  function goTo(nextIndex: number) {
    cancelTransitions();
    setIndex(Math.max(0, Math.min(script.steps.length - 1, nextIndex)));
  }

  function next() {
    cancelTransitions();
    setIndex((value) => (value === script.steps.length - 1 ? 0 : value + 1));
  }

  function previous() {
    cancelTransitions();
    setIndex((value) => Math.max(0, value - 1));
  }

  function completeHotspot() {
    cancelTransitions();
    const version = navigationVersion.current;
    setFeedback("success");
    successTimer.current = window.setTimeout(() => {
      if (navigationVersion.current !== version) return;
      const nextIndex = isLast ? 0 : index + 1;
      setIndex(nextIndex);
      setFeedback("idle");
      setPlaying(getDemoHotspot(script.steps[nextIndex].visual) === null);
      successTimer.current = null;
    }, 700);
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

    if (distance <= -DRAG_THRESHOLD) {
      next();
      return;
    }
    if (distance >= DRAG_THRESHOLD) {
      previous();
      return;
    }
    if (Math.abs(distance) >= 8) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    setTap({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      id: performance.now(),
    });

    if (requiresAction) setFeedback("miss");
    else next();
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
              aria-label="返回上一步"
              className="flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              返回上一步
            </button>
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              disabled={requiresAction}
              title={requiresAction ? "先完成画面里的操作，也可以用下一步跳过" : undefined}
              className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
              aria-label={playing ? "暂停动画" : "播放动画"}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {requiresAction ? "先点图" : playing ? "暂停" : "播放"}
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
      footer={
        requiresAction
          ? "轮到你了：点击画面里橙色高亮的按键或菜单项；点错会有提示，也可以直接点下一步跳过。"
          : "点一下画面继续，或在画面上左右拖动切换；拖动画面的操作会暂停自动播放。"
      }
    >
      <style>{`
        @keyframes tutorial-progress { from { width: 0 } to { width: 100% } }
        @keyframes tutorial-caption-in { from { opacity: 0; transform: translateY(5px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes tutorial-ripple { from { opacity: .8; transform: translate(-50%, -50%) scale(.3) } to { opacity: 0; transform: translate(-50%, -50%) scale(2.2) } }
        @keyframes tutorial-shake { 0%, 100% { transform: translateX(0) } 30% { transform: translateX(-5px) } 70% { transform: translateX(5px) } }
        @keyframes tutorial-hotspot { 0%, 100% { box-shadow: 0 0 0 0 rgb(251 146 60 / .55) } 50% { box-shadow: 0 0 0 8px rgb(251 146 60 / 0) } }
        @keyframes tutorial-success { from { opacity: 0; transform: translate(-50%, -50%) scale(.7) } to { opacity: 1; transform: translate(-50%, -50%) scale(1) } }
      `}</style>

      <div>
        <div
          role="group"
          tabIndex={0}
          aria-label={requiresAction ? `互动操作：${hotspot.label}` : "互动动画：点击继续，左右方向键或左右拖动切换步骤"}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={cancelDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") next();
            if (event.key === "ArrowLeft") previous();
          }}
          className="relative cursor-grab touch-pan-y select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
          style={{ animation: feedback === "miss" ? "tutorial-shake 280ms ease-out" : undefined }}
        >
          <div
            style={{
              transform: `translateX(${dragX * 0.22}px)`,
              transition: dragging ? "none" : "transform 200ms ease-out",
            }}
          >
            <DemoScene key={step.visual.kind} visual={step.visual} />
          </div>

          {hotspot && feedback !== "success" && (
            <button
              type="button"
              aria-label={hotspot.label}
              onPointerDown={(event) => event.stopPropagation()}
              onPointerUp={(event) => event.stopPropagation()}
              onClick={completeHotspot}
              className={`absolute z-10 cursor-pointer border-2 border-orange-300 bg-orange-400/10 ${
                hotspot.shape === "circle" ? "-translate-x-1/2 -translate-y-1/2 rounded-full" : "rounded-md"
              }`}
              style={{
                left: `${hotspot.x}%`,
                top: `${hotspot.y}%`,
                width: hotspot.shape === "circle" ? "48px" : `${hotspot.width}%`,
                height: hotspot.shape === "circle" ? "48px" : `${hotspot.height}%`,
                animation: "tutorial-hotspot 1.5s ease-in-out infinite",
              }}
            >
              <span className="absolute -top-7 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-orange-500 px-2 py-1 text-[10px] font-medium text-white shadow-lg">
                <MousePointer2 className="h-3 w-3" />
                点这里
              </span>
            </button>
          )}

          {tap && (
            <span
              key={tap.id}
              className="pointer-events-none absolute z-20 h-12 w-12 rounded-full border-2 border-white/90"
              style={{
                left: tap.x,
                top: tap.y,
                animation: "tutorial-ripple 450ms ease-out forwards",
              }}
            />
          )}

          {feedback === "success" && (
            <div
              role="status"
              className="absolute left-1/2 top-1/2 z-30 flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-xl"
              style={{ animation: "tutorial-success 180ms ease-out" }}
            >
              <Check className="h-5 w-5" />
              操作正确！
            </div>
          )}

          {feedback === "miss" && (
            <div role="status" className="pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/85 px-3 py-1.5 text-xs text-white">
              还差一点点，请点橙色高亮位置
            </div>
          )}

          <div className="pointer-events-none absolute left-2 top-2 z-20 rounded-full bg-black/65 px-2.5 py-1 text-[11px] text-white">
            {requiresAction ? "轮到你了 · 点橙色位置" : playing ? "正在播放" : "手动体验"}
            {!requiresAction && " · 点画面 / 左右拖动"}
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
