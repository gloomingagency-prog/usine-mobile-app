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
    // LE NOM DOIT SE RECONNAÎTRE D'UN COUP D'ŒIL, pas se déduire.
    // « Usine à apps — Cockpit » disait le projet, pas ce que l'icône
    // ouvre ; et « Cockpit » seul, sur un écran d'accueil qui en porte
    // d'autres, ne dit pas DE QUOI. Le nom court est ce qui s'affiche
    // sous l'icône : au-delà d'une douzaine de caractères, Android et
    // iOS le tronquent.
    name: "Cockpit Mobile Apps",
    short_name: "Cockpit Apps",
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
