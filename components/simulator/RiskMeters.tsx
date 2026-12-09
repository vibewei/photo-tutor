"use client";

export type RiskLevel = "ok" | "warn" | "bad";

export interface RiskItem {
  label: string;
  level: RiskLevel;
  text: string;
}

const DOT: Record<RiskLevel, string> = {
  ok: "bg-green-500",
  warn: "bg-amber-500",
  bad: "bg-red-500",
};

/** 三条风险提示：景深、手抖、噪点。每条都给一句人话解释 */
export function RiskMeters({ risks }: { risks: RiskItem[] }) {
  return (
    <div className="space-y-2 rounded-lg border p-3">
      {risks.map((risk) => (
        <div key={risk.label} className="flex items-start gap-2 text-sm">
          <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${DOT[risk.level]}`} />
          <div className="min-w-0">
            <span className="font-medium">{risk.label}</span>
            <span className="ml-2 text-muted-foreground">{risk.text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
