import { fmtShutter, type ExposureParams } from "@/lib/exposure";

/** 曝光三角原理图，三个顶点实时显示当前参数 */
export function ExposureTriangle({ current }: { current: ExposureParams }) {
  const vertices = [
    { x: 150, y: 24, label: "光圈", value: `f/${current.aperture}` },
    { x: 28, y: 252, label: "快门", value: fmtShutter(current.shutter) },
    { x: 272, y: 252, label: "ISO", value: String(current.iso) },
  ];

  return (
    <div className="rounded-lg border p-6">
      <h3 className="mb-2 text-lg font-semibold">曝光三角</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        三个参数共同决定进光量：往任何一边调，画面亮度都会跟着变。
      </p>
      <svg viewBox="0 0 300 290" className="mx-auto h-64 w-full max-w-md">
        <polygon
          points="150,30 30,250 270,250"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-muted-foreground"
        />
        <text x="150" y="160" textAnchor="middle" className="fill-muted-foreground text-xs">
          曝光
        </text>
        {vertices.map((vertex) => (
          <g key={vertex.label}>
            <circle cx={vertex.x} cy={vertex.y} r="6" className="fill-primary" />
            <text
              x={vertex.x}
              y={vertex.y - 14}
              textAnchor="middle"
              className="fill-foreground text-xs font-semibold"
            >
              {vertex.label}
            </text>
            <text
              x={vertex.x}
              y={vertex.y + 22}
              textAnchor="middle"
              className="fill-foreground font-mono text-sm"
            >
              {vertex.value}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
