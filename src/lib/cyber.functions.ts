import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const attackTypes = ["brute_force", "phishing", "network_anomaly"] as const;
const severities = ["low", "medium", "high", "critical"] as const;
const statuses = ["open", "investigating", "mitigated", "closed"] as const;

export type AttackType = (typeof attackTypes)[number];
export type Severity = (typeof severities)[number];
type IncidentStatus = (typeof statuses)[number];

type GeneratedIncident = {
  title: string;
  severity: Severity;
  source_ip: string;
  target: string;
  raw_log: string;
  description: string;
  ai_analysis: string;
  mitigation: string;
};

type DemoUser = {
  id: string;
  email?: string;
  mode?: "demo";
};

type Incident = GeneratedIncident & {
  id: string;
  user_id: string;
  type: AttackType;
  status: IncidentStatus;
  created_at: string;
};

type ChatMessage = {
  id: string;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
};

type AuditFinding = {
  severity: Severity;
  title: string;
  path: string;
  evidence: string;
};

export type AuditReport = {
  id: string;
  appName: string;
  created_at: string;
  scannedFiles: number;
  skippedFiles: number;
  findings: AuditFinding[];
  summary: string;
};

const DEMO_INCIDENTS: Record<AttackType, GeneratedIncident[]> = {
  brute_force: [
    {
      title: "Rafale d'echecs SSH sur serveur bastion",
      severity: "high",
      source_ip: "185.220.101.47",
      target: "srv-bastion-01",
      raw_log:
        "Jun 17 09:14:02 srv-bastion-01 sshd[8842]: Failed password for admin from 185.220.101.47 port 51244 ssh2\nJun 17 09:14:05 srv-bastion-01 sshd[8848]: Failed password for root from 185.220.101.47 port 51251 ssh2\nJun 17 09:14:09 srv-bastion-01 sshd[8851]: Connection closed by authenticating user admin 185.220.101.47",
      description:
        "Le bastion SSH a recu plusieurs tentatives d'authentification en quelques secondes depuis la meme adresse IP. Les comptes cibles sont sensibles et souvent utilises dans les attaques automatisees.",
      ai_analysis:
        "Le volume, la repetition et le choix des comptes indiquent une attaque par force brute. Le risque est eleve car un succes donnerait un point d'entree direct vers l'administration. Il faut verifier si une authentification a finalement reussi apres la rafale d'echecs.",
      mitigation:
        "- Bloquer temporairement l'IP source au pare-feu\n- Activer ou durcir fail2ban sur SSH\n- Imposer MFA pour les comptes administrateurs\n- Verifier les connexions reussies autour de la fenetre d'attaque",
    },
  ],
  phishing: [
    {
      title: "Campagne phishing ciblant la messagerie interne",
      severity: "critical",
      source_ip: "91.215.85.13",
      target: "mail-gateway",
      raw_log:
        "2026-06-17T10:22:18Z mail-gateway postfix/smtpd: from=<support@paypa1-secure.com>, to=<finance@entreprise.local>\n2026-06-17T10:22:19Z url-filter: domain=paypa1-secure.com verdict=suspicious score=91\n2026-06-17T10:22:20Z attachment-scan: file=facture_0626.html verdict=credential_harvest",
      description:
        "Un email imitant un service de paiement a cible une adresse finance. Le domaine utilise une substitution visuelle et la piece jointe HTML tente de collecter des identifiants.",
      ai_analysis:
        "L'incident est critique car il vise une fonction sensible et combine usurpation de marque, domaine look-alike et collecte d'identifiants. Une compromission pourrait mener a un detournement de paiement ou a un acces initial. La priorite est de confiner l'email et de verifier les clics utilisateurs.",
      mitigation:
        "- Mettre le message en quarantaine pour tous les destinataires\n- Bloquer le domaine et les URL associees\n- Rechercher les ouvertures et clics dans les journaux proxy\n- Reinitialiser les mots de passe si un utilisateur a soumis ses identifiants",
    },
  ],
  network_anomaly: [
    {
      title: "Scan horizontal detecte sur le reseau interne",
      severity: "medium",
      source_ip: "10.0.2.34",
      target: "10.0.2.0/24",
      raw_log:
        "2026-06-17T11:03:41Z firewall: src=10.0.2.34 dst=10.0.2.14 dpt=22 action=deny\n2026-06-17T11:03:42Z firewall: src=10.0.2.34 dst=10.0.2.15 dpt=445 action=deny\n2026-06-17T11:03:43Z ids: signature=TCP_PORT_SWEEP src=10.0.2.34 count=84 window=60s",
      description:
        "Une machine interne a tente de contacter de nombreux ports et hotes dans une courte fenetre. Ce comportement est coherent avec une phase de reconnaissance laterale.",
      ai_analysis:
        "Le niveau de risque est moyen a eleve selon le contexte de l'hote source. Si cette machine n'est pas un scanner autorise, l'activite peut indiquer une compromission ou un outil de decouverte lance par un attaquant. Il faut isoler l'hote si l'activite continue.",
      mitigation:
        "- Identifier le proprietaire et le role de l'hote source\n- Comparer avec les scans autorises du SI\n- Isoler l'hote si le comportement est non legitime\n- Collecter les processus actifs et connexions reseau pour analyse",
    },
  ],
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getDemoUser(): DemoUser | null {
  return readJson<DemoUser | null>("cybergpt_demo_user", null);
}

async function getCurrentUser(): Promise<DemoUser> {
  const demoUser = getDemoUser();
  if (demoUser) return demoUser;

  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw new Error("Non authentifie");
    return { id: data.user.id, email: data.user.email ?? undefined };
  } catch {
    const fallback = { id: "demo-user", email: "demo@local", mode: "demo" as const };
    writeJson("cybergpt_demo_user", fallback);
    return fallback;
  }
}

