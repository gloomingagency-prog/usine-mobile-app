#!/usr/bin/env bash
# TOUS LES GARDE-FOUS, EN UNE COMMANDE.
#
# Ils se sont accumulés au rythme des incidents : la charte du cockpit
# après un bouton invisible, la calibration du gate après quatorze
# dossiers jugés par un juge incapable de dire oui, celle du QA après
# cinq dimensions qui n'avaient jamais rien rejeté. Chacun protège d'une
# chose payée.
#
# Dispersés, ils ne protègent qu'à moitié : on en lance deux sur cinq
# avant une livraison, et c'est toujours le troisième qui aurait parlé.
# Un point d'entrée unique retire la question « lequel dois-je lancer ? ».
#
# CE QU'IL NE FAIT PAS : il ne corrige rien et ne déploie rien. Il
# constate, et il rend un code de sortie. Le reste est une décision.
#
#   ./verifier.sh            tout ce qui ne coûte rien
#   ./verifier.sh --tout     y compris ce qui interroge des services
#   ./verifier.sh --liste    dire ce qui serait lancé, sans rien lancer
#
# La partie locale tourne AUSSI à chaque `git push`, par le hook
# `.githooks/pre-push`. Ce dossier est VERSIONNÉ et déclaré via
# `core.hooksPath` : un hook rangé dans `.git/hooks/` ne suit pas le
# dépôt et disparaît au prochain clone — il protégerait une seule machine
# en laissant croire qu'il protège le projet.
# Après un clone : git config core.hooksPath .githooks
set -uo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
cd "$ICI"

TOUT=0
LISTE=0
for a in "$@"; do
  case "$a" in
    --tout) TOUT=1 ;;
    --liste) LISTE=1 ;;
    *) echo "option inconnue : $a"; exit 2 ;;
  esac
done

# L'ENVIRONNEMENT SE CHARGE ICI, UNE FOIS.
#
# Premier essai sans : deux contrôles ont échoué avec « No database
# connection string was provided ». Un échec qui n'a rien à voir avec ce
# que le contrôle surveille est pire qu'un contrôle absent — on apprend à
# ignorer ses croix, et le jour où l'une d'elles est vraie, on l'ignore
# aussi.
#
# La DERNIÈRE occurrence fait foi : `cockpit/.env` s'édite en append-only,
# et le `DATABASE_URL` d'un autre projet y traîne en début de fichier.
ENV_COCKPIT="${COCKPIT_ENV:-$ICI/cockpit/.env}"
if [ -f "$ENV_COCKPIT" ]; then
  for v in DATABASE_URL PROMPTLANDIA_DATABASE_URL DEEPSEEK_API_KEY; do
    val="$(grep "^$v=" "$ENV_COCKPIT" | tail -1 | cut -d= -f2-)"
    [ -n "$val" ] && export "$v=$val"
  done
else
  echo "  ⚠ $ENV_COCKPIT introuvable — les contrôles qui lisent la base échoueront."
fi

# Chaque contrôle porte CE QU'IL PROTÈGE, pas seulement son nom. Un
# tableau de bord qui dit « verifier-charte : OK » n'apprend rien ; « le
# bouton copier reste visible » se comprend six mois plus tard.
declare -a NOMS PROTEGE CMDS LENTS
ajouter() { NOMS+=("$1"); PROTEGE+=("$2"); CMDS+=("$3"); LENTS+=("$4"); }
# Résultats accumulés, remontés au cockpit en fin de passage (voir plus bas).
RESULTATS="[]"
noter() { # nom protege etat detail
  RESULTATS="$(printf '%s' "$RESULTATS" | node -e '
    const [nom, protege, etat, detail] = process.argv.slice(1);
    let d = ""; process.stdin.on("data", c => d += c).on("end", () => {
      const a = JSON.parse(d || "[]"); a.push({ nom, protege, etat, detail });
      process.stdout.write(JSON.stringify(a));
    });' "$1" "$2" "$3" "$4")"
}

# UN SEUL REGISTRE DE LEÇONS. Une autre session en a créé un second
# (`docs/LECONS.md`) à côté du canonique (`docs/planning/LECONS.md`) :
# deux registres, c'est deux vérités qui divergent, et une leçon rangée au
# mauvais endroit est une leçon qu'on repaie. Le test coûte zéro.
ajouter "un seul registre de leçons" \
        "une leçon consignée dans un second fichier que personne ne relit" \
        "test ! -e '$ICI/docs/LECONS.md' && test -f '$ICI/docs/planning/LECONS.md'" 0

ajouter "types du cockpit" \
        "une page qui tombe en production sur un champ renommé" \
        "cd '$ICI/cockpit' && npx tsc --noEmit" 0

ajouter "charte du cockpit" \
        "un bouton invisible — donc une valeur retapée à la main" \
        "node '$ICI/cockpit/scripts/verifier-charte.mjs'" 0

