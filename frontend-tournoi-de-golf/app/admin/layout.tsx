/**
 * MODULE: frontend-tournoi-de-golf/app/admin/layout.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import AdminHeader from "@/ui/components/layout/AdminHeader";
import Footer from "@/ui/components/layout/Footer";

/**
 * BLOC: AdminLayout
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
