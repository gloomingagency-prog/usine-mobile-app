import { LEXIQUE } from "@/lib/lexique";

// UN MOT DE MÉTIER QUI PORTE SA DÉFINITION.
//
// Rendu comme un simple `<abbr>` : la définition arrive au survol sur un
// ordinateur, et à l'appui long sur un téléphone. Aucun JavaScript, aucun
// état, rien à ouvrir ni à refermer — le cockpit se consulte souvent d'une
// main, et un mot qui exige un tap pour se comprendre ne se comprend pas.
//
// Le trait pointillé sous le mot est le seul signal visuel : il dit qu'il
// y a quelque chose à savoir, sans crier. Un badge « ? » à côté de chaque
// terme métier transformerait la page en champ de mines.

export function Terme({ mot, children }: { mot: string; children?: React.ReactNode }) {
  const definition = LEXIQUE[mot.toLowerCase()];
  if (!definition) return <>{children ?? mot}</>;
  return (
    <abbr className="terme" title={definition}>
      {children ?? mot}
    </abbr>
  );
}
