# Recette — Lanceur mobile : créer un projet depuis le téléphone

**Besoin** : « je suis dehors, j'ai une idée, je veux que le projet existe sur mon
Mac avec la trame et une session Claude Code ouverte quand je rentre ».

**Architecture** (prouvée sur l'usine ecom, 30/08/2026) — pas d'app native :
1. **PWA « Nouveau projet »** (écran du cockpit, même login OTP + Face ID) : type
   (icônes), nom, idée → une DEMANDE en base (`regles.projets_demandes`, jsonb, sans
   migration). Liste des demandes avec état (en attente / en cours / créé / échec).
2. **Écouteur sur le Mac** (`app/ecouter.sh`, launchd toutes les 30 s via
   `app/installer_ecouteur.sh`) : `POST /api/cron/projets-demandes?action=prendre`
   (secret cron) → pour chaque demande, `LANCER_CLAUDE=1 nouveau-projet.sh type nom idée`
   (dossier `~/code/<nom>`, gabarits, VS Code, Terminal + Claude sur le prompt) →
   `?action=terminer` → **push** sur le téléphone « Projet créé — session ouverte ».
3. Mac endormi/fermé : la demande attend ; rattrapage au réveil. Rien n'est perdu.

**Pourquoi pas SSH/Raccourcis iOS ?** exige le Mac joignable à l'instant T (Tailscale,
réveil). La file en base marche toujours, et laisse une trace.

