import { fmtShutter, type ExposureParams } from "@/lib/exposure";

/** 曝光三角原理图，三个顶点实时显示当前参数 */
export function ExposureTriangle({ current }: { current: ExposureParams }) {
  // 顶点上的文字放在三角形外侧，避免被连线穿过
  const vertices = [
    { x: 150, y: 64, label: "光圈", value: `f/${current.aperture}`, above: true },
    { x: 32, y: 232, label: "快门", value: fmtShutter(current.shutter), above: false },
    { x: 268, y: 232, label: "ISO", value: String(current.iso), above: false },
  ];

  return (
    <div className="rounded-lg border p-6">
      <h3 className="mb-2 text-lg font-semibold">曝光三角</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        三个参数共同决定进光量：往任何一边调，画面亮度都会跟着变。
      </p>
      <svg viewBox="0 0 300 300" className="mx-auto h-64 w-full max-w-md">
        <polygon
          points="150,70 32,232 268,232"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-muted-foreground"
        />
        <text x="150" y="172" textAnchor="middle" className="fill-muted-foreground text-xs">
          曝光
        </text>
        {vertices.map((vertex) => (
          <g key={vertex.label}>
            <circle cx={vertex.x} cy={vertex.y} r="6" className="fill-primary" />
            <text
              x={vertex.x}
              y={vertex.above ? vertex.y - 30 : vertex.y + 22}
              textAnchor="middle"
              className="fill-foreground text-xs font-semibold"
            >
              {vertex.label}
            </text>
            <text
              x={vertex.x}
              y={vertex.above ? vertex.y - 12 : vertex.y + 40}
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
