import type { EtapeProcedure } from "@/lib/procedures-seed";
import { basculerEtape } from "@/app/comptes/actions";

// UNE ÉTAPE DE DÉMARCHE.
//
// Le principe qui gouverne cet affichage : SEULE l'étape qu'on peut
// faire maintenant est ouverte. Les autres tiennent sur une ligne.
//
// Avant, tout était déplié : trente et une étapes, chacune avec son
// explication et son avertissement, empilées sur une page qui se
// consulte au téléphone. On ne lit pas ça — on le fait défiler jusqu'à
// la fin en cherchant où on en est, ce qui est exactement l'inverse du
// service rendu.
//
// Les étapes futures et les étapes faites restent DÉPLIABLES, pas
// masquées : il faut pouvoir vérifier ce qu'on a coché la semaine
// dernière, ou lire à l'avance ce qui vient. `<details>` fait ça
// nativement — sans JavaScript, donc sans rien casser dans un composant
// serveur, et accessible au clavier.

type Props = {
  procedureId: string;
  etape: EtapeProcedure & { fait: boolean };
  numero: number;
  /** La seule étape ouverte d'office : celle à faire maintenant. */
  courante: boolean;
};

export function Etape({ procedureId, etape, numero, courante }: Props) {
  const corps = (
    <div style={{ paddingLeft: 42, paddingTop: 6 }}>
      {/* `pre-line` : certains détails énumèrent les champs d'un
          formulaire, une ligne par champ. Sans cela le HTML écrase les
          retours et rend un pavé — précisément ce qu'on ne peut pas
          suivre en remplissant un formulaire à côté. */}
      <p className="meta" style={{ margin: 0, whiteSpace: "pre-line" }}>
        {etape.detail}
      </p>
      {etape.attention && (
        <p className="danger" style={{ margin: "8px 0 0", fontSize: 13 }}>
          ⚠ {etape.attention}
        </p>
      )}
      {etape.lien && (
        <p style={{ margin: "8px 0 0", fontSize: 13 }}>
          <a href={etape.lien} target="_blank" rel="noreferrer">
            Ouvrir la page ↗
          </a>
        </p>
      )}
    </div>
  );

  return (
    <li
      style={{
        listStyle: "none",
        borderTop: "1px solid var(--line)",
        paddingTop: 12,
        opacity: etape.fait ? 0.45 : 1,
      }}
    >
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {/* La case reste un formulaire à part : cocher ne doit pas
            dépendre de l'ouverture du détail. */}
        <form action={basculerEtape}>
          <input type="hidden" name="procedureId" value={procedureId} />
          <input type="hidden" name="code" value={etape.code} />
          <button
            type="submit"
            aria-label={etape.fait ? `Rouvrir : ${etape.titre}` : `Marquer fait : ${etape.titre}`}
            style={{
              // 44px : la recommandation d'Apple comme de Google. Mesuré
              // à 30px de large le 31/08 — sur une case qui coche une
              // étape administrative depuis un téléphone, rater la cible
              // veut dire cocher la mauvaise ligne, ou pire, la décocher.
              width: 44,
              height: 44,
              borderRadius: 9,
              border: `1px solid ${etape.fait ? "var(--go)" : "var(--line-strong)"}`,
              background: etape.fait ? "var(--go-soft)" : "transparent",
              // Le gris clair d'une maquette sombre devenait illisible sur
              // fond clair : la case à cocher se devinait plus qu'elle ne se
              // voyait, sur le geste central de la page.
              color: etape.fait ? "var(--go)" : "var(--muted)",
              cursor: "pointer",
              fontSize: 14,
              lineHeight: 1,
              padding: 0,
              flexShrink: 0,
            }}
          >
            {etape.fait ? "✓" : numero}
          </button>
        </form>

        <div style={{ flex: 1, minWidth: 0 }}>
          {courante ? (
            <>
              <strong>{etape.titre}</strong>
              {etape.qui === "attente" && (
                <span className="badge" style={{ marginLeft: 8 }}>
                  attente
                </span>
              )}
            </>
          ) : (
            // Repliée : le titre EST le bouton d'ouverture, donc la
            // cible au pouce fait toute la largeur.
            <details>
              <summary
                style={{
                  cursor: "pointer",
                  listStyle: "none",
                  fontWeight: 700,
                  textDecoration: etape.fait ? "line-through" : "none",
                }}
              >
                {etape.titre}
                {etape.qui === "attente" && (
                  <span className="badge" style={{ marginLeft: 8 }}>
                    attente
                  </span>
                )}
              </summary>
              <div style={{ marginLeft: -42 }}>{corps}</div>
            </details>
          )}
        </div>
      </div>

      {courante && corps}
    </li>
  );
}
