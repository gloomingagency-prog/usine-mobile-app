# Leçons de terrain — synthèse transverse des projets (2026)

> Capitalisation du 30/08/2026 sur les mémoires et registres de TOUS les projets
> locaux : DelivUp, CartCall AI, Aramco SLS, Une Chance (muslimcitadel), Tarlim,
> TrustVibe, usine apps mobiles, usine apps Shopify, usine ecom. Chaque règle a
> été payée au moins une fois. À relire au jour 1 de tout projet — puis
> `amelioration-continue` à chaque session.

## ⭐ Les 10 à ne jamais oublier (extrait — relire à CHAQUE session)
1. 🔴 Un push n'est jamais une mise en ligne : vérifier READY. (12)
2. 🔴 Migration appliquée AVANT le code qui s'en sert ; l'agent l'applique lui-même. (15)
3. 🔴 Quotas connus avant qu'ils mordent ; pousser en lot ; jobs longs hors serverless. (13)
4. 🔴 L'IA ne décide jamais d'une donnée métier ; l'argent a un gate humain. (24)
5. 🔴 Un « Fait » coché n'est pas vérifié ; chercher les instances sœurs du défaut. (3)
6. 🔴 Tester le VRAI chemin avec de vraies valeurs ; la capture prouve. (4)
7. 🟠 Challenger avant de construire, y compris son propre code ; construire l'évident. (1)
8. 🟠 Calibrer un seuil par la donnée, jamais par le prompt. (25)
9. 🟠 Marché prouvé + amélioration réelle + tête de pont — jamais un clone moins cher. (30)
10. 🟠 Finition avant livraison ; le bon contenu au bon écran ; jamais de sonde en boucle sur la prod. (8, 10, 20)

Gravité : 🔴 bloquant (prod, argent, sécurité) · 🟠 important (qualité, méthode) · 🟢 confort.

## A. Méthode de travail avec l'agent
1. **Challenger avant de construire, à chaque itération** — y compris son propre
   code de la veille ; simuler le premier usage ; construire l'évident dans la
   même livraison (DelivUp, CartCall, usine mobile).
2. **Analyser les commits et le schéma AVANT tout chantier** (`git pull --rebase`,
   lire la zone visée, vérifier que le besoin existe encore) ; re-pull avant push
   (DelivUp, équipe multi-dev).
3. **Un « Fait » coché n'est pas un état vérifié** : re-vérifier, et chercher les
   instances sœurs du même défaut sur tout le code — un fix appliqué à une route
   manque souvent sa jumelle (Aramco SLS : 32 items « faits », plusieurs faux).
4. **Tester le VRAI chemin, avec de vraies valeurs** : un test qui n'emprunte pas
   le mécanisme réel donne un faux vert ; plusieurs bugs de production n'ont été
   trouvés qu'en EXÉCUTANT le flux de bout en bout (SLS, Une Chance).
5. **Le document le plus récent fait foi** en cas de conflit entre briefs — appliquer
   en signalant l'écart, ne demander que si le récent est ambigu (DelivUp).
