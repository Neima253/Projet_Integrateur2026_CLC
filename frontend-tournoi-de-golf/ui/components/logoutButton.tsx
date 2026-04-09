/**
 * MODULE: frontend-tournoi-de-golf/components/ui/logoutButton.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../../hooks/useAuth";

/**
 * BLOC: LogoutButton
 * Rôle: Termine la session active et redirige vers l'écran de connexion.
 */
export default function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="bg-red-600 text-white px-4 py-2 rounded"
    >
      Déconnexion
    </button>
  );
}