# Les deux contrôles venus de la trame (⑰ et ⑱, 12 et 13/09/2026). Ils vivent
# dans ~/code/trames et sont copiés dans TRAME/ à chaque `maj` : on appelle la
# copie LOCALE, pour que le contrôle reste possible sans le dépôt central.
ajouter "matière premium (étalon Revolut)" \
        "une interface plate et dure : ombres noires, blanc pur, rayons de fenêtre système" \
        "python3 '$ICI/TRAME/3-outillage/scripts/verifier-premium.py' '$ICI/cockpit' --jetons globals.css,identite.css" 0

ajouter "identité du projet" \
        "une app propre, vide et interchangeable avec les six autres de l'atelier" \
        "python3 '$ICI/TRAME/3-outillage/scripts/verifier-identite.py' '$ICI'" 0

ajouter "tests du cockpit" \
        "une régression logique (signature, badges, lexique) passée en production" \
        "cd '$ICI/cockpit' && npx vitest run" 0

ajouter "calibration du gate" \
        "un juge qui ne peut plus dire oui, ou plus dire non" \
        "cd '$ICI/gate' && node calibration.mjs" 1

ajouter "calibration du QA de contenu" \
        "des dimensions affichées qui ne rejettent jamais rien" \
        "cd '$ICI/contenu' && node calibration.mjs" 1

# La palette du Conteur vit dans le dépôt de l'APP, pas ici. On ne
# l'ajoute que si ce dépôt existe — un contrôle qui échoue parce qu'un
# dossier est absent est un contrôle qui échoue hors sujet, et on apprend
# alors à ignorer ses croix.
CONTEUR="$HOME/code/usine-apps/conteur"
if [ -f "$CONTEUR/scripts/verifier-palette.mjs" ]; then
  ajouter "palette du Conteur" \
          "la promesse « ça ne fait pas peur » diluée écran après écran" \
          "node '$CONTEUR/scripts/verifier-palette.mjs'" 0
fi

ajouter "verdicts à jour avec la règle courante" \
        "des dossiers jugés par une ancienne règle, présentés comme comparables" \
        "cd '$ICI/gate' && node recalculer.mjs" 1

ajouter "doublons de contenu" \
        "deux leçons sur le même concept, dont une qui ne rapporte rien" \
        "cd '$ICI/contenu' && node verifier-doublons.mjs" 1

echo
echo "=== Garde-fous de l'usine ==="
echo

if [ "$LISTE" = 1 ]; then
  for i in "${!NOMS[@]}"; do
    marque=$([ "${LENTS[$i]}" = 1 ] && echo "réseau" || echo "local ")
    echo "  [$marque] ${NOMS[$i]}"
    echo "           protège de : ${PROTEGE[$i]}"
  done
  echo
  exit 0
fi

ECHECS=0
IGNORES=0
for i in "${!NOMS[@]}"; do
  if [ "${LENTS[$i]}" = 1 ] && [ "$TOUT" = 0 ]; then
    # NE PAS FAIRE SILENCE sur ce qu'on n'a pas lancé : un contrôle sauté
    # dont personne ne parle se confond avec un contrôle réussi.
    echo "  · ${NOMS[$i]} — non lancé (interroge un service ; --tout pour l'inclure)"
    IGNORES=$((IGNORES + 1))
    noter "${NOMS[$i]}" "${PROTEGE[$i]}" ignore ""
    continue
  fi
  printf "  · %s … " "${NOMS[$i]}"
  if sortie="$(eval "${CMDS[$i]}" 2>&1)"; then
    echo "✓"
    noter "${NOMS[$i]}" "${PROTEGE[$i]}" ok ""
  else
    echo "✗"
    ECHECS=$((ECHECS + 1))
    noter "${NOMS[$i]}" "${PROTEGE[$i]}" echec "$(echo "$sortie" | tail -1 | cut -c1-160)"
    echo "    protège de : ${PROTEGE[$i]}"
    echo "$sortie" | tail -14 | sed 's/^/    /'
    echo
  fi
done

# LE VERDICT REMONTE AU COCKPIT (page Statut), lisible au téléphone.
# Jamais bloquant : une remontée qui échoue ne doit pas faire échouer une
# vérification qui, elle, a réussi. `--liste` ne remonte rien : rien n'a
# été lancé.
if [ -n "${DATABASE_URL:-}" ]; then
  (cd "$ICI/cockpit" && printf '%s' "$RESULTATS" | node scripts/publier-garde-fous.mjs) >/dev/null 2>&1 || true
fi

echo
if [ "$ECHECS" -eq 0 ]; then
  echo "✓ Tout ce qui a été lancé passe."
  [ "$IGNORES" -gt 0 ] && echo "  ($IGNORES contrôle(s) non lancé(s) — ./verifier.sh --tout)"
  echo
  exit 0
fi
echo "✗ $ECHECS contrôle(s) en échec — voir le détail ci-dessus."
echo "  Aucun n'est cosmétique : chacun vient d'un incident réel."
echo
exit 1
