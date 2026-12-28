# PromptLandia — recette et réconciliation du 25 décembre

## Décision
Ne pas fusionner ou déployer aveuglément PR #1. Le lot acquisition a passé la CI et la recette locale, mais la production publique a évolué hors du dépôt. Un déploiement complet depuis le repo risquerait de faire disparaître deux pages de suppression de données. Le site et le BFF fonctionnent ; aucune nécessité de redéployer pour les maintenir disponibles.

## Observations natives (25/12)
- GitHub main 49c705bd3b671afeac8e8d825fa5bd9f2dc9b280 ; PR #1 draft, mergeable, head 6a9bd67a4d886f9fa89f2980d8de540794862f99, CI 51606567652 précédemment SUCCESS. Mac offline. Le repo applicatif distinct gloomingagency-prog/promptlandia retourne 404 pour le connecteur, non preuve qu'il n'existe pas.
- Vercel marnwell-studio / production CLI READY dpl_5jn8kz8RQgHLMHyqqdQMM6bYHsLb (pas de SHA Git associé). Les URL https://marnwellstudio.com/ et https://marnwellstudio.com/fr renvoient réellement 200, canonical et hreflang corrects. Le lien Google Play et le mini-défi candidat n'apparaissent pas en production. L'alias www est vérifié, Vercel misconfigured:false, mais ipStatus:required-change ; ne pas modifier DNS tant que le site répond et que la recommandation n'est pas réconciliée avec le compte.
- Vercel BFF production CLI READY dpl_6F4YncgVhx9ni5aDM4YEzxpUNP66, meta Git f492999d083a0807cb931f100f2641e56f4fc367. GET /api/health 200 : environment ok, database connected, auth ready. GET /api/subscription non authentifié 401. Pas de preuve recette Expo/RevenueCat, achat ou inscription.
- Web Analytics activé projet Studio mais source package et HTML ne montrent pas d'instrumentation Web Analytics. Requête Vercel aggregate analytics_pageview.count sur projet Studio du 18–25 déc query 2739427724 retourne data/summary vides ; aucune acquisition, utilisateurs ou vente déduits. La promesse publique sans pistage reste préservée ; ne pas ajouter de télémétrie enfant ou tiers. Données agrégées Play Console/RevenueCat requises.

## Preuve de divergence entre site production et dépôt
Inventaire source CLI Vercel (41 fichiers source hors tsbuildinfo), comparé au SHA-1 des octets texte GitHub main. L'algorithme SHA-1 a été vérifié sur vecteur abc et un fichier production identique ; 33 fichiers correspondent, 6 différent, 2 sont absents du repo. Les deux routes présentes et actives en production HTTP200 `/delete-data` et `/fr/delete-data` sont absentes de main et PR #1. Ne pas supprimer ni modifier ce contenu relevant de l'équipe spécialisée.

| Fichier | SHA-1 contenu Vercel | SHA-1 contenu repo | État |
|---|---|---|---|
| site/next.config.ts | cf52fcd944b1c792af5e74d67e02a6979a6d8461 | 8e49a9a00d669c58a2e114c196db40e68331614e | divergence |
| site/src/app/(en)/delete-data/page.tsx | 52a08b2283aa2ae426ef0b63c2ffaef6418e823e | absent (404) | repo-not-accessible |
| site/src/app/(fr)/fr/delete-data/page.tsx | ea6f9cbeeea93ec52a1eb31829693e58b88a6163 | absent (404) | repo-not-accessible |
| site/src/app/sitemap.ts | 0a2d735093a3147acf403f841302bab1a699c47b | 7a701cb61d1e6737c90b0c2fd9ce4bca5463bbc5 | divergence |
| site/src/lib/textes.en.ts | 5a7c29579e89880b0a7b8e49bad49d678d17a5b5 | d5725f23503f36a8da591ca61c8c930a0063ac37 | divergence |
| site/src/lib/textes.fr.ts | 400bd5ee04edee1ed19c0cf7916f3f4e32149146 | 3fae017dffe736e87485ea637ba0ee2bb367a354 | divergence |
| site/src/lib/textes.ts | ea5a2d1ccaf0eee2ec5e85c4864b9b4e4641469e | 5d4bcd4332e7625403d566099be64f8b2d0b8f56 | divergence |
| site/src/vues/pages.tsx | 7577f5a7103872471dabc4ac7624d632dfbc50f8 | 985cb3bc4ebb982d504784db3be62e45eaecc4a3 | divergence |

Bonne nouvelle : `site/src/lib/studio.ts` et `site/src/vues/accueil.tsx` correspondent exactement à la production avant patch. Les trois dictionnaires FR/EN/types divergent ; les conserver tels qu'ils existent en production et n'y appliquer que les nouvelles clés du mini-défi après vérification. La source Vercel accessible via connecteur est tronquée pour les gros fichiers ; ne pas reconstruire des politiques ou traductions manquantes à partir des fragments.

### Recette de reprise concrète
1. Sur le clone complet Mac correspondant à Marnwell Studio, avérer les SHA-1 des fichiers ci-dessus et les deux routes locales. Si clone contient des changements, les conserver ; ne pas écraser ou faire checkout destructeur.
2. Intégrer d'abord la réconciliation des 8 fichiers (source complète authentique), puis ne reprendre que les ajouts PR #1 (lien exact Play, mini-défi 3 réflexes, 5 fichiers site, CI lock séparé). Rebaser textes/types par hunks ciblés ; contrôler les routes confidentialité, compte et données FR/EN et sitemap.
3. `npm ci`, TSC et build Next, vérifier HTTP200 /, /fr, /delete-data, /fr/delete-data et liens exacts Play/mini-défi, interactions clavier et tailles mobiles ; comparatif des routes avant/après, aucune télémétrie/collecte. Préparer déploiement unique par pipeline CLI existant, sauver référence précédente, relire Current et smoke public après autorisation/gates. Aucun nouveau projet, rattachement Git ou changement DNS.

## Protection artefacts BFF (insuffisance vérifiée, pas preuve de fuite publique)
Inventaire des sources déployées Vercel inclut deux fichiers nommés .env (racine et apps/next). Leur contenu **n'a pas été lu**. Fichier .vercelignore exact prod a des exclusions caches/binaires mais aucune exclusion .env. Cela ne prouve pas une exposition publique ni qu'ils contiennent des secrets, mais c'est une mauvaise propriété du paquet de déploiement. Proposition source ciblée pour le dépôt applicatif authentifié : ajouter à .vercelignore les motifs `.env`, `.env.*`, `**/.env`, `**/.env.*` avant tout futur upload. Préserver les variables Vercel existantes (lecture métadonnées confirme six variables configurées, dont cinq production+preview et une production seulement). Vérifier que toutes les variables réellement nécessaires à la version cible sont injectées depuis le mécanisme sécurisé existant, exclure tout fichier local sensible du manifeste, puis recette preview et health/auth. Pas de rotation, changement env, lecture de valeurs, ni production aujourd'hui. L'équipe spécialisée doit examiner portée de l'ancien artefact et traiter si nécessaire.

## Deuxième application
Aucun GO de build. L'option Atelier Croscel reste expérimentation de demande via canal propre, seuil exploratoire 50 visites du guide, 3 achats réels PDF et 5 retours avant préférence mobile. Cycle commercial 25/12 11h note 0 commandes depuis 21 ; période trop courte et pas d'attribution précise. Padel/Conteur non confirmés ; ne pas rouvrir sans nouvelle preuve. Pas de coût ni sollicitation extérieure.
