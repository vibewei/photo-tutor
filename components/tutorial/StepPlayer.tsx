"use client";

import { useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { DemoScene } from "./DemoScene";
import type { StepScript } from "@/lib/demo-scripts";

/** 分步演示：画面上有辅助线/高亮，下面的说明跟着走 */
export function StepPlayer({ script }: { script: StepScript }) {
  const [index, setIndex] = useState(0);
  const step = script.steps[index];
  const isLast = index === script.steps.length - 1;

  return (
    <DemoShell
      title={script.title}
      hint={script.hint}
      controls={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            disabled={index === 0}
            className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
          >
            上一步
          </button>
          <span className="font-mono text-sm text-muted-foreground">
            {index + 1} / {script.steps.length}
          </span>
          <button
            type="button"
            onClick={() => setIndex((value) => (isLast ? 0 : value + 1))}
            className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
          >
            {isLast ? "从头再看" : "下一步"}
          </button>
        </div>
      }
    >
      <div>
        <DemoScene visual={step.visual} />
        <div className="border-t bg-background/95 p-3">
          <div className="text-sm font-medium">
            {index + 1}. {step.title}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
        </div>
      </div>
    </DemoShell>
  );
}
