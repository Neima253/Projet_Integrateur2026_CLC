/**
 * MODULE: frontend-tournoi-de-golf/app/admin/administrateurs/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import adminService, { type AdminUser } from "../../../services/admin.service";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: AdministrateursPage
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export default function AdministrateursPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [courriel, setCourriel] = useState("");
  const [password, setPassword] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  const loadAdmins = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminService.getAdmins();
      setAdmins(data);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement administrateurs"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await adminService.createAdmin({ nom, prenom, courriel, password });
      setNom("");
      setPrenom("");
      setCourriel("");
      setPassword("");
      await loadAdmins();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur création administrateur"));
    }
  };

  const handleDelete = async (idUtilisateur: number) => {
    setError("");
    try {
      await adminService.deleteAdmin(idUtilisateur);
      await loadAdmins();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression administrateur"));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestion des administrateurs</h1>
      <AdminNav current="administrateurs" />

      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
        <input className="border rounded p-2" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} required />
        <input className="border rounded p-2" placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} required />
        <input className="border rounded p-2 md:col-span-2" type="email" placeholder="Courriel" value={courriel} onChange={e => setCourriel(e.target.value)} required />
        <input className="border rounded p-2 md:col-span-2" type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="bg-blue-600 text-white rounded px-4 py-2 md:col-span-2" type="submit">
          Ajouter un administrateur
        </button>
      </form>

      {error && (
        <>
          <p className="text-red-600">{error}</p>
          {isAdminAuthError && secondsRemaining !== null && (
            <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
          )}
        </>
      )}
      {loading && <p>Chargement...</p>}

      {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Nom</th>
                <th className="p-2 border">Courriel</th>
                <th className="p-2 border">Action</th>
              </tr>
            </thead>
            <tbody>
              {admins.map(admin => (
                <tr key={admin.IdUtilisateur}>
                  <td className="p-2 border">{admin.IdUtilisateur}</td>
                  <td className="p-2 border">{admin.Prenom} {admin.Nom}</td>
                  <td className="p-2 border">{admin.Courriel}</td>
                  <td className="p-2 border">
                    <button
                      type="button"
                      className="bg-red-600 text-white rounded px-3 py-1"
                      onClick={() => handleDelete(admin.IdUtilisateur)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
