/**
 * MODULE: frontend-tournoi-de-golf/app/admin/commanditaires/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import inscriptionService, { type CommanditaireCompletAdmin } from "../../../services/inscription.service";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: CommanditairesPage
 * Rôle: Structure l'interface utilisateur et relie les actions UI au domaine métier.
 */
export default function CommanditairesPage() {
  const [commanditaires, setCommanditaires] = useState<CommanditaireCompletAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await inscriptionService.getCommanditairesCompletsAdmin();
        setCommanditaires(data);
      } catch (err) {
        setError(getAdminPageErrorMessage(err, "Erreur chargement commanditaires"));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Liste complète des commanditaires et commandites associées</h1>
      <AdminNav current="commanditaires" />

      {loading && <p>Chargement...</p>}
      {error && (
        <>
          <p className="text-red-600">{error}</p>
          {isAdminAuthError && secondsRemaining !== null && (
            <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
          )}
        </>
      )}

      {!loading && !error && commanditaires.length === 0 && <p>Aucun commanditaire enregistré.</p>}

      {!loading && !error && commanditaires.length > 0 && (
        <div className="space-y-4">
          {commanditaires.map((commanditaire) => (
            <div key={commanditaire.IdCommanditaire} className="border rounded p-4">
              <div className="mb-3">
                <h2 className="font-semibold text-lg">{commanditaire.NomEntreprise}</h2>
                <p className="text-sm text-slate-600">
                  Contact: {commanditaire.Utilisateur.Prenom} {commanditaire.Utilisateur.Nom} - {commanditaire.Utilisateur.Courriel}
                </p>
                <p className="text-sm text-slate-600">No entreprise: {commanditaire.NumeroEntreprise || "-"}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-2">ID Commandite</th>
                      <th className="border p-2">Nom</th>
                      <th className="border p-2">Type</th>
                      <th className="border p-2">Montant</th>
                      <th className="border p-2">Tournoi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commanditaire.Commandites.length === 0 && (
                      <tr>
                        <td className="border p-2 text-center" colSpan={5}>
                          Aucune commandite associée
                        </td>
                      </tr>
                    )}
                    {commanditaire.Commandites.map((cmd) => (
                      <tr key={`${commanditaire.IdCommanditaire}-${cmd.IdCommandite}`}>
                        <td className="border p-2">{cmd.IdCommandite}</td>
                        <td className="border p-2">{cmd.NomCommandite}</td>
                        <td className="border p-2">{cmd.TypeCommandite}</td>
                        <td className="border p-2">{Number(cmd.Montant).toFixed(2)} $</td>
                        <td className="border p-2">{cmd.NomTournoi || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
