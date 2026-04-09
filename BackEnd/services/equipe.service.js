/**
 * MODULE: BackEnd/services/equipe.service.js
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import {
	countEquipesByTournoi,
	countMembersInEquipe,
	createEquipe,
	findInscriptionByUserAndTournoi,
	getTournoiById,
	listAllEquipesWithMembers,
	listEquipesByTournoi,
	updateInscriptionEquipe,
	listNonAdminUsers,
	findEquipeById,
	updateEquipeName,
	clearEquipeMembers,
	deleteEquipeById,
	findParticipantById,
	updateParticipantEquipe,
	updateParticipantCommanditeById,
	updateCommanditePlaceById,
	deleteParticipantCommanditeById,
	deleteCommanditePlaceById,
	updateUtilisateurAdminParticipant,
} from "../Model/inscription.model.js";

/**
 * BLOC: Obtention de toutes les équipes avec leurs membres (pour l'administration)
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function getAllEquipesAdminService() {
	return listAllEquipesWithMembers();
}

/**
 * BLOC: Obtention des équipes d'un tournoi spécifique
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function getEquipesTournoiService(idTournoi) {
	return listEquipesByTournoi(idTournoi);
}

/**
 * BLOC: Obtention tous les utilisateurs non administrateurs (pour l'administration)
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function getAllNonAdminUsersService() {
	return listNonAdminUsers();
}

/**
 * BLOC: Création d'une équipe vide
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function createEmptyEquipeService({ idTournoi, nomEquipe }) {
	const tournoi = await getTournoiById(idTournoi);
	if (!tournoi) {
		const error = new Error("Tournoi introuvable");
		error.status = 404;
		throw error;
	}

	const nombreEquipes = await countEquipesByTournoi(idTournoi);
	if (nombreEquipes >= tournoi.NombreEquipeMax) {
		const error = new Error("Nombre maximum d'équipes atteint");
		error.status = 400;
		throw error;
	}

	return createEquipe({ nomEquipe, idTournoi });
}

/**
 * BLOC: Déplacement ou ajout d'un membre à une équipe
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function moveOrAddMemberEquipeService({ idEquipe, idUtilisateur, idTournoi, idParticipant }) {
	const equipe = await findEquipeById(idEquipe);
	if (!equipe) {
		const error = new Error("Équipe introuvable");
		error.status = 404;
		throw error;
	}

	const members = await countMembersInEquipe(idEquipe);

	if (idParticipant) {
		const participant = await findParticipantById(Number(idParticipant));
		if (!participant) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}

		if (Number(idTournoi) !== Number(equipe.IdTournoi)) {
			const error = new Error("Le participant doit être affecté à une équipe du même tournoi");
			error.status = 400;
			throw error;
		}

		if (members >= 4 && Number(participant.IdEquipe || 0) !== Number(idEquipe)) {
			const error = new Error("Équipe complète (4 joueurs)");
			error.status = 400;
			throw error;
		}

		const updated = await updateParticipantEquipe({ idParticipant: Number(idParticipant), idEquipe: Number(idEquipe) });
		if (!updated) {
			const error = new Error("Impossible de déplacer le participant");
			error.status = 400;
			throw error;
		}
		return;
	}

	const inscription = await findInscriptionByUserAndTournoi(Number(idUtilisateur), Number(idTournoi));
	if (!inscription) {
		const error = new Error("Inscription utilisateur introuvable pour ce tournoi");
		error.status = 404;
		throw error;
	}

	if (members >= 4 && inscription.IdEquipe !== idEquipe) {
		const error = new Error("Équipe complète (4 joueurs)");
		error.status = 400;
		throw error;
	}

	await updateInscriptionEquipe({ idInscription: inscription.IdInscription, idEquipe });
}

/**
 * BLOC: Suppression d'un membre d'une équipe
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function removeMemberEquipeService({ idUtilisateur, idTournoi }) {
	if (idUtilisateur === undefined || idUtilisateur === null) {
		const error = new Error("Identifiant utilisateur requis");
		error.status = 400;
		throw error;
	}

	const inscription = await findInscriptionByUserAndTournoi(idUtilisateur, idTournoi);
	if (!inscription) {
		const error = new Error("Inscription introuvable");
		error.status = 404;
		throw error;
	}

	await updateInscriptionEquipe({ idInscription: inscription.IdInscription, idEquipe: null });
}

export async function removeMemberEquipeByParticipantService({ idParticipant }) {
	const participant = await findParticipantById(Number(idParticipant));
	if (!participant) {
		const error = new Error("Participant introuvable");
		error.status = 404;
		throw error;
	}

	const updated = await updateParticipantEquipe({ idParticipant: Number(idParticipant), idEquipe: null });
	if (!updated) {
		const error = new Error("Impossible de retirer le participant de l'équipe");
		error.status = 400;
		throw error;
	}
}

export async function updateEquipeService({ idEquipe, nomEquipe }) {
	const equipe = await findEquipeById(idEquipe);
	if (!equipe) {
		const error = new Error("Équipe introuvable");
		error.status = 404;
		throw error;
	}

	const updated = await updateEquipeName({ idEquipe, nomEquipe });
	if (!updated) {
		const error = new Error("Impossible de modifier l'équipe");
		error.status = 400;
		throw error;
	}

	return findEquipeById(idEquipe);
}

export async function deleteEquipeService({ idEquipe }) {
	const equipe = await findEquipeById(idEquipe);
	if (!equipe) {
		const error = new Error("Équipe introuvable");
		error.status = 404;
		throw error;
	}

	await clearEquipeMembers(idEquipe);

	const deleted = await deleteEquipeById(idEquipe);
	if (!deleted) {
		const error = new Error("Impossible de supprimer l'équipe");
		error.status = 400;
		throw error;
	}
}

export async function updateParticipantAdminService({ idParticipant, nom, prenom, courriel }) {
	const participant = await findParticipantById(idParticipant);
	if (!participant) {
		const error = new Error("Participant introuvable");
		error.status = 404;
		throw error;
	}

	if (participant.IdUtilisateur) {
		const updated = await updateUtilisateurAdminParticipant({
			idUtilisateur: participant.IdUtilisateur,
			nom,
			prenom,
			courriel,
		});

		if (!updated) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}

		return;
	}

	if (participant.IdParticipantCommandite) {
		const updated = await updateParticipantCommanditeById({
			idParticipantCommandite: participant.IdParticipantCommandite,
			nom,
			prenom,
			courriel,
		});

		if (!updated) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}

		return;
	}

	if (participant.IdCommanditePlace) {
		const updated = await updateCommanditePlaceById({
			idCommanditePlace: participant.IdCommanditePlace,
			nom,
			prenom,
			courriel,
		});

		if (!updated) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}

		return;
	}

	const error = new Error("Type de participant non géré");
	error.status = 400;
	throw error;
}

export async function deleteParticipantAdminService({ idParticipant }) {
	const participant = await findParticipantById(idParticipant);
	if (!participant) {
		const error = new Error("Participant introuvable");
		error.status = 404;
		throw error;
	}

	if (participant.IdParticipantCommandite) {
		const deleted = await deleteParticipantCommanditeById(participant.IdParticipantCommandite);
		if (!deleted) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}
		return;
	}

	if (participant.IdCommanditePlace) {
		const deleted = await deleteCommanditePlaceById(participant.IdCommanditePlace);
		if (!deleted) {
			const error = new Error("Participant introuvable");
			error.status = 404;
			throw error;
		}
		return;
	}

	const error = new Error("Suppression non autorisée pour ce type de participant");
	error.status = 400;
	throw error;
}
