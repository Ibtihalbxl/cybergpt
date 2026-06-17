import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listAuditReports } from "@/lib/cyber.functions";
import { AlertTriangle, FileText, ShieldCheck } from "lucide-react";

const reportsOpts = queryOptions({
  queryKey: ["audit-reports"],
  queryFn: () => listAuditReports(),
});

export const Route = createFileRoute("/_authenticated/reports")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(reportsOpts),
  component: ReportsPage,
});

const severityStyle = {
  critical: "border-red-500/40 bg-destructive/10 text-red-400",
  high: "border-ember/40 bg-ember/10 text-ember",
  medium: "border-warn/40 bg-warn/10 text-warn",
  low: "border-ok/40 bg-ok/10 text-ok",
};

function ReportsPage() {
  const { data } = useSuspenseQuery(reportsOpts);
  const reports = data.reports;

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-6 md:px-8 space-y-5">
        <header>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ember mb-1">
            application audit
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Rapports d'audit</h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
            Les audits d'application importee sont classes ici avec les fichiers
            analyses, les risques detectes et les recommandations.
          </p>
        </header>

        {reports.length === 0 ? (
          <div className="rounded-lg border border-border bg-card py-14 text-center shadow-panel">
            <FileText className="mx-auto mb-3 h-9 w-9 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">Aucun rapport pour le moment.</p>
            <p className="mt-1 text-xs text-muted-foreground/60">
              Va dans Dashboard puis clique sur Importer une application.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => {
              const critical = report.findings.filter((f) => f.severity === "critical").length;
              const high = report.findings.filter((f) => f.severity === "high").length;
              return (
                <article
                  key={report.id}
                  className="rounded-lg border border-border bg-card shadow-panel"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border bg-surface/40 px-5 py-4">
                    <div>
                      <h2 className="font-mono text-sm font-semibold">{report.appName}</h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(report.created_at).toLocaleString("fr-FR")} -{" "}
                        {report.scannedFiles} fichier(s) analyses
                        {report.skippedFiles > 0 ? `, ${report.skippedFiles} ignore(s)` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <span className="rounded border border-red-500/30 bg-destructive/10 px-2 py-1 font-mono text-[10px] text-red-400">
                        {critical} critical
                      </span>
                      <span className="rounded border border-ember/30 bg-ember/10 px-2 py-1 font-mono text-[10px] text-ember">
                        {high} high
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 px-5 py-4">
                    <div className="rounded-md border border-border bg-background/40 p-3">
                      <div className="mb-2 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-ok" />
                        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                          Resume
                        </p>
                      </div>
                      <p className="text-xs leading-relaxed text-foreground/85">
                        {report.summary}
                      </p>
                    </div>

                    {report.findings.length === 0 ? (
                      <div className="rounded-md border border-ok/25 bg-ok/10 p-3 text-xs text-ok">
                        Aucun indicateur critique detecte par les regles locales.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {report.findings.slice(0, 20).map((finding, index) => (
                          <div
                            key={`${finding.path}-${finding.title}-${index}`}
                            className="rounded-md border border-border bg-surface/50 p-3"
                          >
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded border px-2 py-0.5 font-mono text-[9px] uppercase ${severityStyle[finding.severity]}`}
                              >
                                {finding.severity}
                              </span>
                              <span className="text-sm font-medium">{finding.title}</span>
                            </div>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              {finding.path}
                            </p>
                            <p className="mt-1 flex items-start gap-2 text-xs text-foreground/80">
                              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-warn" />
                              {finding.evidence}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