function buildDemoIncident(type: AttackType): GeneratedIncident {
  const templates = DEMO_INCIDENTS[type];
  return templates[Math.floor(Math.random() * templates.length)];
}

function detectAttackFromText(content: string): AttackType {
  const text = content.toLowerCase();
  const bruteScore = [
    "failed password",
    "authentication failed",
    "invalid user",
    "brute",
    "ssh",
    "rdp",
    "login failed",
  ].filter((term) => text.includes(term)).length;
  const phishingScore = [
    "phishing",
    "credential",
    "password reset",
    "verify your account",
    "login page",
    "paypal",
    "urgent",
    "suspicious url",
  ].filter((term) => text.includes(term)).length;
  const networkScore = [
    "port scan",
    "nmap",
    "syn scan",
    "dns tunnel",
    "exfiltration",
    "tcp_port_sweep",
    "firewall",
    "ids",
  ].filter((term) => text.includes(term)).length;

  if (phishingScore >= bruteScore && phishingScore >= networkScore && phishingScore > 0) {
    return "phishing";
  }
  if (networkScore >= bruteScore && networkScore > 0) return "network_anomaly";
  return "brute_force";
}

function extractFirstIp(content: string) {
  return content.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/)?.[0] ?? "";
}

function buildIncidentFromFile(fileName: string, content: string): GeneratedIncident & { type: AttackType } {
  const type = detectAttackFromText(content);
  const lines = content.split(/\r?\n/).filter(Boolean);
  const sample = lines.slice(0, 12).join("\n").slice(0, 4000);
  const ip = extractFirstIp(content);
  const sizeHint = `${lines.length || 1} ligne(s), ${content.length} caractere(s)`;

  if (type === "phishing") {
    return {
      type,
      title: `Suspicion phishing dans ${fileName}`,
      severity: "high",
      source_ip: ip,
      target: "messagerie / utilisateur",
      raw_log: sample,
      description: `Le fichier importe contient des indices compatibles avec une tentative de phishing (${sizeHint}).`,
      ai_analysis:
        "L'analyse locale a repere des termes lies a la collecte d'identifiants, a l'urgence ou a des liens suspects. Le risque principal est la compromission d'un compte utilisateur. Il faut verifier les destinataires, les clics et les eventuelles soumissions d'identifiants.",
      mitigation:
        "- Bloquer les URL et domaines suspects\n- Mettre les emails similaires en quarantaine\n- Verifier les clics dans les logs proxy\n- Reinitialiser les comptes exposes si necessaire",
    };
  }

  if (type === "network_anomaly") {
    return {
      type,
      title: `Anomalie reseau detectee dans ${fileName}`,
      severity: "medium",
      source_ip: ip,
      target: "reseau interne",
      raw_log: sample,
      description: `Le fichier importe contient des traces compatibles avec une reconnaissance ou un scan reseau (${sizeHint}).`,
      ai_analysis:
        "L'analyse locale a repere des indices de scan de ports, d'alertes IDS/firewall ou de trafic anormal. Cela peut correspondre a une phase de reconnaissance avant mouvement lateral. Il faut identifier l'hote source et confirmer s'il s'agit d'un scan autorise.",
      mitigation:
        "- Identifier l'hote source et son proprietaire\n- Comparer l'activite avec les scans autorises\n- Isoler la machine si le comportement est non legitime\n- Examiner les connexions recentes et processus actifs",
    };
  }

  return {
    type,
    title: `Suspicion brute force dans ${fileName}`,
    severity: "high",
    source_ip: ip,
    target: "service d'authentification",
    raw_log: sample,
    description: `Le fichier importe contient des echecs d'authentification ou des tentatives repetees (${sizeHint}).`,
    ai_analysis:
      "L'analyse locale a repere des marqueurs d'echecs de connexion repetes. Ce comportement est coherent avec une attaque par force brute ou password spraying. La priorite est de verifier si une connexion a reussi apres les echecs.",
    mitigation:
      "- Bloquer ou limiter l'IP source suspecte\n- Activer fail2ban ou un rate limit\n- Verifier les connexions reussies apres les echecs\n- Imposer MFA sur les comptes sensibles",
  };
}

