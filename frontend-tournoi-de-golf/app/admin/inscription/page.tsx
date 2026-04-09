/**
 * MODULE: frontend-tournoi-de-golf/app/admin/inscription/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import inscriptionService from "../../../services/inscription.service";
import { getRoleLabel } from "@/lib/roles";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

type AdminInscription = {
  IdInscription: number;
  DateInscription: string;
  Nom: string;
  Prenom: string;
  Courriel: string;
  Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
  NomTournoi: string;
  StatutEmploye?: "ACTIF" | "RETRAITE" | null;
  NomEntreprise?: string | null;
  NomCommandite?: string | null;
  TypeCommandite?: "PLACES" | "EQUIPES" | "MONETAIRE" | null;
};

/**
 * BLOC: Inscription
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function Inscription() {
  const [inscriptions, setInscriptions] = useState<AdminInscription[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await inscriptionService.getInscriptionsAdmin();
        setInscriptions(data as AdminInscription[]);
      } catch (err) {
        setError(getAdminPageErrorMessage(err, "Erreur chargement inscriptions"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleDeleteInscription = async (idInscription: number) => {
    const confirmed = window.confirm("Voulez-vous vraiment supprimer cette inscription ?");
    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(idInscription);
      setError("");
      await inscriptionService.deleteInscriptionAdmin(idInscription);
      setInscriptions(prev => prev.filter(item => item.IdInscription !== idInscription));
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression inscription"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Inscriptions au tournoi</h1>
      <AdminNav current="inscription" />

      {loading && <p>Chargement...</p>}
      {error && (
        <>
          <p className="text-red-600">{error}</p>
          {isAdminAuthError && secondsRemaining !== null && (
            <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
          )}
        </>
      )}

      {!error && inscriptions.length === 0 && (
        <p>Aucune inscription enregistrée pour le moment.</p>
      )}

      {!error && inscriptions.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Date</th>
                <th className="p-2 border">Nom</th>
                <th className="p-2 border">Courriel</th>
                <th className="p-2 border">Type</th>
                <th className="p-2 border">Tournoi</th>
                <th className="p-2 border">Détails</th>
                <th className="p-2 border">Action</th>
              </tr>
            </thead>
            <tbody>
              {inscriptions.map(item => (
                <tr key={`${item.IdInscription}-${item.TypeCommandite || "none"}-${item.NomCommandite || "none"}`}>
                  <td className="p-2 border">{new Date(item.DateInscription).toLocaleDateString("fr-CA")}</td>
                  <td className="p-2 border">{item.Prenom} {item.Nom}</td>
                  <td className="p-2 border">{item.Courriel}</td>
                  <td className="p-2 border">{getRoleLabel(item.Fonction, item.StatutEmploye)}</td>
                  <td className="p-2 border">{item.NomTournoi}</td>
                  <td className="p-2 border">
                    {item.Fonction === "EMPLOYE_RETRAITE" && (
                      <span>Statut: {item.StatutEmploye || "-"}</span>
                    )}
                    {item.Fonction === "COMMANDITAIRE" && (
                      <span>
                        Entreprise: {item.NomEntreprise || "-"}
                        {item.NomCommandite ? ` | Commandite: ${item.NomCommandite}` : ""}
                      </span>
                    )}
                  </td>
                  <td className="p-2 border text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteInscription(item.IdInscription)}
                      disabled={deletingId === item.IdInscription}
                      className="px-3 py-1 rounded bg-red-600 text-white disabled:opacity-50"
                    >
                      {deletingId === item.IdInscription ? "Suppression..." : "Supprimer"}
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