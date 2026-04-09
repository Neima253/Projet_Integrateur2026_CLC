/**
 * MODULE: frontend-tournoi-de-golf/app/about/layout.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
import { Children } from "react";

export const metadata = {
    title: "About",
    description: "Page d'information sur le tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: About
 * Rôle: Exécute la responsabilité fonctionnelle de About dans ce module.
 */
export default function About({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
    </>
  );
}