function listLocalIncidents() {
  return readJson<Incident[]>("cybergpt_demo_incidents", [])
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 200);
}

function saveLocalIncident(incident: Incident) {
  const incidents = [incident, ...listLocalIncidents()];
  writeJson("cybergpt_demo_incidents", incidents);
}

function listLocalChat() {
  return readJson<ChatMessage[]>("cybergpt_demo_chat", [])
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(0, 100);
}

function saveLocalChat(message: ChatMessage) {
  writeJson("cybergpt_demo_chat", [...listLocalChat(), message]);
}

function listLocalReports() {
  return readJson<AuditReport[]>("cybergpt_demo_reports", [])
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function saveLocalReport(report: AuditReport) {
  writeJson("cybergpt_demo_reports", [report, ...listLocalReports()].slice(0, 50));
}

// Prototype PFE: direct browser calls keep local setup simple. For production,
// move this call behind a backend endpoint so the AI key is never exposed.
async function callAI(system: string, messages: { role: string; content: string }[], json = false) {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!key || getDemoUser()) return "";

  const body: Record<string, unknown> = {
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system,
    messages,
  };

  if (json) {
    body.system = `${system}\n\nReponds UNIQUEMENT avec du JSON valide, sans texte avant ou apres, sans balises markdown.`;
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) return "";

  const data = await res.json();
  return data.content?.[0]?.text ?? "";
}

export async function listIncidents() {
  if (getDemoUser()) return { incidents: listLocalIncidents() };

  try {
    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return { incidents: data ?? [] };
  } catch {
    return { incidents: listLocalIncidents() };
  }
}

