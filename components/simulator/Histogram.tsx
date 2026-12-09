"use client";

/** 用 48 根柱子画一条近似直方图，纯 SVG，不依赖 canvas 尺寸与 DPR */
export function Histogram({ bins }: { bins: number[] }) {
  const width = 480;
  const height = 120;
  const gap = 1;
  const barWidth = width / bins.length - gap;

  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium">直方图</span>
        <span className="text-muted-foreground">← 暗部 · 亮部 →</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label="亮度分布直方图"
      >
        <rect width={width} height={height} className="fill-muted" opacity="0.35" />
        {bins.map((value, index) => {
          const barHeight = Math.max(1, value * (height - 6));
          return (
            <rect
              key={index}
              x={index * (barWidth + gap)}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              className="fill-foreground"
              opacity="0.82"
            />
          );
        })}
      </svg>
    </div>
  );
}
