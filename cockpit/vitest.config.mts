import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// L'ALIAS `@/` DES SOURCES, CONNU DES TESTS.
//
// Sans lui, tout module qui importe `@/lib/...` est intestable : le premier
// banc (signature, badges, lexique) ne touchait par chance que des modules
// sans alias. Le banc du jugement métier (`pret-a-publier`, `que-faire`)
// tombait dès l'import — avant d'exécuter un seul cas. Un test qui ne
// charge pas compte pour zéro dans le total : on voyait « 16 tests verts »
// et rien ne disait qu'un fichier entier manquait à l'appel.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: { include: ["tests/**/*.test.ts"], passWithNoTests: false },
});