export async function generateIncident(input: { type?: AttackType }) {
  const user = await getCurrentUser();
  const { type: inputType } = z.object({ type: z.enum(attackTypes).optional() }).parse(input);
  const type = inputType ?? attackTypes[Math.floor(Math.random() * attackTypes.length)];

  const system = `Tu es un analyste SOC senior. Genere un incident de cybersecurite REALISTE de type "${type}" en francais.
Reponds STRICTEMENT en JSON valide avec ces champs:
{
  "title": "court, max 80 caracteres",
  "severity": "low|medium|high|critical",
  "source_ip": "IP plausible",
  "target": "ressource ciblee",
  "raw_log": "extrait de log brut multilignes plausible",
  "description": "2-3 phrases factuelles",
  "ai_analysis": "analyse explicative en 3-4 phrases: signaux, contexte, risque",
  "mitigation": "liste a puces des actions concretes immediates"
}`;

  const text = await callAI(system, [{ role: "user", content: `Genere un incident ${type}.` }], true);

  let parsed: Record<string, unknown> = buildDemoIncident(type);
  if (text) {
    try {
      parsed = JSON.parse(text.trim());
    } catch {
      const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      parsed = JSON.parse(match?.[1]?.trim() ?? "{}");
    }
  }

  const severity = severities.includes(parsed.severity as Severity) ? (parsed.severity as Severity) : "medium";
  const incident = {
    id: crypto.randomUUID(),
    user_id: user.id,
    type,
    severity,
    status: "open" as const,
    title: String(parsed.title ?? "Incident detecte"),
    description: String(parsed.description ?? ""),
    source_ip: parsed.source_ip ? String(parsed.source_ip) : "",
    target: parsed.target ? String(parsed.target) : "",
    raw_log: parsed.raw_log ? String(parsed.raw_log) : "",
    ai_analysis: parsed.ai_analysis ? String(parsed.ai_analysis) : "",
    mitigation: parsed.mitigation ? String(parsed.mitigation) : "",
    created_at: new Date().toISOString(),
  };

  if (getDemoUser()) {
    saveLocalIncident(incident);
    return { incident };
  }

  try {
    const { data: row, error } = await supabase
      .from("incidents")
      .insert(incident)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { incident: row };
  } catch {
    saveLocalIncident(incident);
    return { incident };
  }
}

export async function analyzeImportedFile(input: { fileName: string; content: string }) {
  const user = await getCurrentUser();
  const { fileName, content } = z.object({
    fileName: z.string().min(1).max(200),
    content: z.string().min(1).max(200_000),
  }).parse(input);

  const parsed = buildIncidentFromFile(fileName, content);
  const incident = {
    id: crypto.randomUUID(),
    user_id: user.id,
    type: parsed.type,
    severity: parsed.severity,
    status: "open" as const,
    title: parsed.title,
    description: parsed.description,
    source_ip: parsed.source_ip,
    target: parsed.target,
    raw_log: parsed.raw_log,
    ai_analysis: parsed.ai_analysis,
    mitigation: parsed.mitigation,
    created_at: new Date().toISOString(),
  };

  if (getDemoUser()) {
    saveLocalIncident(incident);
    return { incident };
  }

  try {
    const { data: row, error } = await supabase
      .from("incidents")
      .insert(incident)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { incident: row };
  } catch {
    saveLocalIncident(incident);
    return { incident };
  }
}

