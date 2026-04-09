"use client";

import { useEffect, useMemo, useState } from "react";
import inscriptionService, {
  type AllUserNonAdmin,
  type EquipeCompleteAdmin,
} from "../../../services/inscription.service";
import { getRoleLabel } from "@/lib/roles";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState<AllUserNonAdmin[]>([]);
  const [equipes, setEquipes] = useState<EquipeCompleteAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [participantTargetEquipe, setParticipantTargetEquipe] = useState<Record<string, number | "">>({});
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingNom, setEditingNom] = useState("");
  const [editingPrenom, setEditingPrenom] = useState("");
  const [editingCourriel, setEditingCourriel] = useState("");

  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  const getParticipantTypeLabel = (participant: AllUserNonAdmin) => {
    if (participant.TypeParticipant === "COMMANDITE_PARTICIPANT") {
      return "Commandite équipe";
    }
    if (participant.TypeParticipant === "COMMANDITE_PLACE") {
      return "Commandite place";
    }
    return getRoleLabel(participant.Fonction, participant.StatutEmploye);
  };

  const getInscritParLabel = (participant: AllUserNonAdmin) => {
    const fullName = `${participant.InscritParPrenom || ""} ${participant.InscritParNom || ""}`.trim() || "—";
    const matricule = participant.InscritParMatricule?.trim() || "—";
    return `${fullName} (${matricule})`;
  };

  const getParticipantRowKey = (participant: AllUserNonAdmin) => {
    const tournoiPart = participant.IdTournoi ?? "NA";
    const inscriptionPart = participant.IdInscription ?? "NA";
    return `${participant.IdParticipant}-${tournoiPart}-${inscriptionPart}`;
  };

  const getEquipeMemberCount = (equipe: EquipeCompleteAdmin) => Number(equipe.NombreMembres ?? equipe.Joueurs.length ?? 0);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [participantsData, equipesData] = await Promise.all([
        inscriptionService.getAllNonAdminUsers(),
        inscriptionService.getEquipesCompletesAdmin(),
      ]);

      const sorted = participantsData
        .filter((item) => item.Fonction !== "ADMIN")
        .sort((a, b) => {
          const aManage = Number(Boolean(a.IdParticipant && a.IdTournoi));
          const bManage = Number(Boolean(b.IdParticipant && b.IdTournoi));
          if (aManage !== bManage) {
            return bManage - aManage;
          }

          const tournoiCompare = (a.NomTournoi || "").localeCompare(b.NomTournoi || "", "fr");
          if (tournoiCompare !== 0) {
            return tournoiCompare;
          }

          return `${a.Prenom} ${a.Nom}`.localeCompare(`${b.Prenom} ${b.Nom}`, "fr");
        });

      setParticipants(sorted);
      setEquipes(equipesData);
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement des participants"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const equipesByTournoi = useMemo(() => {
    return equipes.reduce<Record<number, EquipeCompleteAdmin[]>>((acc, equipe) => {
      if (!acc[equipe.IdTournoi]) {
        acc[equipe.IdTournoi] = [];
      }
      acc[equipe.IdTournoi].push(equipe);
      return acc;
    }, {});
  }, [equipes]);

  const findCurrentEquipeForParticipant = (participant: AllUserNonAdmin) => {
    if (!participant.IdEquipe) {
      return null;
    }

    return equipes.find((equipe) => Number(equipe.IdEquipe) === Number(participant.IdEquipe)) || null;
  };

  const handleAssignParticipant = async (participant: AllUserNonAdmin) => {
    if (!participant.IdParticipant || !participant.IdTournoi) {
      setError("Participant invalide pour le changement d'équipe.");
      return;
    }

    const key = getParticipantRowKey(participant);
    const targetEquipeId = participantTargetEquipe[key];

    if (!targetEquipeId) {
      setError("Sélectionnez une équipe cible.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await inscriptionService.addOrMoveMembreEquipe(Number(targetEquipeId), {
        idParticipant: Number(participant.IdParticipant),
        idTournoi: Number(participant.IdTournoi),
      });
      setMessage("Équipe du participant mise à jour.");
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur lors du changement d'équipe"));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (participant: AllUserNonAdmin) => {
    setEditingKey(getParticipantRowKey(participant));
    setEditingNom(participant.Nom);
    setEditingPrenom(participant.Prenom);
    setEditingCourriel(participant.Courriel);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setEditingNom("");
    setEditingPrenom("");
    setEditingCourriel("");
  };

  const handleSaveEdit = async (participant: AllUserNonAdmin) => {
    if (!editingNom.trim() || !editingPrenom.trim() || !editingCourriel.trim()) {
      setError("Nom, prénom et courriel sont requis.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await inscriptionService.updateParticipantAdmin(participant.IdParticipant, {
        nom: editingNom.trim(),
        prenom: editingPrenom.trim(),
        courriel: editingCourriel.trim(),
      });
      setMessage("Participant modifié.");
      cancelEdit();
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur modification participant"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteParticipant = async (participant: AllUserNonAdmin) => {
    const confirmed = window.confirm("Voulez-vous vraiment supprimer ce participant ?");
    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      if (participant.TypeParticipant === "INSCRIPTION_UTILISATEUR" && participant.IdInscription) {
        await inscriptionService.deleteInscriptionAdmin(Number(participant.IdInscription));
      } else {
        await inscriptionService.deleteParticipantAdmin(Number(participant.IdParticipant));
      }

      setMessage("Participant supprimé.");
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression participant"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestion des participants</h1>
      <AdminNav current="participants" />

      {loading && <p>Chargement...</p>}
      {error && (
        <>
          <p className="text-red-600">{error}</p>
          {isAdminAuthError && secondsRemaining !== null && (
            <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
          )}
        </>
      )}
      {message && <p className="text-green-700">{message}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto border rounded p-4">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">N°</th>
                <th className="border p-2">Nom</th>
                <th className="border p-2">Prénom</th>
                <th className="border p-2">Courriel</th>
                <th className="border p-2">Date inscription</th>
                <th className="border p-2">Type</th>
                <th className="border p-2">Inscrit par</th>
                <th className="border p-2">Équipe actuelle</th>
                <th className="border p-2">Changer équipe</th>
                <th className="border p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {participants.length === 0 && (
                <tr>
                  <td className="border p-2 text-center" colSpan={10}>
                    Aucun participant trouvé.
                  </td>
                </tr>
              )}

              {participants.map((participant, index) => {
                const key = getParticipantRowKey(participant);
                const isEditing = editingKey === key;
                const currentEquipe = findCurrentEquipeForParticipant(participant);
                const canManageTeam = Boolean(participant.IdParticipant && participant.IdTournoi);
                const tournoiId = participant.IdTournoi ? Number(participant.IdTournoi) : null;
                const equipesTournoi = tournoiId ? equipesByTournoi[tournoiId] || [] : [];
                const equipesDisponibles = equipesTournoi.filter(
                  (equipe) => getEquipeMemberCount(equipe) < 4 || equipe.IdEquipe === currentEquipe?.IdEquipe
                );

                return (
                  <tr key={key}>
                    <td className="border p-2 text-center">{index + 1}</td>
                    <td className="border p-2">
                      {isEditing ? (
                        <input
                          className="border rounded p-1 w-full"
                          value={editingNom}
                          onChange={(event) => setEditingNom(event.target.value)}
                          disabled={submitting}
                        />
                      ) : (
                        participant.Nom
                      )}
                    </td>
                    <td className="border p-2">
                      {isEditing ? (
                        <input
                          className="border rounded p-1 w-full"
                          value={editingPrenom}
                          onChange={(event) => setEditingPrenom(event.target.value)}
                          disabled={submitting}
                        />
                      ) : (
                        participant.Prenom
                      )}
                    </td>
                    <td className="border p-2">
                      {isEditing ? (
                        <input
                          className="border rounded p-1 w-full"
                          value={editingCourriel}
                          onChange={(event) => setEditingCourriel(event.target.value)}
                          disabled={submitting}
                        />
                      ) : (
                        participant.Courriel
                      )}
                    </td>
                    <td className="border p-2">
                      {participant.DateInscription
                        ? new Date(participant.DateInscription).toLocaleDateString("fr-CA")
                        : "—"}
                    </td>
                    <td className="border p-2">
                      {getParticipantTypeLabel(participant)}
                    </td>
                    <td className="border p-2">{getInscritParLabel(participant)}</td>
                    <td className="border p-2">{currentEquipe?.NomEquipe || "Aucune"}</td>
                    <td className="border p-2">
                      <select
                        value={participantTargetEquipe[key] || ""}
                        onChange={(event) =>
                          setParticipantTargetEquipe((prev) => ({
                            ...prev,
                            [key]: event.target.value ? Number(event.target.value) : "",
                          }))
                        }
                        className="border rounded p-2 min-w-[200px]"
                        disabled={submitting || !canManageTeam}
                      >
                        <option value="">Choisir équipe</option>
                        {equipesDisponibles.map((equipe) => (
                          <option key={equipe.IdEquipe} value={equipe.IdEquipe}>
                            {equipe.NomEquipe} ({getEquipeMemberCount(equipe)}/4)
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border p-2">
                      <div className="flex flex-wrap gap-2">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              className="px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                              onClick={() => handleSaveEdit(participant)}
                              disabled={submitting}
                            >
                              Sauvegarder
                            </button>
                            <button
                              type="button"
                              className="px-3 py-1 rounded bg-slate-500 text-white hover:bg-slate-600"
                              onClick={cancelEdit}
                              disabled={submitting}
                            >
                              Annuler
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                            onClick={() => startEdit(participant)}
                            disabled={submitting}
                          >
                            Modifier
                          </button>
                        )}

                        <button
                          type="button"
                          className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                          onClick={() => handleAssignParticipant(participant)}
                          disabled={submitting || !participantTargetEquipe[key] || !canManageTeam}
                        >
                          Changer équipe
                        </button>

                        <button
                          type="button"
                          className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                          onClick={() => handleDeleteParticipant(participant)}
                          disabled={submitting}
                        >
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
      )}
    </div>
  );
}
