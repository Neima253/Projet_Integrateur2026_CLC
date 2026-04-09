/**
 * MODULE: frontend-tournoi-de-golf/app/admin/tournois/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import tournoiService, { type Tournoi } from "../../../services/tournoi.service";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: TournoisPage
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export default function TournoisPage() {
  const [tournois, setTournois] = useState<Tournoi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  const [nomTournoi, setNomTournoi] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [nombreEquipeMax, setNombreEquipeMax] = useState("");

  const loadTournois = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await tournoiService.list();
      setTournois(data);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement tournois"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTournois();
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await tournoiService.create({
        nomTournoi,
        dateDebut,
        dateFin,
        nombreEquipeMax: Number(nombreEquipeMax),
        inscriptionEstOuverte: true,
      });

      setNomTournoi("");
      setDateDebut("");
      setDateFin("");
      setNombreEquipeMax("");
      await loadTournois();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur création tournoi"));
    }
  };

  const handleDelete = async (idTournoi: number) => {
    setError("");
    try {
      await tournoiService.remove(idTournoi);
      await loadTournois();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression tournoi"));
    }
  };

  const handleUpdateTeamLimit = async (idTournoi: number, valeur: string) => {
    setError("");
    try {
      await tournoiService.update(idTournoi, { nombreEquipeMax: Number(valeur) });
      await loadTournois();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur modification équipe max"));
    }
  };

  const handleToggleInscription = async (idTournoi: number, isOpen: boolean | number) => {
    setError("");
    try {
      await tournoiService.update(idTournoi, { inscriptionEstOuverte: !Boolean(isOpen) });
      await loadTournois();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur ouverture/fermeture inscriptions"));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestion des tournois</h1>
      <AdminNav current="tournois" />

      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
        <input className="border rounded p-2 md:col-span-2" placeholder="Nom du tournoi" value={nomTournoi} onChange={e => setNomTournoi(e.target.value)} required />
        <input className="border rounded p-2" type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} required />
        <input className="border rounded p-2" type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} required />
        <input className="border rounded p-2 md:col-span-2" type="number" min="1" placeholder="Nombre d'équipes max" value={nombreEquipeMax} onChange={e => setNombreEquipeMax(e.target.value)} required />
        <button className="bg-green-600 text-white rounded px-4 py-2 md:col-span-2" type="submit">
          Créer le tournoi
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
        <div className="space-y-3">
          {tournois.map(tournoi => (
            <div key={tournoi.IdTournoi} className="border rounded p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-lg">{tournoi.NomTournoi}</h2>
                <button className="bg-red-600 text-white rounded px-3 py-1" onClick={() => handleDelete(tournoi.IdTournoi)}>
                  Supprimer
                </button>
              </div>

              <p>Du {new Date(tournoi.DateDebut).toLocaleDateString("fr-CA")} au {new Date(tournoi.DateFin).toLocaleDateString("fr-CA")}</p>

              <div className="flex flex-wrap items-center gap-2">
                <span>Nombre d'équipes max:</span>
                <input
                  type="number"
                  min="1"
                  className="border rounded p-1 w-24"
                  defaultValue={tournoi.NombreEquipeMax}
                  onBlur={e => handleUpdateTeamLimit(tournoi.IdTournoi, e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span>Formulaire inscription:</span>
                <button
                  className={`rounded px-3 py-1 text-white ${Boolean(tournoi.InscriptionEstOuverte) ? "bg-orange-600" : "bg-blue-600"}`}
                  onClick={() => handleToggleInscription(tournoi.IdTournoi, tournoi.InscriptionEstOuverte)}
                >
                  {Boolean(tournoi.InscriptionEstOuverte) ? "Fermer" : "Ouvrir"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
