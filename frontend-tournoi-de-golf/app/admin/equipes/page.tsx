/**
 * MODULE: frontend-tournoi-de-golf/app/admin/equipes/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import inscriptionService, {
  type EquipeCompleteAdmin,
  type Tournoi,
  type AllUserNonAdmin,
} from "../../../services/inscription.service";

import { getRoleLabel } from "@/lib/roles";
import { getAdminPageErrorMessage } from "@/lib/admin-errors";
import { useAdminAuthRedirect } from "@/hooks/useAdminAuthRedirect";
import AdminNav from "@/ui/components/layout/AdminNav";

/**
 * BLOC: EquipesPage
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */

/**  Types spécifiques à la page d'administration des équipes, 
 * incluant les structures de données pour les équipes complètes, l
 * es inscriptions et les tournois.
 */
export default function EquipesPage() {
  const [equipes, setEquipes] = useState<EquipeCompleteAdmin[]>([]);
  // const [inscriptions, setInscriptions] = useState<AdminInscription[]>([]);
  const[inscriptionsNonAdmin, setAllNonAdminUsers] = useState<AllUserNonAdmin[]>([]);
  const [tournoisOuverts, setTournoisOuverts] = useState<Tournoi[]>([]);
  const [selectedEquipeId, setSelectedEquipeId] = useState<number | null>(null);
  const [nomNouvelleEquipe, setNomNouvelleEquipe] = useState("");
  const [editingEquipeId, setEditingEquipeId] = useState<number | null>(null);
  const [editingEquipeName, setEditingEquipeName] = useState("");
  const [tournoiCreationId, setTournoiCreationId] = useState<number | "">("");
  const [participantTargetEquipe, setParticipantTargetEquipe] = useState<Record<string, number | "">>({});
  const [showParticipants, setShowParticipants] = useState(false);
  const [showSelectedEquipePlayers, setShowSelectedEquipePlayers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
// Ce hook personnalisé gère les erreurs d'authentification spécifiques à l'administration,
  const { isAdminAuthError, secondsRemaining } = useAdminAuthRedirect(error);

  const getParticipantTypeLabel = (participant: AllUserNonAdmin) => {
    if (participant.TypeParticipant === "COMMANDITE_PARTICIPANT") {
      return "Participant commandité";
    }
    if (participant.TypeParticipant === "COMMANDITE_PLACE") {
      return "Invité commandite place";
    }
    return getRoleLabel(participant.Fonction, participant.StatutEmploye);
  };

  const getParticipantRowKey = (participant: AllUserNonAdmin) => {
    const tournoiPart = participant.IdTournoi ?? "NA";
    const inscriptionPart = participant.IdInscription ?? "NA";
    return `${participant.IdParticipant}-${tournoiPart}-${inscriptionPart}`;
  };

  const getEquipeMemberCount = (equipe: EquipeCompleteAdmin) => Number(equipe.NombreMembres ?? equipe.Joueurs.length ?? 0);
// /**    Cette fonction charge toutes les données nécessaires à l'affichage de la page : les équipes, les inscriptions et les tournois ouverts. 
// * Elle gère également la logique de sélection de l'équipe et du tournoi pour la création d'équipe.
//  * En cas d'erreur lors du chargement, elle met à jour l'état d'erreur pour informer l'utilisateur.
//  * Cette approche centralisée garantit que toutes les données sont synchronisées et prêtes à être utilisées dans l'interface utilisateur, tout en offrant une expérience fluide et réactive.
//  */
//   const loadAll = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const [equipesData, inscriptionsData, tournoisData] = await Promise.all([
//         inscriptionService.getEquipesCompletesAdmin(),
//         inscriptionService.getInscriptionsAdmin(),
//         inscriptionService.getOpenTournois(),
//       ]);

//       setEquipes(equipesData);
//       setInscriptions(inscriptionsData);
//       setTournoisOuverts(tournoisData);

//       if (equipesData.length > 0) {
//         const hasSelected = equipesData.some((equipe) => equipe.IdEquipe === selectedEquipeId);
//         if (!hasSelected) {
//           setSelectedEquipeId(equipesData[0].IdEquipe);
//         }
//       } else {
//         setSelectedEquipeId(null);
//       }

//       if (tournoisData.length > 0 && tournoiCreationId === "") {
//         setTournoiCreationId(tournoisData[0].IdTournoi);
//       }
//     } catch (err) {
//       setError(getAdminPageErrorMessage(err, "Erreur chargement des équipes"));
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Le useEffect initial charge toutes les données nécessaires à l'affichage de la page dès le montage du composant.
//   // Il s'assure que les équipes, les inscriptions et les tournois ouverts sont disponibles pour l'utilisateur dès qu'il accède à la page, offrant ainsi une expérience utilisateur fluide et réactive.
//   useEffect(() => {
//     loadAll();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const selectedEquipe = equipes.find((equipe) => equipe.IdEquipe === selectedEquipeId) || null;

//   /** Le useMemo participants calcule une liste unique de participants (joueurs) 
//    * à partir des inscriptions, en filtrant les administrateurs et en 
//    * évitant les doublons.
//    */

//   const participants = useMemo(() => {
//     const map = new Map<string, AdminInscription>();
//     inscriptions
//       .filter((item) => item.Fonction !== "ADMIN")
//       .forEach((item) => {
//         const key = `${item.IdTournoi}-${item.IdUtilisateur}`;
//         if (!map.has(key)) {
//           map.set(key, item);
//         }
//       });
//     return Array.from(map.values());
//   }, [inscriptions]);

//   const findCurrentEquipeForParticipant = (participant: AdminInscription) => {
//     return equipes.find(
//       (equipe) =>
//         equipe.IdTournoi === participant.IdTournoi &&
//         equipe.Joueurs.some((joueur) => joueur.IdUtilisateur === participant.IdUtilisateur)
//     );
//   };

//   const equipesByTournoi = useMemo(() => {
//     return equipes.reduce<Record<number, EquipeCompleteAdmin[]>>((acc, equipe) => {
//       if (!acc[equipe.IdTournoi]) {
//         acc[equipe.IdTournoi] = [];
//       }
//       acc[equipe.IdTournoi].push(equipe);
//       return acc;
//     }, {});
//   }, [equipes]);

//   const handleCreateEmptyTeam = async () => {
//     if (!tournoiCreationId || !nomNouvelleEquipe.trim()) {
//       setError("Sélectionnez un tournoi ouvert et saisissez un nom d'équipe.");
//       return;
//     }

//     setSubmitting(true);
//     setError("");
//     setMessage("");
//     try {
//       await inscriptionService.createEquipeEmpty(Number(tournoiCreationId), nomNouvelleEquipe.trim());
//       setMessage("Équipe vide créée avec succès.");
//       setNomNouvelleEquipe("");
//       await loadAll();
//     } catch (err) {
//       setError(getAdminPageErrorMessage(err, "Erreur lors de la création de l'équipe"));
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleAssignParticipant = async (participant: AdminInscription) => {
//     const key = `${participant.IdTournoi}-${participant.IdUtilisateur}`;
//     const targetEquipeId = participantTargetEquipe[key];

//     if (!targetEquipeId) {
//       setError("Sélectionnez une équipe cible.");
//       return;
//     }

//     setSubmitting(true);
//     setError("");
//     setMessage("");
//     try {
//       await inscriptionService.addOrMoveMembreEquipe(Number(targetEquipeId), {
//         idUtilisateur: participant.IdUtilisateur,
//         idTournoi: participant.IdTournoi,
//       });
//       setMessage("Participant ajouté/déplacé dans l'équipe.");
//       await loadAll();
//     } catch (err) {
//       setError(getAdminPageErrorMessage(err, "Erreur lors du changement d'équipe"));
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleRemoveParticipantFromEquipe = async (participant: AdminInscription) => {
//     const currentEquipe = findCurrentEquipeForParticipant(participant);
//     if (!currentEquipe) {
//       setError("Ce participant n'est dans aucune équipe.");
//       return;
//     }

//     setSubmitting(true);
//     setError("");
//     setMessage("");
//     try {
//       await inscriptionService.removeMembreEquipe(
//         currentEquipe.IdEquipe,
//         participant.IdUtilisateur,
//         participant.IdTournoi
//       );
//       setMessage("Participant retiré de son équipe.");
//       await loadAll();
//     } catch (err) {
//       setError(getAdminPageErrorMessage(err, "Erreur lors du retrait du participant"));
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="p-6 space-y-6">
//       <h1 className="text-2xl font-bold">Gestion des équipes et joueurs</h1>
//       <AdminNav current="equipes" />

//       {loading && <p>Chargement...</p>}
//       {error && (
//         <>
//           <p className="text-red-600">{error}</p>
//           {isAdminAuthError && secondsRemaining !== null && (
//             <p className="text-amber-700">Redirection automatique vers la connexion dans {secondsRemaining}s...</p>
//           )}
//         </>
//       )}
//       {message && <p className="text-green-700">{message}</p>}

//       {!loading && !error && (
//         <>
//           <div className="border rounded p-4 space-y-3">
//             <h2 className="text-lg font-semibold">Équipes</h2>
//             <p className="text-sm text-slate-600">
//               Cette section liste uniquement les équipes. Sélectionnez une équipe pour afficher ses joueurs en bas de page.
//             </p>

//             <div className="flex flex-wrap gap-2">
//               <button
//                 type="button"
//                 className="px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-800"
//                 onClick={() => setShowSelectedEquipePlayers((prev) => !prev)}
//               >
//                 {showSelectedEquipePlayers
//                   ? "Masquer joueurs de l'équipe sélectionnée"
//                   : "Afficher les joueurs de l'équipe sélectionnée"}
//               </button>
//             </div>

//             <div className="overflow-x-auto">
//               <table className="min-w-full border border-gray-300">
//                 <thead className="bg-gray-100">
//                   <tr>
//                     <th className="border p-2">ID</th>
//                     <th className="border p-2">Nom équipe</th>
//                     <th className="border p-2">Tournoi</th>
//                     <th className="border p-2">Joueurs</th>
//                     <th className="border p-2">Action</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {equipes.length === 0 && (
//                     <tr>
//                       <td className="border p-2 text-center" colSpan={5}>
//                         Aucune équipe enregistrée.
//                       </td>
//                     </tr>
//                   )}
//                   {equipes.map((equipe) => (
//                     <tr key={equipe.IdEquipe}>
//                       <td className="border p-2">{equipe.IdEquipe}</td>
//                       <td className="border p-2">{equipe.NomEquipe}</td>
//                       <td className="border p-2">{equipe.NomTournoi}</td>
//                       <td className="border p-2">{equipe.Joueurs.length}/4</td>
//                       <td className="border p-2">
//                         <button
//                           type="button"
//                           className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
//                           onClick={() => {
//                             setSelectedEquipeId(equipe.IdEquipe);
//                             setShowSelectedEquipePlayers(true);
//                           }}
//                         >
//                           Sélectionner
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Créer une équipe vide */}
//           {/* Cette section permet de créer une nouvelle équipe vide pour un tournoi sélectionné. */}

//           <div className="border rounded p-4 space-y-3">
//             <h2 className="text-lg font-semibold">Créer une équipe vide</h2>
//             <div className="flex flex-wrap gap-3 items-end">

//               {/* Sélection du tournoi pour la création de l'équipe */}
//               <label className="flex flex-col text-sm">
//                 Tournoi ouvert
//                 <select
//                   value={tournoiCreationId}
//                   onChange={(event) => setTournoiCreationId(event.target.value ? Number(event.target.value) : "")}
//                   className="border rounded p-2 min-w-[260px]"
//                   disabled={submitting}
//                 >
//                   <option value="">Sélectionner un tournoi</option>
//                   {tournoisOuverts.map((tournoi) => (
//                     <option key={tournoi.IdTournoi} value={tournoi.IdTournoi}>
//                       {tournoi.NomTournoi}
//                     </option>
//                   ))}
//                 </select>
//               </label>

//               {/* Nom de la nouvelle équipe */}
//               <label className="flex flex-col text-sm">
//                 Nom de la nouvelle équipe
//                 <input
//                   type="text"
//                   value={nomNouvelleEquipe}
//                   onChange={(event) => setNomNouvelleEquipe(event.target.value)}
//                   className="border rounded p-2 min-w-[280px]"
//                   placeholder="Ex: Les Aigles"
//                   disabled={submitting}
//                 />
//               </label>

//               {/* Bouton pour créer une nouvelle équipe vide */}
//               {/* En cliquant sur ce bouton, une nouvelle équipe vide sera créée pour le tournoi sélectionné. */}
//               <button
//                 type="button"
//                 onClick={handleCreateEmptyTeam}
//                 className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
//                 disabled={submitting || !tournoiCreationId || !nomNouvelleEquipe.trim()}
//               >
//                 Créer équipe vide
//               </button>
//             </div>
//           </div>

//           {/* Participants Section */}
//           {/* En cliquant sur le bouton ci-dessous, vous pouvez afficher ou masquer la liste complète des participants.
//            du tournoi dans un tableau interactif. Avec la possibilite de changer l'équipe de chaque participant, d'ajouter
//            ou de supprimer un participant d'une equipe */}
//           <div className="border rounded p-4 space-y-3">
//             <h2 className="text-lg font-semibold">Tous les participants (joueurs)</h2>
//             <p className="text-sm text-slate-600">
//               Cliquez sur le bouton pour afficher ou masquer la liste complète des participants.
//             </p>

//             {/* Bouton pour afficher ou masquer la liste complète des participants */}
//             <button
//               type="button"
//               className="px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-800"
//               onClick={() => setShowParticipants((prev) => !prev)}
//             >
//               {/* Texte du bouton basé sur l'état d'affichage des participants */}
//               {showParticipants ? "Masquer tous les participants" : "Afficher tous les participants"}
//             </button>

//             {/* Liste des participants */}
//             {showParticipants && (
//               <div className="overflow-x-auto">
//                 <table className="min-w-full border border-gray-300">
//                   <thead className="bg-gray-100">
//                     <tr>
//                       <th className="border p-2">Participant</th>
//                       <th className="border p-2">Type</th>
//                       <th className="border p-2">Tournoi</th>
//                       <th className="border p-2">Équipe actuelle</th>
//                       <th className="border p-2">Nouvelle équipe</th>
//                       <th className="border p-2">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {participants.length === 0 && (
//                       <tr>
//                         <td className="border p-2 text-center" colSpan={6}>
//                           Aucun participant trouvé.
//                         </td>
//                       </tr>
//                     )}
//                     {participants.map((participant) => {
//                       const key = `${participant.IdTournoi}-${participant.IdUtilisateur}`;
//                       const equipesTournoi = equipesByTournoi[participant.IdTournoi] || [];
//                       const currentEquipe = findCurrentEquipeForParticipant(participant);

//                       return (
//                         <tr key={key}>
//                           <td className="border p-2">
//                             {participant.Prenom} {participant.Nom}
//                             <div className="text-xs text-slate-600">{participant.Courriel}</div>
//                           </td>
//                           <td className="border p-2">{getRoleLabel(participant.Fonction, participant.StatutEmploye)}</td>
//                           <td className="border p-2">{participant.NomTournoi}</td>
//                           <td className="border p-2">{currentEquipe?.NomEquipe || "Aucune"}</td>
//                           <td className="border p-2">
//                             <select
//                               value={participantTargetEquipe[key] || ""}
//                               onChange={(event) =>
//                                 setParticipantTargetEquipe((prev) => ({
//                                   ...prev,
//                                   [key]: event.target.value ? Number(event.target.value) : "",
//                                 }))
//                               }
//                               className="border rounded p-2 min-w-[180px]"
//                               disabled={submitting}
//                             >
//                               <option value="">Choisir équipe</option>
//                               {equipesTournoi.map((equipe) => (
//                                 <option key={equipe.IdEquipe} value={equipe.IdEquipe}>
//                                   {equipe.NomEquipe}
//                                 </option>
//                               ))}
//                             </select>
//                           </td>
//                           <td className="border p-2">
//                             <div className="flex flex-wrap gap-2">
//                               <button
//                                 type="button"
//                                 className="px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
//                                 onClick={() => handleAssignParticipant(participant)}
//                                 disabled={submitting || !participantTargetEquipe[key]}
//                               >
//                                 Ajouter / Changer
//                               </button>
//                               <button
//                                 type="button"
//                                 className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
//                                 onClick={() => handleRemoveParticipantFromEquipe(participant)}
//                                 disabled={submitting || !currentEquipe}
//                               >
//                                 Supprimer de l'équipe
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>

//           {showSelectedEquipePlayers && (
//             <div className="border rounded p-4 space-y-3">
//               <h2 className="text-lg font-semibold">Joueurs de l'équipe sélectionnée (bas de page)</h2>
//               {!selectedEquipe && <p>Sélectionnez une équipe pour voir ses joueurs.</p>}

//               {selectedEquipe && (
//                 <>
//                   <p className="text-sm text-slate-700">
//                     Équipe: <strong>{selectedEquipe.NomEquipe}</strong> • Tournoi: {selectedEquipe.NomTournoi}
//                   </p>
//                   <div className="overflow-x-auto">
//                     <table className="min-w-full border border-gray-300">
//                       <thead className="bg-gray-100">
//                         <tr>
//                           <th className="border p-2">ID Utilisateur</th>
//                           <th className="border p-2">Nom</th>
//                           <th className="border p-2">Courriel</th>
//                           <th className="border p-2">Type</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {selectedEquipe.Joueurs.length === 0 && (
//                           <tr>
//                             <td className="border p-2 text-center" colSpan={4}>
//                               Aucun joueur dans cette équipe.
//                             </td>
//                           </tr>
//                         )}
//                         {selectedEquipe.Joueurs.map((joueur) => (
//                           <tr key={`${selectedEquipe.IdEquipe}-${joueur.IdUtilisateur}-${joueur.IdInscription}`}>
//                             <td className="border p-2">{joueur.IdUtilisateur}</td>
//                             <td className="border p-2">{joueur.Prenom} {joueur.Nom}</td>
//                             <td className="border p-2">{joueur.Courriel}</td>
//                             <td className="border p-2">{getRoleLabel(joueur.Fonction)}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </>
//               )}
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );



 const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [equipesData, allNonAdminUsersData, tournoisData] = await Promise.all([
        inscriptionService.getEquipesCompletesAdmin(),
        inscriptionService.getAllNonAdminUsers(),
        inscriptionService.getOpenTournois(),
      ]);

      setEquipes(equipesData);
      setAllNonAdminUsers(allNonAdminUsersData);
      setTournoisOuverts(tournoisData);

      if (equipesData.length > 0) {
        const hasSelected = equipesData.some((equipe) => equipe.IdEquipe === selectedEquipeId);
        if (!hasSelected) {
          setSelectedEquipeId(equipesData[0].IdEquipe);
        }
      } else {
        setSelectedEquipeId(null);
      }

      if (tournoisData.length > 0 && tournoiCreationId === "") {
        setTournoiCreationId(tournoisData[0].IdTournoi);
      }
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur chargement des équipes"));
    } finally {
      setLoading(false);
    }
  };

  // Le useEffect initial charge toutes les données nécessaires à l'affichage de la page dès le montage du composant.
  // Il s'assure que les équipes, les inscriptions et les tournois ouverts sont disponibles pour l'utilisateur dès qu'il accède à la page, offrant ainsi une expérience utilisateur fluide et réactive.
  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedEquipe = equipes.find((equipe) => equipe.IdEquipe === selectedEquipeId) || null;

  /** Le useMemo participants calcule une liste unique de participants (joueurs) 
   * à partir des inscriptions, en filtrant les administrateurs et en 
   * évitant les doublons.
   */

  const participants = useMemo(() => {
    return inscriptionsNonAdmin
      .filter((item) => item.Fonction !== "ADMIN")
      .sort((a, b) => {
        const aManage = Number(Boolean(a.IdParticipant && a.IdTournoi));
        const bManage = Number(Boolean(b.IdParticipant && b.IdTournoi));
        if (aManage !== bManage) {
          return bManage - aManage;
        }

        const tournoiA = a.NomTournoi || "";
        const tournoiB = b.NomTournoi || "";
        const tournoiCompare = tournoiA.localeCompare(tournoiB, "fr");
        if (tournoiCompare !== 0) {
          return tournoiCompare;
        }

        return `${a.Prenom} ${a.Nom}`.localeCompare(`${b.Prenom} ${b.Nom}`, "fr");
      });
  }, [inscriptionsNonAdmin]);

  const findCurrentEquipeForParticipant = (participant: AllUserNonAdmin) => {
    if (!participant.IdEquipe) {
      return null;
    }

    return equipes.find((equipe) => Number(equipe.IdEquipe) === Number(participant.IdEquipe)) || null;
  };

  const equipesByTournoi = useMemo(() => {
    return equipes.reduce<Record<number, EquipeCompleteAdmin[]>>((acc, equipe) => {
      if (!acc[equipe.IdTournoi]) {
        acc[equipe.IdTournoi] = [];
      }
      acc[equipe.IdTournoi].push(equipe);
      return acc;
    }, {});
  }, [equipes]);

  const handleCreateEmptyTeam = async () => {
    if (!tournoiCreationId || !nomNouvelleEquipe.trim()) {
      setError("Sélectionnez un tournoi ouvert et saisissez un nom d'équipe.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await inscriptionService.createEquipeEmpty(Number(tournoiCreationId), nomNouvelleEquipe.trim());
      setMessage("Équipe vide créée avec succès.");
      setNomNouvelleEquipe("");
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur lors de la création de l'équipe"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEditEquipe = (idEquipe: number, nomEquipe: string) => {
    setEditingEquipeId(idEquipe);
    setEditingEquipeName(nomEquipe);
  };

  const handleCancelEditEquipe = () => {
    setEditingEquipeId(null);
    setEditingEquipeName("");
  };

  const handleSaveEquipe = async () => {
    if (!editingEquipeId || !editingEquipeName.trim()) {
      setError("Nom d'équipe requis.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await inscriptionService.updateEquipeAdmin(editingEquipeId, editingEquipeName.trim());
      setMessage("Équipe modifiée.");
      handleCancelEditEquipe();
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur modification équipe"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEquipe = async (idEquipe: number) => {
    const confirmed = window.confirm(
      "Supprimer cette équipe ? Les joueurs seront automatiquement remis sans équipe."
    );
    if (!confirmed) {
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await inscriptionService.deleteEquipeAdmin(idEquipe);
      setMessage("Équipe supprimée. Les joueurs sont maintenant sans équipe.");
      if (selectedEquipeId === idEquipe) {
        setSelectedEquipeId(null);
      }
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur suppression équipe"));
    } finally {
      setSubmitting(false);
    }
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
      setMessage("Participant ajouté/déplacé dans l'équipe.");
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur lors du changement d'équipe"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveParticipantFromEquipe = async (participant: AllUserNonAdmin) => {
    if (!participant.IdParticipant) {
      setError("Participant invalide pour le retrait d'équipe.");
      return;
    }

    const currentEquipe = findCurrentEquipeForParticipant(participant);
    if (!currentEquipe) {
      setError("Ce participant n'est dans aucune équipe.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await inscriptionService.removeMembreEquipeByParticipant(currentEquipe.IdEquipe, Number(participant.IdParticipant));
      setMessage("Participant retiré de son équipe.");
      await loadAll();
    } catch (err) {
      setError(getAdminPageErrorMessage(err, "Erreur lors du retrait du participant"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestion des équipes et joueurs</h1>
      <AdminNav current="equipes" />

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
        <>
          <div className="border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Équipes</h2>
            <p className="text-sm text-slate-600">
              Cette section liste uniquement les équipes. Sélectionnez une équipe pour afficher ses joueurs en bas de page.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-800"
                onClick={() => setShowSelectedEquipePlayers((prev) => !prev)}
              >
                {showSelectedEquipePlayers
                  ? "Masquer joueurs de l'équipe sélectionnée"
                  : "Afficher les joueurs de l'équipe sélectionnée"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2">ID</th>
                    <th className="border p-2">Nom équipe</th>
                    <th className="border p-2">Tournoi</th>
                    <th className="border p-2">Joueurs</th>
                    <th className="border p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {equipes.length === 0 && (
                    <tr>
                      <td className="border p-2 text-center" colSpan={5}>
                        Aucune équipe enregistrée.
                      </td>
                    </tr>
                  )}
                  {equipes.map((equipe) => (
                    <tr key={equipe.IdEquipe}>
                      <td className="border p-2">{equipe.IdEquipe}</td>
                      <td className="border p-2">
                        {editingEquipeId === equipe.IdEquipe ? (
                          <input
                            className="border rounded p-1 w-full"
                            value={editingEquipeName}
                            onChange={(event) => setEditingEquipeName(event.target.value)}
                            disabled={submitting}
                          />
                        ) : (
                          equipe.NomEquipe
                        )}
                      </td>
                      <td className="border p-2">{equipe.NomTournoi}</td>
                      <td className="border p-2">{getEquipeMemberCount(equipe)}/4</td>
                      <td className="border p-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                            onClick={() => {
                              setSelectedEquipeId(equipe.IdEquipe);
                              setShowSelectedEquipePlayers(true);
                            }}
                            disabled={submitting}
                          >
                            Sélectionner
                          </button>

                          {editingEquipeId === equipe.IdEquipe ? (
                            <>
                              <button
                                type="button"
                                className="px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                                onClick={handleSaveEquipe}
                                disabled={submitting}
                              >
                                Sauvegarder
                              </button>
                              <button
                                type="button"
                                className="px-3 py-1 rounded bg-slate-600 text-white hover:bg-slate-700"
                                onClick={handleCancelEditEquipe}
                                disabled={submitting}
                              >
                                Annuler
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                              onClick={() => handleStartEditEquipe(equipe.IdEquipe, equipe.NomEquipe)}
                              disabled={submitting}
                            >
                              Modifier
                            </button>
                          )}

                          <button
                            type="button"
                            className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                            onClick={() => handleDeleteEquipe(equipe.IdEquipe)}
                            disabled={submitting}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Créer une équipe vide */}
          {/* Cette section permet de créer une nouvelle équipe vide pour un tournoi sélectionné. */}

          <div className="border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Créer une équipe vide</h2>
            <div className="flex flex-wrap gap-3 items-end">

              {/* Sélection du tournoi pour la création de l'équipe */}
              <label className="flex flex-col text-sm">
                Tournoi ouvert
                <select
                  value={tournoiCreationId}
                  onChange={(event) => setTournoiCreationId(event.target.value ? Number(event.target.value) : "")}
                  className="border rounded p-2 min-w-[260px]"
                  disabled={submitting}
                >
                  <option value="">Sélectionner un tournoi</option>
                  {tournoisOuverts.map((tournoi) => (
                    <option key={tournoi.IdTournoi} value={tournoi.IdTournoi}>
                      {tournoi.NomTournoi}
                    </option>
                  ))}
                </select>
              </label>

              {/* Nom de la nouvelle équipe */}
              <label className="flex flex-col text-sm">
                Nom de la nouvelle équipe
                <input
                  type="text"
                  value={nomNouvelleEquipe}
                  onChange={(event) => setNomNouvelleEquipe(event.target.value)}
                  className="border rounded p-2 min-w-[280px]"
                  placeholder="Ex: Les Aigles"
                  disabled={submitting}
                />
              </label>

              {/* Bouton pour créer une nouvelle équipe vide */}
              {/* En cliquant sur ce bouton, une nouvelle équipe vide sera créée pour le tournoi sélectionné. */}
              <button
                type="button"
                onClick={handleCreateEmptyTeam}
                className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                disabled={submitting || !tournoiCreationId || !nomNouvelleEquipe.trim()}
              >
                Créer équipe vide
              </button>
            </div>
          </div>

          {/* Participants Section */}
          {/* En cliquant sur le bouton ci-dessous, vous pouvez afficher ou masquer la liste complète des participants.
           du tournoi dans un tableau interactif. Avec la possibilite de changer l'équipe de chaque participant, d'ajouter
           ou de supprimer un participant d'une equipe */}
          <div className="border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Tous les participants (joueurs)</h2>
            <p className="text-sm text-slate-600">
              Cliquez sur le bouton pour afficher ou masquer la liste complète des participants.
            </p>

            {/* Bouton pour afficher ou masquer la liste complète des participants */}
            <button
              type="button"
              className="px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-800"
              onClick={() => setShowParticipants((prev) => !prev)}
            >
              {/* Texte du bouton basé sur l'état d'affichage des participants */}
              {showParticipants ? "Masquer tous les participants" : "Afficher tous les participants"}
            </button>

            {/* Liste des participants */}
            {showParticipants && (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-2">N°</th>
                      <th className="border p-2">Participant</th>
                      <th className="border p-2">Type</th>
                      <th className="border p-2">Tournoi</th>
                      <th className="border p-2">Équipe actuelle</th>
                      <th className="border p-2">Nouvelle équipe</th>
                      <th className="border p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.length === 0 && (
                      <tr>
                        <td className="border p-2 text-center" colSpan={7}>
                          Aucun participant trouvé.
                        </td>
                      </tr>
                    )}
                    {participants.map((participant, index) => {
                      const key = getParticipantRowKey(participant);
                      const tournoiId = participant.IdTournoi ? Number(participant.IdTournoi) : null;
                      const equipesTournoi = tournoiId ? equipesByTournoi[tournoiId] || [] : [];
                      const currentEquipe = findCurrentEquipeForParticipant(participant);
                      const canManageTeam = Boolean(participant.IdParticipant && participant.IdTournoi);
                      const equipesDisponibles = equipesTournoi.filter(
                        (equipe) => getEquipeMemberCount(equipe) < 4 || equipe.IdEquipe === currentEquipe?.IdEquipe
                      );

                      return (
                        <tr key={key}>
                          <td className="border p-2 text-center">{index + 1}</td>
                          <td className="border p-2">
                            {participant.Prenom} {participant.Nom}
                            <div className="text-xs text-slate-600">{participant.Courriel}</div>
                            <div className="text-xs text-slate-500">{getRoleLabel(participant.Fonction, participant.StatutEmploye)}</div>
                          </td>
                          <td className="border p-2">{getParticipantTypeLabel(participant)}</td>
                          <td className="border p-2">{participant.NomTournoi || "—"}</td>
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
                              className="border rounded p-2 min-w-[180px]"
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
                              <button
                                type="button"
                                className="px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                                onClick={() => handleAssignParticipant(participant)}
                                disabled={submitting || !participantTargetEquipe[key] || !canManageTeam}
                              >
                                Ajouter / Changer
                              </button>
                              <button
                                type="button"
                                className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                                onClick={() => handleRemoveParticipantFromEquipe(participant)}
                                disabled={submitting || !currentEquipe || !canManageTeam}
                              >
                                Supprimer de l'équipe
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

          {showSelectedEquipePlayers && (
            <div className="border rounded p-4 space-y-3">
              <h2 className="text-lg font-semibold">Joueurs de l'équipe sélectionnée (bas de page)</h2>
              {!selectedEquipe && <p>Sélectionnez une équipe pour voir ses joueurs.</p>}

              {selectedEquipe && (
                <>
                  <p className="text-sm text-slate-700">
                    Équipe: <strong>{selectedEquipe.NomEquipe}</strong> • Tournoi: {selectedEquipe.NomTournoi}
                  </p>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-300">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border p-2">N°</th>
                          <th className="border p-2">ID Utilisateur</th>
                          <th className="border p-2">Nom</th>
                          <th className="border p-2">Courriel</th>
                          <th className="border p-2">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedEquipe.Joueurs.length === 0 && (
                          <tr>
                            <td className="border p-2 text-center" colSpan={5}>
                              Aucun joueur dans cette équipe.
                            </td>
                          </tr>
                        )}
                        {selectedEquipe.Joueurs.map((joueur, index) => (
                          <tr key={`${selectedEquipe.IdEquipe}-${joueur.IdUtilisateur}-${joueur.IdInscription}`}>
                            <td className="border p-2 text-center">{index + 1}</td>
                            <td className="border p-2">{joueur.IdUtilisateur}</td>
                            <td className="border p-2">{joueur.Prenom} {joueur.Nom}</td>
                            <td className="border p-2">{joueur.Courriel}</td>
                            <td className="border p-2">{getRoleLabel(joueur.Fonction)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );



}
