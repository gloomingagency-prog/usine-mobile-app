import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { signerAction, verifierAction, lienAction } from "../src/lib/signature";

const SECRET = "secret-de-test";

beforeEach(() => {
  process.env.CRON_SECRET = SECRET;
});

afterEach(() => {
  delete process.env.CRON_SECRET;
});

describe("signature des liens d'action (HMAC + expiration)", () => {
  it("signe puis vérifie un lien valide", () => {
    const exp = Date.now() + 3600_000;
    const sig = signerAction("idee:42", "retenue", exp);
    expect(verifierAction("idee:42", "retenue", exp, sig)).toBe(true);
  });

  it("rejette une signature falsifiée", () => {
    const exp = Date.now() + 3600_000;
    const sig = signerAction("idee:42", "retenue", exp);
    expect(verifierAction("idee:42", "retenue", exp, sig + "ff")).toBe(false);
  });

  it("rejette quand l'identifiant a été modifié", () => {
    const exp = Date.now() + 3600_000;
    const sig = signerAction("idee:42", "retenue", exp);
    expect(verifierAction("idee:43", "retenue", exp, sig)).toBe(false);
  });

  it("rejette quand le statut a été modifié", () => {
    const exp = Date.now() + 3600_000;
    const sig = signerAction("idee:42", "retenue", exp);
    expect(verifierAction("idee:42", "ecartee", exp, sig)).toBe(false);
  });

  it("rejette un lien expiré", () => {
    const sig = signerAction("idee:42", "retenue", Date.now() - 1);
    expect(verifierAction("idee:42", "retenue", Date.now() - 1, sig)).toBe(false);
  });

  it("rejette une expiration non finie (NaN/Infinity)", () => {
    const sig = signerAction("idee:42", "retenue", Number.NaN);
    expect(verifierAction("idee:42", "retenue", Number.NaN, sig)).toBe(false);
  });

  it("est fermé par défaut sans secret : on ne signe rien de valable", () => {
    delete process.env.CRON_SECRET;
    const exp = Date.now() + 3600_000;
    expect(verifierAction("idee:42", "retenue", exp, "n'importe-quoi")).toBe(false);
  });

  it("construit un lien d'action portant id, statut et expiration", () => {
    const url = lienAction("https://cockpit.example", "idee:7", "retenue");
    expect(url).toContain("/api/idee-action?");
    for (const champ of ["id=idee%3A7", "statut=retenue", "exp=", "sig="]) {
      expect(url).toContain(champ);
    }
  });
});
