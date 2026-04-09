/**
 * MODULE: frontend-tournoi-de-golf/app/admin/paiements/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import inscriptionService, { type PaiementAdmin } from "../../../services/inscription.service";

import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: PaiementsPage
 * Rôle: Gère le workflow de paiement et ses effets de bord (confirmation, retour UI).
 */
export default function PaiementsPage() {
  const [paiements, setPaiements] = useState<PaiementAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await inscriptionService.getPaiementsAdmin();
        setPaiements(data);
      } catch (err) {
        setError(getAdminPageErrorMessage(err, "Erreur chargement paiements"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Liste complète des paiements</h1>
      <AdminNav current="paiements" />

      {loading && <p>Chargement...</p>}
      {error && (
        <>
          <p className="text-red-600">{error}</p>
          {isAdminAuthError && secondsRemaining !== null && (
            <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
          )}
        </>
      )}
      {!loading && !error && paiements.length === 0 && <p>Aucun paiement enregistré.</p>}

      {!loading && !error && paiements.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">ID Paiement</th>
                <th className="p-2 border">Date</th>
                <th className="p-2 border">Montant</th>
                <th className="p-2 border">Participant</th>
                <th className="p-2 border">Courriel</th>
                <th className="p-2 border">Type</th>
                <th className="p-2 border">Tournoi</th>
              </tr>
            </thead>
            <tbody>
              {paiements.map((paiement) => (
                <tr key={paiement.IdPaiement}>
                  <td className="p-2 border">{paiement.IdPaiement}</td>
                  <td className="p-2 border">{new Date(paiement.DatePaiement).toLocaleDateString("fr-CA")}</td>
                  <td className="p-2 border">{Number(paiement.Montant).toFixed(2)} $</td>
                  <td className="p-2 border">{paiement.Prenom} {paiement.Nom}</td>
                  <td className="p-2 border">{paiement.Courriel}</td>
                  <td className="p-2 border">{paiement.Fonction}</td>
                  <td className="p-2 border">{paiement.NomTournoi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
