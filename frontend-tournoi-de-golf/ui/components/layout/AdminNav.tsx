/**
 * MODULE: frontend-tournoi-de-golf/components/layout/AdminNav.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";

import Link from "next/link";

type AdminNavProps = {
  current?: string;
};

const links = [
  { href: "/admin/dashboard", label: "Dashboard", key: "dashboard" },
  { href: "/admin/inscription", label: "Inscriptions", key: "inscription" },
  { href: "/admin/participants", label: "Participants", key: "participants" },
  { href: "/admin/equipes", label: "Équipes", key: "equipes" },
  { href: "/admin/commanditaires", label: "Commanditaires", key: "commanditaires" },
  { href: "/admin/commandites", label: "Commandites", key: "commandites" },
  { href: "/admin/tournois", label: "Tournois", key: "tournois" },
  { href: "/admin/paiements", label: "Paiements", key: "paiements" },
  { href: "/admin/administrateurs", label: "Administrateurs", key: "administrateurs" },
];

/**
 * BLOC: AdminNav
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export default function AdminNav({ current }: AdminNavProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-5">
      {links.map((link) => {
        const active = current === link.key;
        return (
          <Link
            key={link.key}
            href={link.href}
            className={`px-3 py-2 rounded text-sm ${active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-800 hover:bg-slate-300"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
