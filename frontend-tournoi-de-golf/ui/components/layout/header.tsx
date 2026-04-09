/**
 * MODULE: frontend-tournoi-de-golf/components/layout/header.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
import { Navbar } from "./navbar";

/**
 * BLOC: Header
 * Rôle: Rend la structure de navigation commune de l'interface.
 */
export function Header() {
  return (
    <>
      <header id="header">
        <Navbar />
      </header>
    </>
  );
}