import type { Database } from "@/integrations/supabase/types";

type Severity = Database["public"]["Enums"]["severity_level"];

const STYLES: Record<Severity, string> = {
  critical:
    "bg-destructive/15 text-red-400 border-red-500/40 shadow-[0_0_8px_oklch(0.58_0.22_25/0.2)]",
  high: "bg-ember/15 text-ember border-ember/40",
  medium: "bg-warn/15 text-warn border-warn/30",
  low: "bg-ok/15 text-ok border-ok/30",
};

const DOTS: Record<Severity, string> = {
  critical: "bg-red-400 shadow-[0_0_4px_oklch(0.58_0.22_25)]",
  high: "bg-ember shadow-[0_0_4px_var(--ember)]",
  medium: "bg-warn",
  low: "bg-ok",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest font-bold ${STYLES[severity]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[severity]}`} />
      {severity}
    </span>
  );
}

type Status = "open" | "investigating" | "mitigated" | "closed";

const STATUS_STYLES: Record<Status, string> = {
  open: "bg-destructive/10 text-red-400 border-red-500/30",
  investigating: "bg-warn/10 text-warn border-warn/30",
  mitigated: "bg-ok/10 text-ok border-ok/30",
  closed: "bg-muted/50 text-muted-foreground border-border",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest font-semibold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