6. **Un brief externe se challenge aussi** (SQL/architecture d'un tiers) : adapter à
   l'architecture réelle en expliquant l'écart, jamais implémenter aveuglément.
7. **Livrables dans le repo ou le back-office du projet**, jamais sur un hébergement
   externe (règle constante sur tous les projets).
8. **Finition avant livraison** : libellés humains, boutons disabled sans prérequis,
   mobile/iPhone réel, fuseau explicite, charte — un détail brut discrédite tout
   (DelivUp, critique frontale 18/07).
9. **Ne pas cacher une capacité derrière un « mode simplifié »** : masquer un choix
   de production est indistinguable d'un bug (DelivUp, ⚙ catégorie).
10. **UI = modèle mental de l'utilisateur**, jamais les concepts internes ; le bon
    contenu au bon écran (coûts/marge = admin seulement, jamais côté client)
    (DelivUp, CartCall).
11. **Consolider périodiquement** : reformuler avant de coder, un seul chantier
    après un retour d'incompréhension, relecture des données réelles avant commit.

## B. Déploiement, infra, sécurité
12. **Un push n'est jamais une mise en ligne** : vérifier READY ; 19 déploiements
    morts en silence ont figé une app un jour (DelivUp).
13. **Quotas connus AVANT qu'ils mordent** : Vercel Hobby = 100 déploiements/jour
    (les annulés comptent), 4 h CPU/mois, 300 s/fonction → pousser EN LOT, un
    push par lot vérifié ; ne jamais re-proposer l'upgrade quand la décision est
    prise (CartCall : prod figée 24 h ; ecom : jobs tués).
14. **Capturer le CODE DE SORTIE du script de vérification** (`; echo $?`), jamais
    le piper vers grep — un pipe renvoie 0 même si tsc échoue (CartCall).
15. **Migration appliquée AVANT le code qui s'en sert** ; selects explicites sur
    les tables récemment migrées ; l'agent applique lui-même les migrations avec
    les env fournies, jamais « demander à l'opérateur de pousser » (DelivUp
    03/08 : /visuels 500 pendant 25 min).
16. **Sécurité base par script idempotent rejoué** (RLS deny-all, buckets privés)
    chaîné à chaque migration — jamais à la main (Une Chance).
17. **Config sensible côté serveur, jamais en constante frontend** (types de
    fichiers autorisés, rôles, quotas) ; un rôle se vérifie, pas seulement une
    session (SLS : escalade par substring, endpoints sans auth).
18. **Secrets de session déterministes et partagés** entre middleware Edge et
    Node — sinon boucle de login sans erreur 500 (CartCall).
19. **Deux apps déployées séparément restent découplées** même en monorepo ; toute
    modification traversante s'annonce (quoi, impacts, risque) avant d'agir
    (DelivUp).
20. **Jamais de sondes en boucle contre la prod** ; reproduire en local, une
    vérification à la fois ; réglages hébergeur avec accord (usine apps Shopify).
21. **Ne jamais créer/modifier quoi que ce soit sur l'infra d'un AUTRE projet ou
    d'un associé** (instance n8n partagée, base d'un autre projet dans un .env) —
    isoler strictement (CartCall, usine mobile).
22. **Commits signés avec l'auteur attendu** : un autre auteur bloque le
    déploiement (usine mobile, deploy BLOCKED).
23. **Le surveillant ne partage jamais le chemin des surveillés** (crons muets 16
    jours) : heartbeat en base + « silencieux > 2× la cadence = panne ».

## C. Produit, IA, décisions
24. **L'IA ne décide jamais d'une donnée métier** (statut, match, montant, prix) :
    le code calcule, l'humain tranche ce qui engage ; toute sortie IA vue par un
    client passe par QA + gate OU repli factuel par code (constante).
25. **Calibrer par la donnée** : un seuil se juge sur son pouvoir prédictif mesuré
    (score ≥ 70 sans valeur ; le signal factuel `invented_items` à 31 % de
    précision vs 3 % de base) — ne jamais assouplir ni raisonner sur le prompt
    (DelivUp).