export async function analyzeImportedApplication(input: {
  appName: string;
  files: { path: string; content: string; skipped?: boolean }[];
}) {
  const user = await getCurrentUser();
  const { appName, files } = z.object({
    appName: z.string().min(1).max(200),
    files: z.array(z.object({
      path: z.string().min(1).max(500),
      content: z.string().max(120_000),
      skipped: z.boolean().optional(),
    })).min(1).max(80),
  }).parse(input);

  const findings: AuditFinding[] = [];
  const scannedFiles = files.filter((file) => !file.skipped).length;
  const skippedFiles = files.filter((file) => file.skipped).length;

  for (const file of files) {
    if (file.skipped) continue;
    const path = file.path.toLowerCase();
    const content = file.content;
    const lower = content.toLowerCase();

    if (path.includes(".env") || path.endsWith("config.json")) {
      findings.push({
        severity: "critical",
        title: "Fichier de configuration sensible importe",
        path: file.path,
        evidence: "Le projet contient un fichier de configuration pouvant exposer des secrets.",
      });
    }

    if (/(api[_-]?key|secret|token|password|passwd)\s*[:=]\s*['"]?[a-z0-9_\-]{12,}/i.test(content)) {
      findings.push({
        severity: "critical",
        title: "Secret potentiel code en dur",
        path: file.path,
        evidence: "Mot cle sensible detecte: api key, secret, token ou password.",
      });
    }

    if (lower.includes("dangerouslysetinnerhtml") || /\beval\s*\(/i.test(content) || lower.includes("innerhtml")) {
      findings.push({
        severity: "high",
        title: "Risque XSS cote application",
        path: file.path,
        evidence: "Utilisation de HTML injecte ou evaluation dynamique de code.",
      });
    }

    if (lower.includes("access-control-allow-origin") && lower.includes("*")) {
      findings.push({
        severity: "high",
        title: "CORS trop permissif",
        path: file.path,
        evidence: "Access-Control-Allow-Origin: * detecte.",
      });
    }

    if (content.includes("http://") && !content.includes("http://localhost")) {
      findings.push({
        severity: "medium",
        title: "Communication non chiffree",
        path: file.path,
        evidence: "URL HTTP detectee hors localhost.",
      });
    }

    if (/\b(select|insert|update|delete)\b[\s\S]{0,80}\+/.test(lower)) {
      findings.push({
        severity: "medium",
        title: "Construction SQL potentiellement dangereuse",
        path: file.path,
        evidence: "Requete SQL construite par concatenation possible.",
      });
    }
  }

  const severityRank: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1 };
  const severity = findings.reduce<Severity>(
    (max, item) => severityRank[item.severity] > severityRank[max] ? item.severity : max,
    findings.length ? "low" : "low"
  );
  const topFindings = findings.slice(0, 12);
  const rawLog = topFindings.length
    ? topFindings.map((f, index) => `${index + 1}. [${f.severity.toUpperCase()}] ${f.title}\n   file=${f.path}\n   evidence=${f.evidence}`).join("\n")
    : files.slice(0, 12).map((f) => `OK ${f.path}`).join("\n");

  const incident = {
    id: crypto.randomUUID(),
    user_id: user.id,
    type: "network_anomaly" as const,
    severity: findings.length ? severity : "low",
    status: "open" as const,
    title: findings.length
      ? `Audit application: ${findings.length} risque(s) detecte(s)`
      : `Audit application: aucun risque critique detecte`,
    description: `Analyse locale du projet "${appName}" sur ${files.length} fichier(s) texte. L'audit cherche des secrets exposes, risques XSS, CORS permissif, HTTP non chiffre et patterns SQL dangereux.`,
    source_ip: "",
    target: appName,
    raw_log: rawLog,
    ai_analysis: findings.length
      ? `L'audit statique a detecte ${findings.length} point(s) de risque. Les elements les plus graves doivent etre corriges avant de presenter l'application comme securisee: retirer les secrets du code, eviter l'injection HTML, limiter CORS et chiffrer les communications.`
      : "Aucun indicateur critique n'a ete detecte par les regles locales. Cela ne remplace pas un scan SAST/DAST complet, mais donne une premiere lecture pour la soutenance.",
    mitigation: findings.length
      ? "- Supprimer les secrets du code et utiliser des variables d'environnement cote serveur\n- Remplacer eval/innerHTML par des APIs sures\n- Restreindre CORS aux domaines autorises\n- Utiliser HTTPS pour les appels externes\n- Parametrer les requetes SQL"
      : "- Completer avec un scan OWASP ZAP sur l'application lancee\n- Ajouter une revue de dependances\n- Verifier les droits d'acces et la configuration de production",
    created_at: new Date().toISOString(),
  };

  const report: AuditReport = {
    id: crypto.randomUUID(),
    appName,
    created_at: incident.created_at,
    scannedFiles,
    skippedFiles,
    findings,
    summary: incident.ai_analysis,
  };
  saveLocalReport(report);

  if (getDemoUser()) {
    saveLocalIncident(incident);
    return { incident };
  }

  try {
    const { data: row, error } = await supabase
      .from("incidents")
      .insert(incident)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { incident: row };
  } catch {
    saveLocalIncident(incident);
    return { incident };
  }
}

export async function listAuditReports() {
  return { reports: listLocalReports() };
}

export async function updateIncidentStatus(input: { id: string; status: IncidentStatus }) {
  const { id, status } = z.object({
    id: z.string().uuid(),
    status: z.enum(statuses),
  }).parse(input);

  if (getDemoUser()) {
    const incidents = listLocalIncidents().map((incident) =>
      incident.id === id ? { ...incident, status } : incident
    );
    writeJson("cybergpt_demo_incidents", incidents);
    return { ok: true };
  }

  try {
    const { error } = await supabase.from("incidents").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch {
    const incidents = listLocalIncidents().map((incident) =>
      incident.id === id ? { ...incident, status } : incident
    );
    writeJson("cybergpt_demo_incidents", incidents);
    return { ok: true };
  }
}

export async function listChatMessages() {
  if (getDemoUser()) return { messages: listLocalChat() };

  try {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(100);
    if (error) throw new Error(error.message);
    return { messages: data ?? [] };
  } catch {
    return { messages: listLocalChat() };
  }
}

export async function sendChatMessage(input: { content: string }) {
  const user = await getCurrentUser();
  const { content } = z.object({ content: z.string().min(1).max(2000) }).parse(input);

  const userMessage: ChatMessage = {
    id: crypto.randomUUID(),
    user_id: user.id,
    role: "user",
    content,
    created_at: new Date().toISOString(),
  };

  if (getDemoUser()) {
    saveLocalChat(userMessage);
  } else {
    const { error } = await supabase.from("chat_messages").insert({
      user_id: user.id,
      role: "user",
      content,
    });
    if (error) saveLocalChat(userMessage);
  }

  const incidents = (await listIncidents()).incidents.slice(0, 10);
  const incidentsSummary = incidents.map(
    (i) => `- [${i.severity?.toUpperCase()}] ${i.type} - ${i.title} (src=${i.source_ip ?? "n/a"}, status=${i.status})`
  ).join("\n") || "Aucun incident recent.";

  const system = `Tu es CyberGpt, analyste SOC IA. Tu reponds en francais, de maniere concise et structuree.
Tu disposes du contexte securite de l'utilisateur ci-dessous. Utilise-le pour repondre.
Donne explications, niveau de risque et actions de mitigation quand pertinent.

INCIDENTS RECENTS:
${incidentsSummary}`;

  const reply = await callAI(system, [{ role: "user", content }]) || [
    "Mode demo actif.",
    "",
    incidents.length
      ? "Priorite: traiter les incidents critiques et eleves, verifier les IP sources, puis appliquer les mitigations indiquees dans le registre."
      : "Aucun incident n'est encore present. Lance un scan depuis le Dashboard pour generer un contexte SOC.",
  ].join("\n");

  const assistantMessage: ChatMessage = {
    id: crypto.randomUUID(),
    user_id: user.id,
    role: "assistant",
    content: reply,
    created_at: new Date().toISOString(),
  };

  if (getDemoUser()) {
    saveLocalChat(assistantMessage);
  } else {
    const { error } = await supabase.from("chat_messages").insert({
      user_id: user.id,
      role: "assistant",
      content: reply,
    });
    if (error) saveLocalChat(assistantMessage);
  }

  return { reply };
}

export async function clearChat() {
  if (getDemoUser()) {
    writeJson("cybergpt_demo_chat", []);
    return { ok: true };
  }

  try {
    const user = await getCurrentUser();
    const { error } = await supabase.from("chat_messages").delete().eq("user_id", user.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch {
    writeJson("cybergpt_demo_chat", []);
    return { ok: true };
  }
}
