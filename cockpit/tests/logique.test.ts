import { describe, it, expect } from "vitest";
import { STATUS_LABEL, statusBadgeClass } from "../src/lib/app-status";
import { LEXIQUE, termeDe } from "../src/lib/lexique";

describe("badges de statut d'une app", () => {
  it("chaque statut connu a une classe de badge parmi les quatre", () => {
    const classes = ["validee", "refusee", "decidee", "a_valider"];
    for (const statut of Object.keys(STATUS_LABEL)) {
      expect(classes, `statut ${statut}`).toContain(statusBadgeClass(statut));
    }
  });

  it("classe correctement les familles de statuts", () => {
    expect(statusBadgeClass("live")).toBe("validee");
    expect(statusBadgeClass("improving")).toBe("validee");
    expect(statusBadgeClass("killed")).toBe("refusee");
    expect(statusBadgeClass("sunset_proposed")).toBe("refusee");
    expect(statusBadgeClass("rejected")).toBe("refusee");
    expect(statusBadgeClass("store_review")).toBe("decidee");
    expect(statusBadgeClass("building")).toBe("decidee");
    expect(statusBadgeClass("idea")).toBe("a_valider");
    expect(statusBadgeClass("analyzing")).toBe("a_valider");
  });

  it("un statut inconnu retombe sur a_valider, jamais en erreur", () => {
    expect(statusBadgeClass("inconnu")).toBe("a_valider");
    expect(statusBadgeClass("")).toBe("a_valider");
  });
});

describe("lexique : reconnaissance d'un terme dans un libellé", () => {
  it("reconnaît les termes attendus dans une phrase", () => {
    expect(termeDe("L'idée est en pivot.")?.mot).toBe("pivot");
    expect(termeDe("le gate a dit kill")?.mot).toBe("kill");
    expect(termeDe("calibration du juge")?.mot).toBe("calibration");
  });

  it("détecte un terme composé avec trait d'union", () => {
    expect(termeDe("ce garde-fou est silencieux")?.mot).toBe("garde-fou");
  });

  it("ne matche PAS un terme à l'intérieur d'un autre mot", () => {
    expect(termeDe("Voir sur Google Play")).toBeNull();
    expect(termeDe("le sheriff")).toBeNull();
  });

  it("renvoie null pour un libellé sans terme connu", () => {
    expect(termeDe("rien à voir ici")).toBeNull();
    expect(termeDe("")).toBeNull();
  });

  it("le lexique couvre tous les termes et chacune a une définition non vide", () => {
    const entrees = Object.entries(LEXIQUE);
    expect(entrees.length).toBeGreaterThan(5);
    for (const [mot, definition] of entrees) {
      expect(mot.trim().length, `mot ${mot}`).toBeGreaterThan(0);
      expect(definition.trim().length, `définition de ${mot}`).toBeGreaterThan(20);
    }
  });
});
