import { createFileRoute } from "@tanstack/react-router";
import {
  queryOptions,
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  listIncidents,
  generateIncident,
  analyzeImportedFile,
  analyzeImportedApplication,
  type AttackType,
} from "@/lib/cyber.functions";
import {
  Activity,
  AlertTriangle,
  ShieldCheck,
  KeyRound,
  Mail,
  Network,
  Sparkles,
  Loader2,
  TrendingUp,
  Clock,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SeverityBadge, StatusBadge } from "@/components/cyber/SeverityBadge";
import { StatCard } from "@/components/cyber/StatCard";
import { ThreatChart } from "@/components/cyber/ThreatChart";
import { RiskDonut } from "@/components/cyber/RiskDonut";

const incidentsOpts = queryOptions({
  queryKey: ["incidents"],
  queryFn: () => listIncidents(),
});

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(incidentsOpts),
  errorComponent: ({ error }) => (
    <div className="p-8 text-destructive font-mono">Erreur: {error.message}</div>
  ),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(incidentsOpts);
  const qc = useQueryClient();
  const [loadingType, setLoadingType] = useState<AttackType | "any" | null>(null);
  const [importing, setImporting] = useState(false);
  const [auditingApp, setAuditingApp] = useState(false);

  const mutate = useMutation({
    mutationFn: async (type?: AttackType) => generateIncident({ type }),
    onSuccess: () => {
      toast.success("Incident genere et analyse.", {
        description: "Le tableau de bord a ete mis a jour.",
      });
      qc.invalidateQueries({ queryKey: ["incidents"] });
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: () => setLoadingType(null),
  });

  const incidents = data.incidents;
  const counts = {
    total: incidents.length,
    critical: incidents.filter(
      (i) => i.severity === "critical" || i.severity === "high"
    ).length,
    open: incidents.filter(
      (i) => i.status === "open" || i.status === "investigating"
    ).length,
    mitigated: incidents.filter(
      (i) => i.status === "mitigated" || i.status === "closed"
    ).length,
  };
  const byType = {
    brute_force: incidents.filter((i) => i.type === "brute_force").length,
    phishing: incidents.filter((i) => i.type === "phishing").length,
    network_anomaly: incidents.filter((i) => i.type === "network_anomaly").length,
  };

  const trigger = (type?: AttackType) => {
    setLoadingType(type ?? "any");
    mutate.mutate(type);
  };

  const importFile = async (file: File | null) => {
    if (!file) return;
    if (file.size > 200_000) {
      toast.error("Fichier trop volumineux", {
        description: "Limite actuelle: 200 KB pour la demo locale.",
      });
      return;
    }

    setImporting(true);
    try {
      const content = await file.text();
      await analyzeImportedFile({ fileName: file.name, content });
      toast.success("Fichier analyse", {
        description: "Un incident a ete cree a partir du contenu importe.",
      });
      qc.invalidateQueries({ queryKey: ["incidents"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analyse impossible");
    } finally {
      setImporting(false);
    }
  };

  const importApplication = async (fileList: FileList | null) => {
    const selected = Array.from(fileList ?? []);
    if (selected.length === 0) return;

    const allowedExtensions = /\.(ts|tsx|js|jsx|json|env|txt|md|py|java|php|html|css|sql|xml|yml|yaml|properties)$/i;
    const readableFiles = selected
      .filter((file) => allowedExtensions.test(file.name) || file.name.includes(".env"))
      .slice(0, 80);

    if (readableFiles.length === 0) {
      toast.error("Aucun fichier texte analysable", {
        description: "Selectionne un dossier contenant du code source ou des fichiers config.",
      });
      return;
    }

    setAuditingApp(true);
    try {
      const files = await Promise.all(
        readableFiles.map(async (file) => {
          const path = file.webkitRelativePath || file.name;
          if (file.size > 120_000) {
            return {
              path,
              content: "",
              skipped: true,
            };
          }
          return {
            path,
            content: await file.text(),
            skipped: false,
          };
        })
      );
      const rootName = files[0]?.path.split(/[\\/]/)[0] || "application";
      await analyzeImportedApplication({ appName: rootName, files });
      toast.success("Application analysee", {
        description: "Un rapport et un incident d'audit ont ete crees.",
      });
      qc.invalidateQueries({ queryKey: ["incidents"] });
    } catch (err) {
      toast.error("Audit impossible", {
        description: err instanceof Error ? err.message.slice(0, 120) : "Le dossier contient des fichiers non lisibles.",
      });
    } finally {
      setAuditingApp(false);
    }
  };

  const riskScore =
    counts.total === 0
      ? 0
      : Math.min(
          99,
          Math.round(
            (counts.critical * 15 + counts.open * 8 + counts.total * 2) /
              Math.max(1, counts.total * 0.5)
          )
        );

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-6 md:px-8 space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ember mb-1">
              SOC overview
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              Tableau de bord SOC
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
              En mode demo, ces boutons ne scannent pas ton ordinateur. Ils
              generent des incidents cyber realistes pour montrer comment un SOC
              detecte, classe et traite les alertes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-accent">
              {importing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Importer un fichier a analyser
              <input
                type="file"
                className="sr-only"
                accept=".log,.txt,.csv,.json"
                disabled={importing}
                onChange={(e) => {
                  void importFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-info/30 bg-info/10 px-4 py-2.5 text-xs font-semibold text-info hover:bg-info/15">
              {auditingApp ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Importer une application
              <input
                type="file"
                className="sr-only"
                multiple
                disabled={auditingApp}
                {...{ webkitdirectory: "", directory: "" }}
                onChange={(e) => {
                  void importApplication(e.target.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <button
              onClick={() => trigger()}
              disabled={mutate.isPending}
              className="inline-flex items-center gap-2 rounded-md bg-ember px-4 py-2.5 text-xs font-semibold text-ember-foreground shadow-ember hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loadingType === "any" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Generer un incident demo
            </button>
          </div>
        </header>

        <section className="rounded-lg border border-info/25 bg-info/10 px-4 py-3 text-xs text-muted-foreground">
          <span className="font-semibold text-info">Analyse de fichier:</span>{" "}
          importe un fichier `.log`, `.txt`, `.csv` ou `.json`. L'application
          cherche des indices de brute force, phishing ou anomalie reseau, puis
          cree automatiquement un incident exploitable dans le registre. Tu peux
          aussi importer un dossier d'application web pour faire un audit statique
          simple: secrets, XSS, CORS, HTTP non chiffre et SQL dangereux.
        </section>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            icon={Activity}
            label="Incidents totaux"
            value={counts.total}
            hint="Tous niveaux"
            variant="ember"
            fill={Math.min(100, counts.total * 5)}
            trend={{ delta: "+3", up: true }}
          />
          <StatCard
            icon={AlertTriangle}
            label="Critiques + eleves"
            value={counts.critical}
            hint="Action requise"
            variant="critical"
            fill={counts.total > 0 ? (counts.critical / counts.total) * 100 : 0}
            trend={{ delta: "+2", up: true }}
          />
          <StatCard
            icon={TrendingUp}
            label="En cours"
            value={counts.open}
            hint="Open + investigating"
            variant="warn"
            fill={counts.total > 0 ? (counts.open / counts.total) * 100 : 0}
          />
          <StatCard
            icon={ShieldCheck}
            label="Mitiges"
            value={counts.mitigated}
            hint="Resolus"
            variant="ok"
            fill={counts.total > 0 ? (counts.mitigated / counts.total) * 100 : 0}
          />
        </section>

        <section className="grid gap-4 md:grid-cols-5">
          <div className="md:col-span-3 rounded-lg border border-border bg-card shadow-panel">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/50 px-4 py-3 rounded-t-lg">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-ok blink" />
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Tendance des menaces - exemple 12h
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-ember inline-block" />
                  <span className="text-muted-foreground">Brute Force</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-warn inline-block" />
                  <span className="text-muted-foreground">Phishing</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-info inline-block" />
                  <span className="text-muted-foreground">Reseau</span>
                </span>
              </div>
            </div>
            <div className="p-4">
              <ThreatChart active={incidents.length > 0} />
            </div>
          </div>

          <div className="md:col-span-2 rounded-lg border border-border bg-card shadow-panel">
            <div className="flex items-center gap-2 border-b border-border bg-surface/50 px-4 py-3 rounded-t-lg">
              <span className="h-2 w-2 rounded-full bg-ember blink" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Repartition &amp; risque
              </span>
            </div>
            <div className="p-5">
              <RiskDonut score={riskScore} distribution={byType} />
            </div>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-3">
          <DetectorCard
            icon={KeyRound}
            title="Brute Force"
            count={byType.brute_force}
            desc="Genere un incident de tentatives SSH, RDP ou web repetees depuis une IP suspecte."
            loading={loadingType === "brute_force"}
            onScan={() => trigger("brute_force")}
            accentColor="ember"
          />
          <DetectorCard
            icon={Mail}
            title="Phishing"
            count={byType.phishing}
            desc="Genere un incident d'email frauduleux, URL look-alike ou usurpation de marque."
            loading={loadingType === "phishing"}
            onScan={() => trigger("phishing")}
            accentColor="warn"
          />
          <DetectorCard
            icon={Network}
            title="Anomalies reseau"
            count={byType.network_anomaly}
            desc="Genere un incident de scan de ports, exfiltration DNS ou trafic anormal."
            loading={loadingType === "network_anomaly"}
            onScan={() => trigger("network_anomaly")}
            accentColor="info"
          />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="live-dot" />
              <h2 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Flux live des incidents
              </h2>
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">
              {incidents.length} evenements
            </span>
          </div>
          <div className="rounded-lg border border-border bg-card shadow-panel overflow-hidden">
            {incidents.length === 0 ? (
              <div className="py-12 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  Aucun incident genere.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Clique sur un bouton de generation pour creer un incident de demonstration.
                </p>
              </div>
            ) : (
              <ul>
                {incidents.slice(0, 8).map((i, idx) => (
                  <li
                    key={i.id}
                    className={`flex items-center gap-3 px-5 py-3 text-xs transition-colors hover:bg-surface/50 ${
                      idx < incidents.length - 1 ? "border-b border-border" : ""
                    }`}
                  >
                    <SeverityBadge severity={i.severity} />
                    <span className="font-mono text-[10px] uppercase text-muted-foreground w-28 shrink-0">
                      {i.type.replace("_", " ")}
                    </span>
                    <span className="flex-1 truncate text-foreground/90">
                      {i.title}
                    </span>
                    <span className="hidden lg:inline font-mono text-[10px] text-muted-foreground w-28 shrink-0">
                      {i.source_ip ?? "-"}
                    </span>
                    <StatusBadge status={i.status} />
                    <div className="flex items-center gap-1 text-muted-foreground shrink-0">
                      <Clock className="h-3 w-3" />
                      <span className="font-mono text-[10px]">
                        {new Date(i.created_at).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

type AccentColor = "ember" | "warn" | "info";

const ACCENT = {
  ember: {
    icon: "bg-ember/15 border border-ember/25 text-ember",
    btn: "hover:border-ember/50 hover:text-ember",
  },
  warn: {
    icon: "bg-warn/15 border border-warn/25 text-warn",
    btn: "hover:border-warn/50 hover:text-warn",
  },
  info: {
    icon: "bg-info/15 border border-info/25 text-info",
    btn: "hover:border-info/50 hover:text-info",
  },
};

function DetectorCard({
  icon: Icon,
  title,
  count,
  desc,
  loading,
  onScan,
  accentColor,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  count: number;
  desc: string;
  loading: boolean;
  onScan: () => void;
  accentColor: AccentColor;
}) {
  const ac = ACCENT[accentColor];
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-panel hover:border-border/80 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className={`grid h-9 w-9 place-items-center rounded-md ${ac.icon}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        <span className="font-mono text-2xl font-bold">{count}</span>
      </div>
      <h3 className="font-mono text-sm font-semibold mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed mb-4">{desc}</p>
      <button
        onClick={onScan}
        disabled={loading}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-mono tracking-wide transition-all disabled:opacity-50 ${ac.btn}`}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
        Generer cet incident
      </button>
    </div>
  );
}
