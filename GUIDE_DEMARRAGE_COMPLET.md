# Guide complet de demarrage - CyberGPT

Ce guide explique comment installer, configurer, demarrer et tester le projet CyberGPT sur un autre ordinateur.

## 1. Presentation rapide

CyberGPT est une plateforme SOC intelligente pour projet PFE.

Elle permet de:

- importer des fichiers de logs;
- importer une application web;
- analyser des risques de securite;
- generer des incidents cyber;
- consulter un registre d'incidents;
- produire des rapports d'audit;
- discuter avec un chatbot d'aide SOC.

Le projet fonctionne aussi en mode demo local si Supabase ou l'IA ne sont pas disponibles.

## 2. Prerequis

Installer les outils suivants:

| Outil | Role | Version recommandee |
| --- | --- | --- |
| Node.js | Executer le projet React/Vite | 20 ou plus |
| npm | Installer les dependances | Inclus avec Node.js |
| Git | Optionnel pour cloner/copier le projet | Derniere version |
| Chrome ou Edge | Tester l'application | Version recente |
| VS Code | Modifier le code | Version recente |

Verifier l'installation:

```bash
node -v
npm -v
git --version
```

## 3. Ouvrir le dossier du projet

Sur ce PC, le projet se trouve ici:

```text
C:\Users\hp\Downloads\cybergpt\cybergpt-local
```

Ouvrir PowerShell ou le terminal dans ce dossier:

```powershell
cd C:\Users\hp\Downloads\cybergpt\cybergpt-local
```

## 4. Installer les dependances

Executer:

```bash
npm install
```

Sur Windows, si PowerShell bloque `npm`, utiliser:

```bash
npm.cmd install
```

Cette commande installe toutes les dependances definies dans `package.json`.

## 5. Dependances principales

Le projet utilise notamment:

| Dependence | Utilisation |
| --- | --- |
| React | Interface utilisateur |
| Vite | Serveur de developpement et build |
| TypeScript | Typage du projet |
| TanStack Router | Navigation entre les pages |
| TanStack Query | Chargement et cache des donnees |
| Supabase JS | Authentification et base de donnees optionnelle |
| Tailwind CSS | Design |
| Recharts | Graphiques |
| Lucide React | Icones |
| Sonner | Notifications |
| Zod | Validation des donnees |
| Radix UI | Composants UI |

Ces dependances sont deja declarees dans `package.json`.

## 6. Configuration du fichier .env

Creer le fichier `.env` a partir du modele:

```powershell
copy .env.example .env
```

Contenu attendu:

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

Notes importantes:

- Supabase est optionnel pour la demo.
- Si Supabase ne marche pas, l'application passe automatiquement en mode demo local.
- La cle Anthropic est optionnelle.
- Sans cle IA, l'application utilise l'analyse locale et les incidents de demonstration.

## 7. Demarrer l'application

Commande:

```bash
npm.cmd run dev
```

Puis ouvrir dans le navigateur:

```text
http://127.0.0.1:3000
```

Ou:

```text
http://localhost:3000
```

Si le port 3000 est deja utilise:

```bash
npm.cmd run dev -- --port 3001
```

Puis ouvrir:

```text
http://127.0.0.1:3001
```

## 8. Scripts disponibles

Les scripts sont dans `package.json`:

```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "lint": "tsc -b --pretty false"
}
```

Commandes utiles:

```bash
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

## 9. Verification avant demonstration

Avant une soutenance ou une demonstration:

```bash
npm.cmd run lint
npm.cmd run build
```

Si les deux commandes passent, le projet compile correctement.

## 10. Connexion

Aller sur:

```text
http://127.0.0.1:3000/auth
```

Creer un compte avec un email et un mot de passe.

Exemple:

```text
Email: demo@gmail.com
Mot de passe: 12345678
```

Si Supabase est indisponible, CyberGPT active automatiquement le mode demo local.

## 11. Modules de l'application

Apres connexion, les modules principaux sont:

```text
Dashboard
Incidents
Rapports
Chatbot IA
```

### Dashboard

Le Dashboard sert a:

- importer un fichier de logs;
- importer une application web;
- generer un incident demo;
- visualiser les statistiques SOC;
- suivre la repartition des risques.

Boutons disponibles:

```text
Importer un fichier a analyser
Importer une application
Generer un incident demo
```

### Incidents

Cette page affiche les alertes creees.

On y trouve:

- type d'attaque;
- severite;
- statut;
- description;
- log brut;
- analyse;
- mitigation.

Statuts possibles:

```text
open
investigating
mitigated
closed
```

### Rapports

Cette page affiche les rapports d'audit d'application.

Elle contient:

- nom de l'application analysee;
- nombre de fichiers analyses;
- nombre de fichiers ignores;
- risques critiques;
- risques eleves;
- details des vulnerabilites trouvees.

### Chatbot IA

Le chatbot permet de poser des questions comme:

```text
Explique les incidents critiques.
Que dois-je faire en priorite ?
Quels sont les risques detectes ?
Comment corriger les vulnerabilites ?
```

En mode demo, le chatbot donne une reponse locale simplifiee.

## 12. Importer un fichier de logs

Formats acceptes:

```text
.log
.txt
.csv
.json
```

Exemples de contenus detectes:

```text
Failed password for admin from 185.220.101.47
phishing detected suspicious url
port scan detected from 10.0.2.34
```

Resultat:

- CyberGPT analyse le contenu;
- detecte le type de menace;
- cree un incident;
- affiche l'incident dans le Dashboard et dans la page Incidents.

## 13. Importer une application

Dans le Dashboard, cliquer sur:

```text
Importer une application
```

Puis selectionner le dossier d'un projet web.

L'analyse actuelle fonctionne surtout avec:

- React;
- Node.js;
- PHP;
- Java;
- Python;
- HTML/CSS/JS;
- fichiers config;
- fichiers `.env`;
- fichiers SQL.

CyberGPT analyse les fichiers source et cherche:

```text
.env
API keys
tokens
passwords codes en dur
eval()
innerHTML
dangerouslySetInnerHTML
CORS trop ouvert
http:// non securise
requetes SQL dangereuses
```

Resultat:

- un incident est cree dans la page Incidents;
- un rapport detaille est cree dans la page Rapports.

## 14. Limites de l'import d'application

L'import d'application est un audit statique local.

Il ne remplace pas:

- OWASP ZAP;
- Burp Suite;
- Semgrep;
- Trivy;
- Wazuh;
- un antivirus;
- une analyse binaire d'un fichier `.exe`, `.apk` ou `.dll`.

Pour une vraie analyse binaire, il faudrait un backend avec des outils specialises.

## 15. Structure du projet

```text
cybergpt-local/
  package.json
  package-lock.json
  .env.example
  vite.config.ts
  tsconfig.json
  GUIDE.md
  GUIDE_DEMARRAGE_COMPLET.md
  src/
    main.tsx
    router.tsx
    routeTree.gen.ts
    styles.css
    lib/
      cyber.functions.ts
    integrations/
      supabase/
        client.ts
        types.ts
    routes/
      index.tsx
      auth.tsx
      _authenticated/
        route.tsx
        dashboard.tsx
        incidents.tsx
        reports.tsx
        chat.tsx
    components/
      cyber/
      ui/
  supabase/
    migrations/
```

## 16. En cas de probleme

### La page ne se met pas a jour

Faire:

```text
Ctrl + F5
```

### PowerShell bloque npm

Utiliser:

```bash
npm.cmd run dev
```

au lieu de:

```bash
npm run dev
```

### Le port 3000 est occupe

Utiliser:

```bash
npm.cmd run dev -- --port 3001
```

### Supabase affiche Failed to fetch

Ce n'est pas bloquant.

Le projet passe en mode demo local.

### Les dependances sont cassees

Reinstaller:

```powershell
Remove-Item -Recurse -Force node_modules
npm.cmd install
```

Si necessaire:

```powershell
Remove-Item -Force package-lock.json
npm.cmd install
```

## 17. Commandes minimales pour une autre personne

```powershell
cd C:\Users\hp\Downloads\cybergpt\cybergpt-local
npm.cmd install
copy .env.example .env
npm.cmd run dev
```

Puis ouvrir:

```text
http://127.0.0.1:3000
```

## 18. Explication courte pour le PFE

CyberGPT est une plateforme SOC intelligente inspiree des outils SIEM/SOC et des scanners comme OWASP ZAP.

Elle permet:

- l'import de logs;
- l'import d'applications web;
- l'analyse locale de risques;
- la generation d'incidents;
- la consultation d'incidents;
- la production de rapports;
- l'aide a la mitigation.

Objectif PFE:

```text
Concevoir et realiser une plateforme d'aide a la detection, l'analyse et la reponse aux incidents de cybersecurite.
```

## 19. Limites a presenter au jury

Le projet est un prototype PFE.

Limites:

- l'analyse est statique et locale;
- pas de vrai scan reseau actif;
- pas de scan binaire `.exe` ou `.apk`;
- pas encore de connexion a un SIEM reel;
- pas encore d'integration directe OWASP ZAP;
- les appels IA doivent etre deplaces cote backend en production.

Perspectives:

- integration OWASP ZAP;
- integration Semgrep;
- integration Trivy;
- connexion Wazuh ou Elastic;
- export PDF des rapports;
- gestion avancee des roles;
- tableau de bord temps reel connecte a des logs reels.
