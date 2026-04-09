/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/inscription/layout.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
// import Footer from "@/components/layout/Footer";
// import { Header } from "@/components/layout/header";

import { Layout } from "@/ui/components/layout/Layout";

/**
 * BLOC: InscriptionLayout
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function InscriptionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* <Header />
      <main className="flex-1">{children}</main>
      <Footer /> */}

      
        {children}
      
    </>
  );
}