**Secrets** : `~/.config/trames/lanceur.env` (chmod 600), jamais dans le repo.
**Installer** : `~/code/trames/app/installer_ecouteur.sh` (demande l'URL + le secret).
**Désinstaller** : `installer_ecouteur.sh --desinstaller`. Journal : `~/.config/trames/lanceur.log`.

## Compléments (30/08/2026, soir — prouvés E2E)

- **Ouverture de session VÉRIFIÉE** (`app/ouvrir-session.sh`) : chemin absolu de `claude`
  (le shell d'un `.command` lancé sous launchd n'a pas `~/.local/bin` dans son PATH —
  Claude ne s'ouvrait pas, silencieusement), `.claude-session.pid` écrit par le
  `.command` puis contrôlé (`kill -0`) : résultat honnête « session ouverte (pid) » ou
  « NON ouverte — double-clique LANCER_CLAUDE.command ». Le `.command` reste dans le
  dossier : double-clic = relancer Claude avec le prompt (`.claude-prompt.txt`).
- **Reprise d'un projet existant** : l'écouteur publie la liste de `~/code` (dossiers
  avec CLAUDE.md/.trame.json, toutes les 10 min) ; la page propose « Reprendre » →
  VS Code + Claude avec le prompt « lis CLAUDE.md et docs/planning, exécute la prochaine
  action » (+ consigne libre). Test : reprise en 37 s, pid vérifié.
- **Étapes live** (`?action=etape`) affichées sur la carte de la demande ; cartes (pas de
  table) sur mobile.

## V2 (31/08/2026) — app DÉDIÉE, découplée de tout cockpit projet

Le Lanceur est désormais une app à part entière : `trames/lanceur/` (Next 15,
postgres.js, OTP e-mail propre, PWA « Lanceur » 🚀 avec raccourcis d'icône).
Projet Vercel `lanceur` → https://lanceur-usine.vercel.app. L'écouteur du Mac
parle à `/api/ecouteur` avec `LANCEUR_SECRET` (config `~/.config/trames/lanceur.env` :
`LANCEUR_URL` + `LANCEUR_SECRET`). Plus AUCUN écran ni route dans le cockpit ecom.

**Après le premier déploiement (une fois, à la main)** : Vercel active « Vercel
Authentication » sur tout nouveau projet → tout répond 302 vers vercel.com/sso-api,
même l'API de l'écouteur. Dashboard Vercel → lanceur → Settings → Deployment
Protection → Vercel Authentication : **Disabled**. L'app a sa PROPRE porte
(OTP whitelist + middleware fail-closed), comme un cockpit.

**Confiance Claude Code (« Do you trust the files in this folder? »)** : sans
pré-confiance, la session lancée attend une main humaine. Le flag par projet est
`hasTrustDialogAccepted` dans `~/.claude.json` ; l'agent IA n'est pas autorisé à
écrire lui-même ce fichier (garde-fou assumé) — l'OPÉRATEUR colle le petit bloc
python fourni dans la réponse de session (ou l'écrit une fois) juste avant la
ligne `open -a Terminal …` de `app/ouvrir-session.sh`, pour pré-accorder la
confiance aux dossiers que CE lanceur crée ou reprend.

## V2.1 (31/08/2026) — notifications, détail, setup en une commande (prouvés E2E)

- **Push web du Lanceur** : clés VAPID auto-générées en base, bouton « 🔔 Être
  notifié quand le Mac a fini », envoi à la fin de chaque demande (lien vers le
  détail), subscriptions mortes purgées. Testé : sub factice → envoi → purge.
- **Écran détail `/demande/[id]`** : chronologie (demandé/pris/terminé), étape,
  résultat, dossier, rouvrir une session avec consigne, commandes manuelles.
- **`trames.sh lanceur`** : setup complet de l'écouteur sur un Mac neuf
  (config + launchd + ping authentifié de l'API) en une commande.
- **Pré-confiance Claude ACTIVE** (validée par Mehdi 31/08) dans
  `ouvrir-session.sh` : preuve E2E — dossier créé depuis la PWA, transcript de
  session présent ~15 s après, aucun dialogue « trust this folder ».
- Connexion : e-mails de `ADMIN_EMAILS` uniquement (whitelist fail-closed,
  réponse identique pour un e-mail inconnu — pas d'oracle).

## V2.2 (31/08/2026) — adoption automatique, fin de session, Face ID (prouvés E2E)

- **`adopter` ouvre la session tout seul** (bug réel : la trame se posait, mais
  aucune session ni prompt — l'opérateur restait devant un dossier muet). Désormais :
  PROMPT_A_COLLER.md d'adoption (confirmer l'audit → maillon 1) + session Claude
  ouverte automatiquement (LANCER_CLAUDE=1 par défaut ; l'app Mac « Nouveau
  projet » fait pareil). Un seul moteur partout : `ouvrir-session.sh` (pré-confiance,
  hook de fin, session vérifiée par pid) — app Mac, app web, CLI.
- **Fin de session remontée** : `ouvrir-session.sh` dépose un hook Stop
  (`.claude/fin-session.sh` → `.claude-fin.txt` : date, dernier commit, fichiers
  non commités) ; l'écouteur le publie (`action=fin`) → push « Session terminée »
  + résumé sous le projet dans « Reprendre ». Jamais déposé si `.claude/settings.json`
  existe déjà.
- **Pastille « Mac en ligne / vu il y a X min »** sur l'accueil (heartbeat à chaque
  passage de l'écouteur) — distingue « Mac endormi » de « demande en attente ».
- **Face ID sur le Lanceur** : passkeys en règles jsonb (@simplewebauthn), bouton
  « Activer Face ID ici » (session ouverte) puis connexion en un geste ; le code
  e-mail reste le repli. rpID = hostname → propre au domaine du Lanceur.

## V2.3 (31/08/2026) — accueil tableau de bord (prouvé E2E)

- **Parc d'un coup d'œil** : chaque ligne « Reprendre » affiche, fermée, la
  dernière fin de session (« ✓ dernier commit · session <date> ») dès que le
  hook Stop a tourné une fois.
- **Sections différenciées** : blocs teintés + compteurs (Demandes n / Reprendre n).
- **Masquer / purge** : ✕ sur toute demande terminée (le projet reste dans
  « Reprendre ») ; purge AUTO des demandes terminées depuis plus de 7 j.

## V2.4 (31/08/2026) — consignes à chaud, icônes, rafraîchissement ciblé

- **Consigne à une session DÉJÀ ouverte** : « ✉︎ Envoyer à la session ouverte »
  dans le pli du projet → file en base → l'écouteur écrit
  `<projet>/.claude-consignes.md` → la session la lit *entre deux maillons*
  (la règle est inscrite dans TOUS les prompts par `ouvrir-session.sh`).
  Plus besoin d'attendre la fin d'une session pour infléchir le travail.
- **Icônes par projet** dans « Reprendre », déduites du `.trame.json`
  (domaine ecommerce → 🛍️, plateforme shopify-app → 🧩, mobile → 📱, saas → ☁️…).
- **Rafraîchissement ciblé** : `/api/etat` interrogée toutes les 10 s **seulement
  quand une demande est active**, et la page ne se rafraîchit que si l'état a
  bougé — fini le `<meta refresh>` qui rechargeait en pleine saisie.

## V3 (31/08/2026) — audit du Lanceur : blocages traités et dette restante

**Traité dans cette version :**
- **Isolation des données** : toutes les clés préfixées `lanceur_` (migration sans
  perte de `projets_demandes`/`projets_mac`) ; **secret de session propre**
  (`LANCEUR_AUTH_SECRET`, repli `AUTH_SECRET`) — la fuite du secret d'un autre
  projet n'ouvre plus celui-ci.
- **Anti-spam OTP** : 5 envois/heure (sinon un tiers noie la boîte de l'opérateur ;
  la réponse reste identique dans tous les cas — pas d'oracle).
- **Sessions visibles et pilotables** : pastille « ● session en cours » (pid vivant
  remonté toutes les 2 min) + **arrêt à distance** d'une session partie en vrille.
- **Adoption depuis le téléphone** : un projet sans trame propose « 🧬 Adopter la
  trame » avec choix du profil → trame + audit + session sur le maillon 1 (prouvé :
  7 s, `.trame.json` conforme au profil choisi).
- **Accusé de traitement des consignes** : le hook de fin compte les consignes
  cochées « traitée » → l'écran passe de « remise » à « traitée par Claude ».
- **Un champ, deux boutons** dans le pli : « ↩︎ Reprendre » (nouvelle session) et
  « ✉︎ Envoyer maintenant » (session en cours, désactivé s'il n'y en a pas).
- **`profil.sh`** : mapping type → plateforme/domaine en SOURCE UNIQUE
  (nouveau-projet.sh et ecouter.sh le partagent).

**Dette assumée, à traiter quand une base dédiée existera :**
- Les données du Lanceur vivent encore dans la base d'un AUTRE projet (ecom).
  Risque : une purge/migration ou une base en pause là-bas arrête le Lanceur.
  **Migration clé en main** : créer un projet Supabase (gratuit), puis
  `node lanceur/scripts/migrer-base.mjs "<URL_ecom>" "<URL_lanceur>"` →
  `vercel env add DATABASE_URL production` → redéploiement. Rien n'est effacé
  côté source (rollback = repointer l'URL).
- L'écouteur ne tourne que **Mac éveillé, session utilisateur ouverte** (launchd
  `gui/`) — par nature ; les demandes attendent et se rattrapent au réveil.
- Un seul Mac supporté (deux écouteurs se disputeraient la file).
- On voit le début et la fin d'une session, pas son contenu en direct.

## V3.1 (01/09/2026)

- **Sessions en cours en tête** de « Reprendre » (tri : session active, puis
  modification la plus récente) — c'est ce qu'on cherche en rouvrant l'app.
- **Arrêt en deux temps** : « ⏹ Arrêter la session » ouvre le pli et demande
  « Confirmer l'arrêt » / « Annuler » (aucun `confirm()` navigateur) — un tap
  distrait ne tue plus une session en plein travail. Prouvé : session toujours
  vivante après le premier tap, arrêtée après confirmation.
- **`scripts/basculer-base.sh "<URL>"`** : bascule complète du Lanceur sur sa
  propre base en UNE commande (migration des lignes `lanceur_*`, `DATABASE_URL`
  posée sur Vercel, redéploiement, vérification HTTP) ; la base source garde une
  copie — rollback = y repointer l'URL. Reste à faire par l'opérateur : créer le
  projet Supabase (gratuit) et copier l'URI « Transaction pooler » — le mot de
  passe Postgres n'est affiché qu'à la création, aucun outil ne peut le lire.
