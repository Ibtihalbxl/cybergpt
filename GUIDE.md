# CyberGPT - Guide PFE

CyberGPT est une plateforme SOC intelligente pour projet de fin d'etudes. Elle simule et analyse des incidents de cybersecurite, centralise les alertes, propose des mitigations, et fournit un assistant conversationnel pour aider l'analyste SOC.

## 1. Objectif du projet

Le projet repond a une problematique claire:

> Comment assister un analyste SOC dans la detection, la priorisation et la comprehension rapide des incidents de securite grace a une interface web et a l'IA?

CyberGPT couvre trois familles d'attaques:

| Type | Exemple detecte | Interet SOC |
| --- | --- | --- |
| Brute force | Tentatives SSH/RDP repetees | Identifier un acces initial potentiel |
| Phishing | Domaine look-alike, collecte d'identifiants | Proteger les utilisateurs et comptes sensibles |
| Anomalie reseau | Scan horizontal, trafic suspect | Detecter la reconnaissance et le mouvement lateral |

## 2. Fonctionnalites principales

- Authentification utilisateur avec Supabase.
- Tableau de bord SOC avec statistiques, score de risque et flux d'incidents.
- Generation d'incidents realistes par IA ou par mode demo local.
- Registre d'incidents avec filtres par type, statut et severite.
- Detail d'incident: description, analyse, log brut et plan de mitigation.
- Mise a jour du cycle de vie: `open`, `investigating`, `mitigated`, `closed`.
- Chatbot CyberGPT avec contexte des derniers incidents.
- Isolation des donnees par utilisateur grace aux politiques RLS Supabase.

## 3. Architecture technique

```text
cybergpt-local/
  src/
    routes/
      index.tsx                 page publique
      auth.tsx                  connexion / inscription
      _authenticated/
        route.tsx               layout SOC protege
        dashboard.tsx           tableau de bord
        incidents.tsx           registre d'incidents
        chat.tsx                assistant SOC
    lib/
      cyber.functions.ts        logique incidents, chat, IA/demo
    integrations/supabase/
      client.ts                 client Supabase
      types.ts                  types de base de donnees
    components/cyber/           composants metier SOC
    components/ui/              composants UI reutilisables
  supabase/
    migrations/                 schema SQL, RLS, index
```

Stack utilisee:

| Technologie | Role |
| --- | --- |
| React 19 | Interface utilisateur |
| Vite | Build et serveur de developpement |
| TanStack Router | Routage type-safe |
| TanStack Query | Cache et synchronisation des donnees |
| Supabase | Authentification, base PostgreSQL, RLS |
| Recharts | Graphiques |
| Tailwind CSS | Design system |
| Lucide React | Icones |
| Anthropic Claude | Mode IA optionnel |

## 4. Installation

Prerequis:

- Node.js 20 ou plus.
- npm.
- Un projet Supabase.

Etapes:

```bash
npm install
cp .env.example .env
npm run dev
```

Configurer `.env`:

```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=votre_cle_publishable_ou_anon
VITE_ANTHROPIC_API_KEY=sk-ant-... # optionnel
```

Appliquer la migration SQL dans Supabase:

```text
supabase/migrations/20260602130242_e92839e6-1184-46ef-9d45-f77ff879159e.sql
```

Activer `Email/Password` dans Supabase Authentication.

## 5. Mode demo et mode IA

CyberGPT fonctionne dans deux modes:

| Mode | Condition | Comportement |
| --- | --- | --- |
| Demo | Pas de `VITE_ANTHROPIC_API_KEY` | Genere des incidents locaux realistes |
| IA | Cle Anthropic configuree | Genere l'analyse via le modele Claude |

Le mode demo est important pour la soutenance: il evite qu'une panne de quota, de reseau ou de cle API bloque la demonstration.

Point de securite a expliquer au jury:

- Dans ce prototype, la cle IA est une variable `VITE_*`, donc visible cote navigateur.
- C'est acceptable uniquement pour une demo locale encadree.
- En production, l'appel IA doit etre deplace vers une API backend ou une Supabase Edge Function.

## 6. Scenario de demonstration PFE

1. Ouvrir l'application et creer un compte.
2. Aller au Dashboard.
3. Lancer un scan IA global ou un scan par type d'attaque.
4. Montrer les cartes statistiques, le score de risque et le flux live.
5. Ouvrir le registre Incidents.
6. Filtrer par type ou statut.
7. Ouvrir un incident et expliquer:
   - la severite;
   - le log brut;
   - l'analyse IA;
   - les mesures de mitigation.
8. Changer le statut vers `investigating`, puis `mitigated`.
9. Ouvrir le Chatbot IA et demander:
   - "Explique les incidents critiques en cours";
   - "Que dois-je faire en priorite?";
   - "Quels IOC dois-je surveiller?".

## 7. Adaptation au rapport PFE

Titre possible:

> Conception et realisation d'une plateforme SOC intelligente pour la detection et l'analyse d'incidents de cybersecurite assistee par IA.

Problematique:

> Les equipes SOC recoivent un volume important d'alertes. Le tri, la comprehension et la priorisation prennent du temps. Le projet propose une application web qui centralise les incidents, les enrichit par IA et guide la reponse.

Apports du projet:

- Centralisation des alertes.
- Priorisation par severite.
- Explication en langage naturel.
- Plan de mitigation actionnable.
- Historique par utilisateur.
- Interface adaptee au travail d'un analyste SOC.

Limites a presenter honnetement:

- Les incidents sont simules ou generes par IA, pas encore connectes a un SIEM reel.
- L'appel IA doit etre securise cote backend pour une mise en production.
- Les graphiques sont orientes demonstration et peuvent etre enrichis par des donnees temporelles reelles.

Perspectives:

- Connexion a Wazuh, Elasticsearch/OpenSearch, Graylog ou Splunk.
- Import de logs Syslog, firewall, Windows Event Logs ou CloudTrail.
- Ajout d'un moteur de correlation.
- Export PDF des rapports d'incident.
- Gestion des roles: analyste, superviseur, administrateur.
- Notifications email ou webhook.

## 8. Verification

Commande de build:

```bash
npm run build
```

Commande de developpement:

```bash
npm run dev
```

URL locale par defaut:

```text
http://localhost:3000
```
