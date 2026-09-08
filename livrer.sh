#!/usr/bin/env bash
# LIVRER LE COCKPIT — les garde-fous, le déploiement, la preuve.
#
# POURQUOI CE SCRIPT EXISTE. Le cockpit se déployait par un
# `npx vercel --prod --yes` nu. Rien ne vérifiait que `./verifier.sh`
# était passé : le hook de pré-push protège le PUSH, or un déploiement ne
# passe pas par un push — la CLI envoie le code du disque. On pouvait donc
# mettre en ligne un cockpit dont les tests étaient rouges, et rien ne le
# disait. C'est exactement le trou que les garde-fous étaient censés
# fermer.
#
# TROIS PIÈGES DÉJÀ PAYÉS, TENUS ICI PAR LE CODE :
#
# 1. DÉPLOYER DEPUIS LA RACINE, JAMAIS DEPUIS cockpit/. Le projet Vercel
#    porte `cockpit` comme répertoire racine ; lancer la commande dans le
#    sous-dossier crée un projet DOUBLON, vide de variables, qui répond
#    503 pendant que l'URL réelle sert une version périmée (incident
#    2026-08-16 : deux déploiements perdus sans une seule erreur visible).
# 2. VÉRIFIER SUR L'URL RÉELLE, pas sur celle que la CLI renvoie. Un
#    déploiement peut être « Ready » sur une URL de prévisualisation
#    pendant que l'alias de production n'a pas bougé.
# 3. UN DÉPLOIEMENT N'EST PAS UNE MISE EN LIGNE (règle 9). On teste les
#    routes : 401 sans authentification, 200 avec, et la page publique.
#
#   ./livrer.sh              garde-fous locaux, puis déploiement
#   ./livrer.sh --tout       inclut les contrôles qui interrogent un service
#   ./livrer.sh --sans-garde  déployer malgré des garde-fous rouges (à DIRE)
set -uo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
cd "$ICI"

URL_REELLE="https://usine-cockpit.vercel.app"
ARGS_VERIF=()
SANS_GARDE=0
for a in "$@"; do
  case "$a" in
    --tout) ARGS_VERIF+=(--tout) ;;
    --sans-garde) SANS_GARDE=1 ;;
    *) echo "option inconnue : $a"; exit 2 ;;
  esac
done

etape() { echo; echo "▸ $1"; }

# ---------------------------------------------------------- 1. garde-fous
etape "Garde-fous"
if ./verifier.sh "${ARGS_VERIF[@]+"${ARGS_VERIF[@]}"}"; then
  :
elif [ "$SANS_GARDE" = 1 ]; then
  echo "  ⚠ garde-fous ROUGES, déploiement forcé (--sans-garde)."
  echo "    À dire dans le message de livraison : ce qui est cassé, et pourquoi on passe outre."
else
  echo
  echo "✗ Livraison interrompue : des garde-fous sont rouges."
  echo "  Chacun vient d'un incident payé — corriger, ou --sans-garde si"
  echo "  l'urgence le justifie (et le dire)."
  exit 1
fi

# ------------------------------------------------------- 2. déploiement
etape "Déploiement (Vercel, production) — depuis la RACINE"
sortie="$(npx vercel --prod --yes 2>&1)" || {
  echo "$sortie" | tail -12
  echo; echo "✗ Le déploiement a échoué."; exit 1
}
alias_prod="$(printf '%s' "$sortie" | grep -oE 'Aliased:[[:space:]]+\S+' | awk '{print $2}' | tail -1)"
if [ -z "$alias_prod" ]; then
  echo "$sortie" | tail -12
  echo; echo "✗ Vercel n'a pas renvoyé d'alias de production."; exit 1
fi
echo "  ✓ $alias_prod"

# ------------------------------------------------ 3. les routes répondent
etape "Vérification des routes sur l'URL RÉELLE"
U="$(grep '^ADMIN_USER=' cockpit/.env 2>/dev/null | tail -1 | cut -d= -f2-)"
P="$(grep '^ADMIN_PASSWORD=' cockpit/.env 2>/dev/null | tail -1 | cut -d= -f2-)"
ECHECS=0
verifier_route() { # chemin attendu [auth]
  local chemin="$1" attendu="$2" auth="${3:-non}" code
  if [ "$auth" = "oui" ]; then
    code="$(curl -s -o /dev/null -w '%{http_code}' -u "$U:$P" "$URL_REELLE$chemin" --max-time 30)"
  else
    code="$(curl -s -o /dev/null -w '%{http_code}' "$URL_REELLE$chemin" --max-time 30)"
  fi
  if [ "$code" = "$attendu" ]; then
    echo "  ✓ $chemin → $code"
  else
    echo "  ✗ $chemin → $code (attendu $attendu)"
    ECHECS=$((ECHECS + 1))
  fi
}

# La page publique doit répondre SANS authentification : c'est elle qui
# rend un incident visible quand tout le reste est fermé.
verifier_route "/statut" 200
# Et le reste doit rester fermé : une page de pilotage ouverte, c'est le
# portefeuille lisible par n'importe qui (règle 4).
verifier_route "/decisions" 401
if [ -n "$U" ] && [ -n "$P" ]; then
  verifier_route "/decisions" 200 oui
  verifier_route "/comptes" 200 oui
else
  echo "  · identifiants absents de cockpit/.env — les routes protégées ne sont pas testées"
fi

echo
if [ "$ECHECS" -eq 0 ]; then
  echo "✔ Livré et vérifié sur $URL_REELLE"
  echo
  exit 0
fi
echo "✗ $ECHECS route(s) ne répondent pas comme attendu."
echo "  Le déploiement est parti : c'est la MISE EN LIGNE qui est en cause."
echo
exit 1