25bis. **Faire noter par une IA : ANCRER L'ÉCHELLE, puis mesurer si elle
    SÉPARE.** Sans barème explicite (« que vaut 20, 50, 80 ? »), un modèle se
    réfugie dans la moyenne basse : 56 notes émises, aucune > 42, pour un seuil
    de feu vert à 55 — le verdict était arithmétiquement décidé d'avance, et
    zéro feu vert en 14 dossiers passait pour de la rigueur. Un correcteur sans
    barème note bas, comme un humain. Deux corollaires payés le même jour :
    réancrer l'échelle SANS recalibrer les seuils déplace le défaut (le juge est
    alors passé à 0 refus) ; et ce qu'on surveille n'est pas la sévérité mais le
    POUVOIR DISCRIMINANT — un juge qui refuse tout et un juge qui accepte tout
    ne trient ni l'un ni l'autre. Versionner la calibration dans chaque verdict,
    et pouvoir rejouer le seul CALCUL quand un seuil change (les notes, elles,
    n'ont pas bougé) (usine mobile, 01/09/2026).
26. **Fonctionnalités LLM robustes** : modèle par environnement, déterministe +
    LLM-juge, jamais silencieux, coût maîtrisé (CartCall).
27. **Notifications = événements rares** : jamais un e-mail par commission (« 300
    commissions = 299 mails pour rien ») ; seuils, digests conditionnels ; un
    signal humain (guru dormant) ne se templatise pas (CartCall).
28. **Actions automatisées = taxonomie fermée** ; pouvoirs revalidés en base ;
    autonomie gagnée sur mesures J+7, jamais sur confiance (usine ecom, Une Chance).
29. **Sur iOS, ne jamais promettre « corrigé » sans test sur l'appareil réel** ;
    un texte de référence (Coran) ne se corrige jamais « à l'œil » — la police se
    patche, le texte reste authentique (Une Chance).

## D. Marché et rentabilité
30. **Thèse de marché : prouvé + amélioration réelle + beachhead** — jamais un
    clone moins cher ; un incumbent fort n'est pas un kill automatique si la
    tête de pont (produit, tendance, géo) est réelle (usine apps Shopify).
31. **Le wedge est sacré** : chaque écart se justifie contre les plaintes MINÉES
    des concurrents (PromptLandia vs codeSpark) ; pas de dark pattern, jamais.
32. **Positionnement par ce qu'on ne fait pas** : détecter et informer, laisser le
    marchand résoudre ; intégrations plutôt que tout faire (CartCall SAV).
33. **Le registre culturel du marché prime sur la conversion** : le voicemail
    commercial est « trop forcé » en FR/EU — abandonné, ne pas re-proposer.
34. **Marketing factuel, forme ambitieuse** : la qualité perçue vend ; survendre
    = mentir, pas marketer (usine apps Shopify).
35. **Un service communautaire n'est pas un business** : offre unique assumée,
    prioriser confiance/confidentialité/maintenabilité sur le revenu quand c'est
    la mission (Une Chance) — l'exigence de qualité reste la même.
36. **Rentabilité = marge nette par vente encaissée**, taxes de transaction,
    retours et SAV inclus ; re-jouer le stock à chaque changement de modèle ;
    purger les non-viables ; prix plausibles ; CAC/CPC à côté de la marge ;
    doctrine commerce dans l'absolu (usine ecom).
37. **North star = le 1-clic** : tout ce qui rapproche du lancement autonome
    passe avant ; la première boutique/app est le terrain d'apprentissage dont
    chaque manque devient une capacité codée (usines).
38. **Faire PERCER plutôt que maximiser le MRR** (loi de puissance des stores :
    top 5 % ≈ 400× le bas) : multiplier les tickets à coût marginal ≈ 0, tuer
    vite, doubler sur ce qui prend — chaque app garde son seuil de rentabilité
    (usine mobile, doctrine portefeuille).
39. **« Mieux pour moins cher » avec 3 garde-fous** : le prix bas ne crée pas la
    distribution ; le « mieux » est le moat, le prix l'accélérateur ; moins cher
    ≠ gratuit total (paywall honnête convertit ~5× mieux qu'un freemium flou).
40. **Mesurer la FORME du moat (part leader + HHI)**, pas sa taille ; chaque
    nouveau produit repart à zéro avis → tête de pont identifiée AVANT le build
    (usine apps Shopify).
41. **Les règles de plateforme se durcissent** (Apple 4.3(b) juin 2026 : retrait
    rétroactif ; Play : 12 testeurs/14 j pour les comptes personnels) : vérifier
    à date, protéger le COMPTE avant l'app (jamais de gimmick parmi les premières
    publications).

## E. Chaînes, contrôles et instruments (usine mobile, 09/2026)
42. **Une chaîne qui exige un clic humain à un maillon s'ARRÊTE à ce maillon** :
    99 entrées en attente en amont, zéro en aval, un cron qui tournait chaque
    heure pour écrire « rien à faire » — pendant des jours, sans que rien ne le
    signale. On ne fait jamais un geste quatre-vingt-dix-neuf fois. Tout maillon
    intermédiaire se franchit par le CODE avec un seuil explicite ; l'humain
    reste là où il engage l'ARGENT, pas là où il transporte des données.
43. **Un script qui annonce le succès sans le CONSTATER ment** — « franchi »
    écrit quatre fois de suite sur un écran immobile. Constater l'EFFET (l'écran
    a changé, le champ contient la valeur), jamais l'action. Et ÉCHOUER plutôt
    que livrer : le même script a produit une capture au champ vide après avoir
    signalé trois échecs, image qui serait partie sur une fiche de store.
