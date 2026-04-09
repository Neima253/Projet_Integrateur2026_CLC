/**
 * MODULE: frontend-tournoi-de-golf/app/admin/dashboard/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import AdminNav from "@/ui/components/layout/AdminNav";
import Link from "next/link";

export const metadata = {
  title: "Dashboard",
  description: "Dashboard de gestion du tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: Dashboard
 * Rôle: Affiche le tableau de bord admin et les accès rapides vers les modules de gestion.
 */
export default function Dashboard() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Tableau de Bord Administrateur</h1>
      <AdminNav current="dashboard" />
      <div className="flex flex-wrap gap-3 mb-4">
        <Link href="/admin/inscription" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Voir les inscriptions
        </Link>
        <Link href="/admin/equipes" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
          Liste des équipes
        </Link>
        <Link href="/admin/participants" className="px-4 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700">
          Liste des participants
        </Link>
        <Link href="/admin/commanditaires" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
          Liste des commanditaires
        </Link>
        <Link href="/admin/commandites" className="px-4 py-2 bg-pink-600 text-white rounded hover:bg-pink-700">
          Gérer les types de commandites
        </Link>
        <Link href="/admin/tournois" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
          Gérer les tournois
        </Link>
        <Link href="/admin/paiements" className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800">
          Liste des paiements
        </Link>
        <Link href="/admin/administrateurs" className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-black">
          Gérer les administrateurs
        </Link>
      </div>
    </div>
  );
}