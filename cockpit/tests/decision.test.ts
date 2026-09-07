import { describe, it, expect } from "vitest";
import {
  naturePivot,
  queFaire,
  ecartSignificatif,
  BRUIT_DU_GATE,
  CALIBRATION_COURANTE,
} from "../src/lib/que-faire";
import { bloquants, urlsAVerifier, type Verification } from "../src/lib/pret-a-publier";

// LE JUGEMENT MÉTIER, PAS SEULEMENT LA CRYPTO.
//
// Le premier banc (signature, badges, lexique) protégeait la plomberie.
// Ces tests protègent ce que le cockpit DIT au propriétaire : « ce pivot
// est actionnable », « ce dossier est à rejuger », « rien ne bloque la
// publication ». Une régression ici ne casse aucune page — elle fait
// prendre une mauvaise décision, silencieusement. C'est plus cher.

const critiques = (d: number, p: number, e: number, du: number) => [
  { dimension: "distribution", score: d },
  { dimension: "produit", score: p },
  { dimension: "economie", score: e },
  { dimension: "durabilite", score: du },
];

describe("naturePivot : un pivot est actionnable si UNE dimension remontée suffit au go", () => {
  it("actionnable quand la seule note basse, remontée au niveau des autres, passe le go", () => {
    // Trois notes solides, une faible : corriger la faible suffit.
    const r = naturePivot(critiques(70, 70, 70, 40), 60);
    expect(r.nature).toBe("actionnable");
    expect(r.aCorriger).toBe("la durabilité");
    expect(r.noteActuelle).toBe(40);
  });

  it("en veille quand même remontée, la note basse ne fait pas passer le go", () => {
    // Tout est moyen : remonter une seule dimension ne change rien.
    expect(naturePivot(critiques(50, 50, 50, 45), 60).nature).toBe("veille");
  });

  it("la décote « données maigres » (< 30 avis) peut faire basculer en veille", () => {
    const c = critiques(62, 62, 62, 40);
    expect(naturePivot(c, 60).nature).toBe("actionnable");
    expect(naturePivot(c, 10).nature).toBe("veille");
  });

  it("veille si le dossier n'a pas ses quatre dimensions — on ne simule pas sur du vide", () => {
    expect(naturePivot(critiques(70, 70, 70, 40).slice(0, 3), 60).nature).toBe("veille");
    expect(naturePivot([], 60).nature).toBe("veille");
  });

  it("le nom de la dimension à corriger est LISIBLE, jamais la clé technique", () => {
    const r = naturePivot(critiques(40, 70, 70, 70), 60);
    expect(r.aCorriger).toBe("la distribution");
    expect(r.aCorriger).not.toBe("distribution");
  });
});

describe("queFaire : une calibration périmée prime sur tout verdict", () => {
  it("signale la calibration périmée quand le dossier a été jugé avec un autre barème", () => {
    const c = queFaire("go", { calibration: "v1-ancienne", critiques: critiques(70, 70, 70, 70) }, CALIBRATION_COURANTE);
    expect(c.calibrationPerimee).toBe(true);
    expect(c.action.length).toBeGreaterThan(0);
  });

  it("un dossier sans calibration est traité comme périmé (v0), jamais comme à jour", () => {
    expect(queFaire("kill", { critiques: critiques(30, 30, 30, 30) }, CALIBRATION_COURANTE).calibrationPerimee).toBe(true);
  });

  it("à jour : le maillon faible est la note la plus basse, l'atout la plus haute", () => {
    const c = queFaire("pivot", { calibration: CALIBRATION_COURANTE, critiques: critiques(65, 40, 70, 80) }, CALIBRATION_COURANTE);
    expect(c.calibrationPerimee).toBe(false);
    expect(c.maillonFaible?.dimension).toBe("le produit");
    expect(c.maillonFaible?.score).toBe(40);
    expect(c.atout?.dimension).toBe("la durabilité");
    expect(c.atout?.score).toBe(80);
  });

  it("un dossier absent ne fait pas tomber la page : consigne rendue, sans maillon", () => {
    const c = queFaire("kill", null, CALIBRATION_COURANTE);
    expect(c.action.length).toBeGreaterThan(0);
    expect(c.maillonFaible).toBeUndefined();
  });
});

describe("ecartSignificatif : deux probabilités ne se distinguent pas sous le bruit mesuré", () => {
  it("un écart sous le seuil n'est pas une différence", () => {
    expect(ecartSignificatif(50, 50 + BRUIT_DU_GATE.ecartSignificatif - 1)).toBe(false);
  });
  it("au seuil et au-dessus, c'en est une — dans les deux sens", () => {
    expect(ecartSignificatif(50, 50 + BRUIT_DU_GATE.ecartSignificatif)).toBe(true);
    expect(ecartSignificatif(50 + BRUIT_DU_GATE.ecartSignificatif, 50)).toBe(true);
  });
  it("le seuil est bien deux écarts-types : une mesure, pas une opinion", () => {
    expect(BRUIT_DU_GATE.ecartSignificatif).toBe(Math.round(2 * BRUIT_DU_GATE.ecartType));
  });
});

describe("prêt à publier : ce qui bloque, et les URL testées", () => {
  const v = (etat: Verification["etat"], bloque?: string): Verification => ({
    quoi: "x", etat, detail: "", bloque,
  });

  it("seul un MANQUE porteur d'une raison de blocage bloque", () => {
    expect(bloquants([v("ok", "raison"), v("inconnu", "raison"), v("manque")])).toHaveLength(0);
    expect(bloquants([v("manque", "le compte n'existe pas")])).toHaveLength(1);
  });

  it("les URL légales sont testées dans les deux langues, sur le domaine du studio", () => {
    const urls = urlsAVerifier("promptlandia");
    expect(urls.length).toBeGreaterThanOrEqual(3);
    for (const [, u] of urls) expect(u).toMatch(/^https:\/\/marnwellstudio\.com\//);
    expect(urls.some(([, u]) => u.includes("/fr/"))).toBe(true);
    expect(urls.some(([, u]) => u.includes("/promptlandia/"))).toBe(true);
  });
});