44. **Un tableau de contrôle qui se DÉFAUSSE ne contrôle rien** : « inconnu »
    parce qu'il lisait un disque absent de l'hébergeur, « à re-tester
    toi-même » sur des URL testables en trois requêtes. Vérifier DEPUIS LÀ OÙ
    L'OUTIL TOURNE. Ce que la machine peut prouver, elle le prouve ; le reste
    est marqué non vérifié, jamais supposé bon — un tableau vert obtenu par
    optimisme est pire qu'aucun tableau, c'est celui qu'on croit.
45. **L'INSTRUMENT de mesure est suspect au même titre que ce qu'il mesure** :
    un garde-fou qui alerte sur le mauvais proxy (amplitude au lieu de la
    répartition), un banc qui compte des liens de texte comme cibles tactiles et
    crie « 114 » là où il y en a trois, un `uiautomator` qui restitue la fenêtre
    du clavier au lieu de l'app. Corriger l'indicateur — jamais le faire taire —
    et seulement quand une mesure INDÉPENDANTE le contredit. Un instrument qui
    crie au loup, on cesse de l'écouter.
46. **Un geste manuel dans un workflow produit un artefact qui ne se refait
    jamais** : des captures de store à douze jours de retard parce qu'un script
    disait « changer la langue à la main ». Si le sélecteur existe dans le
    produit, le script le pilote — en s'accrochant aux libellés que le produit
    ne traduit PAS.
47. **Un VERDICT n'est pas une CONSIGNE** : « PIVOT 33 % » dit où en est un
    dossier, jamais ce qu'on en fait. Dériver PAR CODE le geste qui suit en
    nommant ce qui bloque, et dire explicitement quand il n'y a RIEN à faire —
    sinon on rouvre dix fois un dossier clos. Corollaire : un compteur qui
    GONFLE la charge (13 « à trancher » dont 10 déjà refusés) finit ignoré, et
    c'est alors le vrai travail qu'on rate.
48. **Le silence doit valoir « rien à signaler »** dans un cockpit : une section
    sans rien à dire ne s'affiche pas. 98 entrées non triées en cartes pleines
    faisaient 35 écrans de téléphone ; 50 lignes toutes « conformes » n'en
    apprenaient aucune. Mesuré après refonte : accueil 6,1 → 1,2 écran.
49. **Une maintenance ne prend pas le verrou de la PRODUCTION**, et ce qui n'est
    pas périodique n'a pas de cadence attendue — sinon le surveillant le déclare
    muet dès le lendemain. Une fausse alerte de plus est une vraie alerte de
    moins.
50. **Chercher `rgba(255,255,255` après tout changement de thème** : un bouton
    hérité d'une maquette sombre devient invisible en clair. Ce n'est pas
    cosmétique — un bouton « copier » invisible, c'est une valeur retapée à la
    main, et une dénomination légale saisie de travers dans le formulaire qui
    commande toute la chaîne du store.
