import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  hint?: string;
  trend?: { delta: string; up: boolean };
  variant?: "default" | "critical" | "warn" | "ok" | "ember";
  fill?: number; // 0–100 for bar fill
}

const VARIANTS = {
  default: { border: "", value: "", bar: "bg-muted-foreground/40" },
  critical: {
    border: "border-red-500/35 shadow-[0_0_20px_oklch(0.58_0.22_25/0.08)]",
    value: "text-red-400",
    bar: "bg-red-500",
  },
  warn: { border: "border-warn/30", value: "text-warn", bar: "bg-warn" },
  ok: { border: "border-ok/30", value: "text-ok", bar: "bg-ok" },
  ember: { border: "border-ember/35 shadow-ember/10", value: "text-ember", bar: "bg-ember" },
};

export function StatCard({ icon: Icon, label, value, hint, trend, variant = "default", fill }: StatCardProps) {
  const v = VARIANTS[variant];
  return (
    <div className={`relative rounded-lg border bg-card p-5 shadow-panel overflow-hidden ${v.border}`}>
      {/* Trend badge */}
      {trend && (
        <div
          className={`absolute top-4 right-4 flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
            trend.up ? "bg-destructive/10 text-red-400" : "bg-ok/10 text-ok"
          }`}
        >
          {trend.up ? "↑" : "↓"} {trend.delta}
        </div>
      )}

      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${v.value || "text-muted-foreground"}`} />
      </div>

      <p className={`font-mono text-4xl font-bold leading-none ${v.value}`}>{value}</p>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}

      {/* Progress bar */}
      {fill !== undefined && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
          <div
            className={`h-full transition-all duration-1000 ${v.bar}`}
            style={{ width: `${fill}%` }}
          />
        </div>
      )}
    </div>
  );
}
