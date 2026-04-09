/**
 * MODULE: frontend-tournoi-de-golf/components/layout/EspaceRoleHeader.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
import Link from "next/link";

type EspaceRoleHeaderProps = {
  role?: "ADMIN" | "EMPLOYE_RETRAITE" | "COMMANDITAIRE";
  statutEmploye?: "ACTIF" | "RETRAITE" | null;
};

/**
 * BLOC: EspaceRoleHeader
 * Rôle: Calcule/normalise l'affichage ou la comparaison des rôles applicatifs.
 */
export default function EspaceRoleHeader({ role, statutEmploye }: EspaceRoleHeaderProps) {
  const profileTypeLabel = role === "ADMIN"
    ? "Administrateur"
    : role === "COMMANDITAIRE"
      ? "Commanditaire"
      : statutEmploye === "RETRAITE"
        ? "Retraité"
        : "Employé";

  const headerLinks: Array<{ href: string; label: string; isRoute?: boolean }> = [
    { href: "#profil", label: "Profil" },
    { href: "#inscriptions", label: "Mes inscriptions" },
  ];

  if (role === "COMMANDITAIRE") {
    headerLinks.push({ href: "#commandites", label: "Mes commandites" });
  }

  if (role === "ADMIN") {
    headerLinks.push({ href: "/admin/dashboard", label: "Dashboard admin", isRoute: true });
  }

  headerLinks.push({ href: "/", label: "Accueil", isRoute: true });
  headerLinks.push({ href: "/about", label: "À propos", isRoute: true });

  return (
    <header className="bg-[var(--blackGreen)] text-white px-6 py-4 border-b border-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mon espace {profileTypeLabel}</h1>
          <p className="text-sm opacity-90">Gestion de votre profil et de vos inscriptions</p>
        </div>
        <div className="flex gap-3 text-sm">
          {headerLinks.map((link) =>
            link.isRoute ? (
              <Link key={link.href} href={link.href} className="underline">
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className="underline">
                {link.label}
              </a>
            )
          )}
        </div>
      </div>
    </header>
  );
}
