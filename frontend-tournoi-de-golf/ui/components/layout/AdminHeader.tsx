/**
 * MODULE: frontend-tournoi-de-golf/components/layout/AdminHeader.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
import Link from "next/link";
import LogoutButton from "../logoutButton";


/**
 * BLOC: AdminHeader
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export default function AdminHeader() {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-700">
      <div className="mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-300">Espace sécurisé</p>
          <h1 className="text-xl font-semibold">Administration du tournoi</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-slate-700 text-slate-100">
            Administrateur
          </span>
          <nav className="flex gap-3 text-sm">
            <Link href="/admin/dashboard" className="underline underline-offset-4">
              Dashboard
            </Link>
            <Link href="/espace" className="underline underline-offset-4">
              Mon espace
            </Link>
            <Link href="/" className="underline underline-offset-4">
              Accueil
            </Link>
            <Link href="/about" className="underline underline-offset-4">
              À propos
            </Link>
          </nav>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
