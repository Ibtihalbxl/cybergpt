import { createFileRoute } from "@tanstack/react-router";
import {
  queryOptions,
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { listIncidents, updateIncidentStatus } from "@/lib/cyber.functions";
import { useState } from "react";
import { SeverityBadge, StatusBadge } from "@/components/cyber/SeverityBadge";
import {
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Search,
  Clock,
  Terminal,
  Brain,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";

const incidentsOpts = queryOptions({
  queryKey: ["incidents"],
  queryFn: () => listIncidents(),
});

export const Route = createFileRoute("/_authenticated/incidents")({

  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(incidentsOpts),
  errorComponent: ({ error }) => (
    <div className="p-8 text-destructive font-mono">Erreur: {error.message}</div>
  ),
  component: IncidentsPage,
});

type FilterType = "all" | "brute_force" | "phishing" | "network_anomaly";
type FilterStatus = "all" | "open" | "investigating" | "mitigated" | "closed";
type SortKey = "date" | "severity";

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

function IncidentsPage() {
  const { data } = useSuspenseQuery(incidentsOpts);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [sort, setSort] = useState<SortKey>("date");
  const qc = useQueryClient();
  

  const updateMut = useMutation({
    mutationFn: (vars: {
      id: string;
      status: "investigating" | "mitigated" | "closed" | "open";
    }) => updateIncidentStatus(vars),
    onSuccess: () => {
      toast.success("Statut mis à jour");
      qc.invalidateQueries({ queryKey: ["incidents"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = data.incidents
    .filter((i) => {
      const typeMatch = filterType === "all" || i.type === filterType;
      const statusMatch = filterStatus === "all" || i.status === filterStatus;
      return typeMatch && statusMatch;
    })
    .sort((a, b) => {
      if (sort === "severity") {
        return (
          (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9)
        );
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const counts = {
    total: data.incidents.length,
    open: data.incidents.filter((i) => i.status === "open").length,
    critical: data.incidents.filter((i) => i.severity === "critical").length,
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-6 md:px-8 space-y-5">
        {/* ── HEADER ── */}
        <header>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ember mb-1">
            incident registry
          </p>
          <div className="flex items-end justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight">
              Incidents détectés
            </h1>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="font-mono">
                <span className="text-foreground font-semibold">{counts.total}</span> total ·{" "}
                <span className="text-red-400 font-semibold">{counts.open}</span> ouverts ·{" "}
                <span className="text-ember font-semibold">{counts.critical}</span> critiques
              </span>
            </div>
          </div>
        </header>

        {/* ── FILTERS ── */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1">
            <Filter className="h-3 w-3 text-muted-foreground" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Type
            </span>
          </div>
          {(
            [
              { v: "all", l: "Tous" },
              { v: "brute_force", l: "Brute Force" },
              { v: "phishing", l: "Phishing" },
              { v: "network_anomaly", l: "Réseau" },
            ] as const
          ).map((f) => (
            <button
              key={f.v}
              onClick={() => setFilterType(f.v)}
              className={`rounded-md border px-3 py-1 text-[10px] font-mono font-medium tracking-wide transition-all ${
                filterType === f.v
                  ? "border-ember/40 bg-ember/15 text-ember"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground hover:border-border/80"
              }`}
            >
              {f.l}
            </button>
          ))}

          <div className="h-4 w-px bg-border mx-1" />

          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1">
            <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Statut
            </span>
          </div>
          {(
            [
              { v: "all", l: "Tous" },
              { v: "open", l: "Open" },
              { v: "investigating", l: "Enquête" },
              { v: "mitigated", l: "Mitigé" },
            ] as const
          ).map((f) => (
            <button
              key={f.v}
              onClick={() => setFilterStatus(f.v)}
              className={`rounded-md border px-3 py-1 text-[10px] font-mono font-medium tracking-wide transition-all ${
                filterStatus === f.v
                  ? "border-info/40 bg-info/10 text-info"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.l}
            </button>
          ))}

          <div className="ml-auto flex gap-1.5">
            {(["date", "severity"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSort(s)}
                className={`rounded-md border px-2.5 py-1 text-[10px] font-mono tracking-wide transition-all ${
                  sort === s
                    ? "border-border bg-surface-2 text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {s === "date" ? "↓ Date" : "↑ Sévérité"}
              </button>
            ))}
          </div>
        </div>

        {/* ── LIST ── */}
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="rounded-lg border border-border bg-card py-12 text-center">
              <Search className="mx-auto h-8 w-8 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Aucun incident.</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Lancez une détection depuis le Dashboard.
              </p>
            </div>
          )}

          {filtered.map((i) => {
            const isOpen = openId === i.id;
            return (
              <div
                key={i.id}
                className={`rounded-lg border bg-card shadow-panel transition-all ${
                  i.severity === "critical"
                    ? "border-red-500/25 hover:border-red-500/40"
                    : "border-border hover:border-border/80"
                }`}
              >
                {/* Row */}
                <button
                  onClick={() => setOpenId(isOpen ? null : i.id)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left"
                >
                  <SeverityBadge severity={i.severity} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                        {i.type.replace("_", " ")}
                      </span>
                      <span className="text-sm font-medium text-foreground/90 truncate">
                        {i.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
                      {i.source_ip && <span>src: {i.source_ip}</span>}
                      {i.target && <span>→ {i.target}</span>}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(i.created_at).toLocaleString("fr-FR")}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={i.status} />
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                </button>

                {/* Detail panel */}
                {isOpen && (
                  <div className="border-t border-border bg-surface/30 px-5 py-5 space-y-3">
                    <Block label="Description" icon={Search}>
                      {i.description}
                    </Block>
                    {i.ai_analysis && (
                      <Block label="Analyse IA" icon={Brain} accent>
                        {i.ai_analysis}
                      </Block>
                    )}
                    {i.mitigation && (
                      <Block
                        label="Mitigation recommandée"
                        icon={ShieldCheck}
                        accent
                      >
                        {i.mitigation}
                      </Block>
                    )}
                    {i.raw_log && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Terminal className="h-3.5 w-3.5 text-muted-foreground" />
                          <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                            Log brut
                          </p>
                        </div>
                        <pre className="max-h-48 overflow-auto rounded-md border border-border bg-background/80 p-3 font-mono text-[10px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                          {i.raw_log}
                        </pre>
                      </div>
                    )}

                    {/* Status actions */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(
                        [
                          "investigating",
                          "mitigated",
                          "closed",
                          "open",
                        ] as const
                      ).map((s) => (
                        <button
                          key={s}
                          disabled={i.status === s || updateMut.isPending}
                          onClick={() => updateMut.mutate({ id: i.id, status: s })}
                          className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground hover:bg-accent hover:text-foreground hover:border-border/80 disabled:opacity-40 transition-all"
                        >
                          → {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Block({
  label,
  icon: Icon,
  children,
  accent,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-md border p-4 ${
        accent
          ? "border-ember/30 bg-ember/5"
          : "border-border bg-surface/50"
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon
          className={`h-3.5 w-3.5 ${accent ? "text-ember" : "text-muted-foreground"}`}
        />
        <p
          className={`font-mono text-[9px] uppercase tracking-widest ${
            accent ? "text-ember" : "text-muted-foreground"
          }`}
        >
          {label}
        </p>
      </div>
      <div className="whitespace-pre-wrap text-xs text-foreground/85 leading-relaxed">
        {children}
      </div>
    </div>
  );
}
