import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, Activity, Bot, Network, Mail, KeyRound, ArrowRight, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-gradient-ember shadow-ember">
              <Shield className="h-4 w-4 text-ember-foreground" />
            </div>
            <span className="font-mono text-lg font-bold tracking-tight">CYBER<span className="text-ember">GPT</span></span>
          </Link>
          <nav className="flex items-center gap-3">
            <span className="hidden rounded-full border border-ember/40 bg-ember/10 px-3 py-1 text-xs font-medium text-ember sm:inline-flex">
              Gratuit PFE
            </span>
            <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">Connexion</Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-md bg-ember px-4 py-2 text-sm font-medium text-ember-foreground shadow-ember hover:opacity-90"
            >
              Démarrer <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background" />
        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3 py-1 text-xs font-medium text-ember">
            <span className="h-1.5 w-1.5 rounded-full bg-ember pulse-ember" />
            SOC virtuel · temps réel
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm text-muted-foreground">
            <GraduationCap className="h-4 w-4 text-ember" />
            Version gratuite pour projet PFE
          </div>
          <h1 className="mt-6 max-w-3xl font-mono text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            Votre <span className="text-ember">analyste de sécurité</span><br />ne dort jamais.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            CyberGpt collecte vos logs, détecte automatiquement les attaques par force brute,
            les tentatives de phishing et les anomalies réseau, puis vous explique chaque
            incident avec un niveau de gravité et un plan de mitigation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-md bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground shadow-ember hover:opacity-90"
            >
              Ouvrir le SOC <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#capacites"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-6 py-3 text-sm font-medium hover:bg-accent"
            >
              Voir les capacités
            </a>
          </div>
        </div>
      </section>

      <section id="capacites" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12">
          <p className="font-mono text-xs uppercase tracking-widest text-ember">Détection multi-vecteurs</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">Trois menaces. Une IA. Zéro angle mort.</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: KeyRound, title: "Brute Force", desc: "Détection des séquences d'échecs d'authentification, scoring des IP sources et blocage suggéré." },
            { icon: Mail, title: "Phishing", desc: "Analyse des e-mails et URLs suspectes, repérage d'usurpation de marque et de domaines look-alike." },
            { icon: Network, title: "Anomalies réseau", desc: "Scans de ports, trafic anormal, exfiltration. Corrélation avec les comportements habituels." },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-border bg-card p-6 shadow-panel">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-ember/15 text-ember">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-mono text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-surface/40">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ember">IA explicable</p>
            <h2 className="mt-2 text-3xl font-bold">Comprenez chaque alerte, agissez vite.</h2>
            <p className="mt-4 text-muted-foreground">
              Chaque incident est commenté par l'IA : ce qui s'est passé, pourquoi c'est suspect,
              le niveau de gravité, et les actions de mitigation prioritaires.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {["Analyse en langage naturel", "Score de gravité critique → faible", "Plan de mitigation actionnable", "Chatbot d'enquête conversationnel"].map((p) => (
                <li key={p} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-panel scan-line">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Activity className="h-4 w-4 text-ember" />
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">live feed</span>
            </div>
            <div className="mt-4 space-y-3 font-mono text-xs">
              <LogLine sev="critical" txt="[BRUTE_FORCE] 312 tentatives SSH depuis 185.220.* en 4 min" />
              <LogLine sev="high" txt="[PHISHING] URL look-alike paypa1-secure.com → 4 employés ciblés" />
              <LogLine sev="medium" txt="[NETWORK] scan TCP 1-65535 vers 10.0.2.14" />
              <LogLine sev="low" txt="[AUTH] login admin depuis géo inhabituelle (LT)" />
              <LogLine sev="info" txt="[AI] mitigation suggérée: bloc /24 + rotation creds" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <Bot className="mx-auto h-10 w-10 text-ember" />
        <h2 className="mt-4 text-3xl font-bold md:text-4xl">Discutez avec votre SOC.</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          "Pourquoi cet incident est-il critique ?" "Que faire ?" Le chatbot répond en s'appuyant sur vos données.
        </p>
        <Link
          to="/auth"
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground shadow-ember hover:opacity-90"
        >
          Activer mon SOC <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CyberGpt · Plateforme de cybersécurité intelligente
      </footer>
    </div>
  );
}

function LogLine({ sev, txt }: { sev: "critical" | "high" | "medium" | "low" | "info"; txt: string }) {
  const color = {
    critical: "text-destructive",
    high: "text-ember",
    medium: "text-warn",
    low: "text-info",
    info: "text-muted-foreground",
  }[sev];
  return (
    <div className="flex gap-3">
      <span className={`shrink-0 ${color}`}>●</span>
      <span className="text-foreground/80">{txt}</span>
    </div>
  );
}
