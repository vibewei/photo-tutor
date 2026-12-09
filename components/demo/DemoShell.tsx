"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** 互动演示的统一外壳：标题 + 说明 + 画面 + 控件 */
export function DemoShell({
  title,
  hint,
  children,
  controls,
  footer,
}: {
  title: string;
  hint: string;
  children: ReactNode;
  controls: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="my-8 overflow-hidden border-dashed">
      <CardHeader className="bg-muted/40 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="inline-flex h-5 items-center rounded bg-primary px-1.5 text-[11px] font-medium text-primary-foreground">
            动手试
          </span>
          {title}
        </CardTitle>
        <CardDescription>{hint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="overflow-hidden rounded-lg border bg-black/5">{children}</div>
        <div className="space-y-3">{controls}</div>
        {footer && <p className="text-xs text-muted-foreground">{footer}</p>}
      </CardContent>
    </Card>
  );
}

/** 找最接近的档位下标，避免浮点数相等比较失效 */
function nearestIndex(stops: number[], value: number) {
  let best = 0;
  for (let i = 1; i < stops.length; i += 1) {
    if (Math.abs(stops[i] - value) < Math.abs(stops[best] - value)) best = i;
  }
  return best;
}

/** 档位滑块：只能停在给定档位上，和真实相机一致 */
export function StopSlider({
  label,
  value,
  format,
  stops,
  onChange,
}: {
  label: string;
  value: number;
  format: string;
  stops: number[];
  onChange: (value: number) => void;
}) {
  const index = nearestIndex(stops, value);

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-base font-semibold">{format}</span>
      </div>
      <input
        type="range"
        min={0}
        max={stops.length - 1}
        step={1}
        value={index}
        onChange={(event) => onChange(stops[Number(event.target.value)])}
        className="w-full accent-primary"
      />
    </div>
  );
}
