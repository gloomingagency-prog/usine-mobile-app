# PromptLandia — recette du site réconcilié 25 décembre

## Décision
PR #1 a avancé sans fusion vers 6de9b09de536f796999e1ea7263fbb4ad54dd2e2 (parent doc 286bbaf80effdd81aa16e3f607c3b126c7ecf288). Les 8 fichiers de production retrouvés sur le Mac sont réconciliés : six modifications et deux routes présentes. Les trois dictionnaires FR/EN/types reprennent exclusivement les ajouts mini-défi, sans écraser les chaînes de suppression de données. Le site et les pages juridiques réels restent préservés ; aucune mise en production ni modification BFF.

## Preuves
- GitHub CI 51771867977 SUCCESS exact 6de9b09, main 49c705bd inchangé, PR draft. 42 blobs site exacts vérifiés par SHA Git et taille, aucun secret.
- Cloud npm ci cache writable PASS 29 packages, TSC sans émission PASS, Next webpack build 25/25 PASS. Warning metadataBase préexistant ; canonical vérifié.
- Next start et GET locaux 20/20 HTTP200 : /, /fr, /delete-data, /fr/delete-data, /delete-account, /fr/delete-account, confidentialité app FR/EN, toutes pages légales FR/EN, support FR/EN, sitemap, robots. Trois details présents et lien Google Play exact en FR/EN, aucun formulaire. Sitemap deux nouvelles URL exactes. Redirection www 308 vers host canonique préservée.
- Recette interactive navigateur locale du nouveau candidat non exécutée : chromium wrapper absent binaire ; téléchargement standard headless bloqué HTTP403. Ne pas traiter cela comme un échec produit ni prétendre nouveau test responsive ; la version précédente du mini-défi avait déjà réussi 4 vues.
- Prévisualisation unique sur projet Vercel existant marnwell-studio (Hobby), ID dpl_Ch4mjuLpJxipka7MSb2tQJUjpYDj, prête, target null, aucun alias de production. Inventaire source Vercel : 42/42 SHA-1 contenu identiques aux 42 blobs exacts envoyés, zéro .env. URL https://marnwell-studio-1m25nv686-yuqots-projects.vercel.app/ (protection Vercel conservée).
- HTTP natif réellement vérifié sur cette preview : 7/7 200 (FR/EN home et mini défi 3 details + lien Play; delete-data FR/EN et confidentialité app FR/EN avec canonical exact; sitemap contient les deux nouvelles routes). Aucun formulaire ni script analytics aperçu. Avant promotion, vérifier le rendu interactif FR/EN 390 et 1440 au navigateur autorisé, puis relire production et conditions de déploiement. Ne pas lancer un deuxième preview à l'aveugle.

## Suite
La production actuelle reste dpl_5jn8kz8RQgHLMHyqqdQMM6bYHsLb. Aucun changement de domaine, aucun abonnement, aucune soumission app store, aucun paiement. Présenter le site statique réconcilié séparément de la version Expo/BFF et de l'analyse du marché. Le BFF reste à vérifier fonctionnellement avec jeu de test sans donnée enfant ni achat réel. Le repère 2e app reste un test de demande, pas une décision de build.