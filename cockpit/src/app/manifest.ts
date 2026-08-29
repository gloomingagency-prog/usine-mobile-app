import type { MetadataRoute } from "next";

// LE COCKPIT S'INSTALLE SUR L'ÉCRAN D'ACCUEIL.
//
// Ce n'est pas un gadget : la règle 13 du dépôt dit que tout geste
// humain se fait depuis le cockpit, « parce qu'il se consulte au
// téléphone, là où le geste se fait ». Un outil qu'on doit retrouver
// dans un onglet perdu n'est pas consulté au bon moment — il faut une
// icône sur l'écran d'accueil, et une ouverture en plein écran sans la
// barre d'adresse qui mange trois lignes de valeurs à coller.
//
// `display: standalone` fait exactement ça. Et l'authentification
// Basic reste en place : le navigateur mémorise les identifiants, la
// PWA n'ouvre aucune porte.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Usine à apps — Cockpit",
    short_name: "Cockpit",
    description:
      "Pilotage du portfolio : procédures, valeurs à coller, décisions, coûts.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0f1417",
    theme_color: "#0f1417",
    lang: "fr",
    icons: [
      { src: "/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
