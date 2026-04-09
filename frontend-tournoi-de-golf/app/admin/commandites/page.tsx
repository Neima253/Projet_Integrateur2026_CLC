/**
 * MODULE: frontend-tournoi-de-golf/app/admin/commandites/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useState } from "react";
import tournoiService, { type Tournoi } from "../../../services/tournoi.service";
import inscriptionService, { type TournoiCommanditeConfig } from "../../../services/inscription.service";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: CommanditesPage
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export default function CommanditesPage() {
  const [tournois, setTournois] = useState<Tournoi[]>([]);
  const [selectedTournoiId, setSelectedTournoiId] = useState<number | null>(null);
  const [configs, setConfigs] = useState<TournoiCommanditeConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  const [nomCommandite, setNomCommandite] = useState("");
  const [typeCommandite, setTypeCommandite] = useState<"PLACES" | "EQUIPES" | "MONETAIRE">("MONETAIRE");
  const [montant, setMontant] = useState("");
  const [quantitePlaces, setQuantitePlaces] = useState("");
  const [quantiteEquipes, setQuantiteEquipes] = useState("");
  const [nombreAcceptes, setNombreAcceptes] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingPayload, setEditingPayload] = useState<Partial<{
    nomCommandite: string;
    typeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
    montant: number;
    quantitePlaces: number;
    quantiteEquipes: number;
    nombreAcceptes: number;
  }>>({});

  const loadTournois = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await tournoiService.list();
      setTournois(data);
      setSelectedTournoiId(data[0]?.IdTournoi ?? null);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement tournois"));
    } finally {
      setLoading(false);
    }
  };

  const loadConfigs = async (idTournoi: number) => {
    try {
      const data = await inscriptionService.getTournoiCommanditesConfig(idTournoi);
      setConfigs(data);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement commandites"));
    }
  };

  useEffect(() => {
    loadTournois();
  }, []);

  useEffect(() => {
    if (selectedTournoiId) {
      loadConfigs(selectedTournoiId);
    } else {
      setConfigs([]);
    }
  }, [selectedTournoiId]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedTournoiId) {
      return;
    }

    try {
      await inscriptionService.createTournoiCommanditeConfig(selectedTournoiId, {
        nomCommandite,
        typeCommandite,
        montant: Number(montant),
        quantitePlaces: quantitePlaces ? Number(quantitePlaces) : undefined,
        quantiteEquipes: quantiteEquipes ? Number(quantiteEquipes) : undefined,
        nombreAcceptes: Number(nombreAcceptes),
      });

      setNomCommandite("");
      setMontant("");
      setQuantitePlaces("");
      setQuantiteEquipes("");
      setNombreAcceptes("");
      await loadConfigs(selectedTournoiId);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur création commandite"));
    }
  };

  const handleDelete = async (idConfig: number) => {
    if (!selectedTournoiId) {
      return;
    }

    try {
      await inscriptionService.deleteTournoiCommanditeConfig(selectedTournoiId, idConfig);
      await loadConfigs(selectedTournoiId);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression commandite"));
    }
  };

  const startEdit = (config: TournoiCommanditeConfig) => {
    setEditingId(config.IdTournoiCommanditeConfig);
    setEditingPayload({
      nomCommandite: config.NomCommandite,
      typeCommandite: config.TypeCommandite,
      montant: Number(config.Montant),
      quantitePlaces: config.QuantitePlaces ?? undefined,
      quantiteEquipes: config.QuantiteEquipes ?? undefined,
      nombreAcceptes: config.NombreAcceptes,
    });
  };

  const saveEdit = async () => {
    if (!selectedTournoiId || !editingId) {
      return;
    }

    try {
      await inscriptionService.updateTournoiCommanditeConfig(selectedTournoiId, editingId, editingPayload);
      setEditingId(null);
      setEditingPayload({});
      await loadConfigs(selectedTournoiId);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur modification commandite"));
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Liste et modification des types de commandites</h1>
      <AdminNav current="commandites" />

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
        <>
          <select
            className="border rounded p-2"
            value={selectedTournoiId ?? ""}
            onChange={e => setSelectedTournoiId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Choisir un tournoi</option>
            {tournois.map(t => (
              <option key={t.IdTournoi} value={t.IdTournoi}>{t.NomTournoi}</option>
            ))}
          </select>

          {selectedTournoiId && (
            <>
              <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
                <input className="border rounded p-2" placeholder="Nom commandite" value={nomCommandite} onChange={e => setNomCommandite(e.target.value)} required />
                <select className="border rounded p-2" value={typeCommandite} onChange={e => setTypeCommandite(e.target.value as "PLACES" | "EQUIPES" | "MONETAIRE")}> 
                  <option value="MONETAIRE">Monétaire</option>
                  <option value="PLACES">Places</option>
                  <option value="EQUIPES">Équipes</option>
                </select>
                <input className="border rounded p-2" type="number" min="0" step="0.01" placeholder="Montant" value={montant} onChange={e => setMontant(e.target.value)} required />
                <input className="border rounded p-2" type="number" min="0" placeholder="Nombre acceptés" value={nombreAcceptes} onChange={e => setNombreAcceptes(e.target.value)} required />
                <input className="border rounded p-2" type="number" min="0" placeholder="Quantité places (optionnel)" value={quantitePlaces} onChange={e => setQuantitePlaces(e.target.value)} />
                <input className="border rounded p-2" type="number" min="0" placeholder="Quantité équipes (optionnel)" value={quantiteEquipes} onChange={e => setQuantiteEquipes(e.target.value)} />
                <button className="md:col-span-2 bg-purple-700 text-white rounded px-4 py-2" type="submit">Ajouter type commandite</button>
              </form>

              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-2">Nom</th>
                      <th className="border p-2">Type</th>
                      <th className="border p-2">Montant</th>
                      <th className="border p-2">Capacité</th>
                      <th className="border p-2">Utilisé</th>
                      <th className="border p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configs.map(config => {
                      const isEditing = editingId === config.IdTournoiCommanditeConfig;
                      return (
                        <tr key={config.IdTournoiCommanditeConfig}>
                          <td className="border p-2">
                            {isEditing ? (
                              <input
                                className="border rounded p-1 w-full"
                                value={editingPayload.nomCommandite ?? ""}
                                onChange={e => setEditingPayload(prev => ({ ...prev, nomCommandite: e.target.value }))}
                              />
                            ) : config.NomCommandite}
                          </td>
                          <td className="border p-2">
                            {isEditing ? (
                              <select
                                className="border rounded p-1 w-full"
                                value={editingPayload.typeCommandite ?? config.TypeCommandite}
                                onChange={e => setEditingPayload(prev => ({ ...prev, typeCommandite: e.target.value as "PLACES" | "EQUIPES" | "MONETAIRE" }))}
                              >
                                <option value="MONETAIRE">MONETAIRE</option>
                                <option value="PLACES">PLACES</option>
                                <option value="EQUIPES">EQUIPES</option>
                              </select>
                            ) : config.TypeCommandite}
                          </td>
                          <td className="border p-2">
                            {isEditing ? (
                              <input
                                className="border rounded p-1 w-full"
                                type="number"
                                min="0"
                                step="0.01"
                                value={editingPayload.montant ?? Number(config.Montant)}
                                onChange={e => setEditingPayload(prev => ({ ...prev, montant: Number(e.target.value) }))}
                              />
                            ) : Number(config.Montant).toFixed(2)}
                          </td>
                          <td className="border p-2">{config.NombreAcceptes}</td>
                          <td className="border p-2">{config.NombreUtilise || 0}</td>
                          <td className="border p-2">
                            <div className="flex gap-2">
                              {!isEditing && (
                                <button className="bg-blue-600 text-white rounded px-2 py-1" onClick={() => startEdit(config)}>
                                  Modifier
                                </button>
                              )}
                              {isEditing && (
                                <button className="bg-green-600 text-white rounded px-2 py-1" onClick={saveEdit}>
                                  Enregistrer
                                </button>
                              )}
                              {isEditing && (
                                <button className="bg-gray-500 text-white rounded px-2 py-1" onClick={() => { setEditingId(null); setEditingPayload({}); }}>
                                  Annuler
                                </button>
                              )}
                              <button className="bg-red-600 text-white rounded px-2 py-1" onClick={() => handleDelete(config.IdTournoiCommanditeConfig)}>
                                Supprimer
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
