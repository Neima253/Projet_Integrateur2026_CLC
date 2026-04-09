/**
 * MODULE: BackEnd/controllers/equipe.controller.js
 * Rôle: Expose les endpoints HTTP et orchestre les validations, services et réponses API.
 */
import {
    createEmptyEquipeService,
	getAllEquipesAdminService,
	getEquipesTournoiService,
	moveOrAddMemberEquipeService,
	removeMemberEquipeService,
	removeMemberEquipeByParticipantService,
	getAllNonAdminUsersService,
	updateEquipeService,
	deleteEquipeService,
	updateParticipantAdminService,
	deleteParticipantAdminService,
} from "../services/equipe.service.js";

/**
 * BLOC: liste de toutes les équipes avec leurs membres (pour l'administration)
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function listAllEquipesAdmin(req, res, next) {
	try {
		const equipes = await getAllEquipesAdminService();
		return res.status(200).json(equipes);
	} catch (error) {
		return next(error);
	}
}

/**
 * BLOC: liste des équipes d'un tournoi spécifique
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function listEquipesTournoi(req, res, next) {
	try {
		const idTournoi = Number(req.params.idTournoi);
		const equipes = await getEquipesTournoiService(idTournoi);
		return res.status(200).json(equipes);
	} catch (error) {
		return next(error);
	}
}

/**
 * BLOC: création d'une équipe vide
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function createEmptyEquipe(req, res, next) {
	try {
		const idTournoi = Number(req.params.idTournoi);
		const { nomEquipe } = req.body;
		if (!nomEquipe) {
			return res.status(400).json({ message: "Nom équipe requis" });
		}
		const equipe = await createEmptyEquipeService({ idTournoi, nomEquipe });
		return res.status(201).json({ message: "Équipe vide créée", equipe });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

/**
 * BLOC: déplacement ou ajout d'un membre à une équipe
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function moveOrAddMemberEquipe(req, res, next) {
	try {
		const idEquipe = Number(req.params.idEquipe);
		const { idUtilisateur, idTournoi, idParticipant } = req.body;
		await moveOrAddMemberEquipeService({ idEquipe, idUtilisateur, idTournoi, idParticipant });
		return res.status(200).json({ message: "Utilisateur ajouté/déplacé dans l'équipe" });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

/**
 * BLOC: suppression d'un membre d'une équipe
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function removeMemberEquipe(req, res, next) {
	try {
		const idParticipant = Number(req.params.idParticipant);
		if (idParticipant) {
			await removeMemberEquipeByParticipantService({ idParticipant });
			return res.status(200).json({ message: "Participant retiré de l'équipe" });
		}

		const idUtilisateur = Number(req.params.idUtilisateur);
		const idTournoi = Number(req.query.idTournoi);
		await removeMemberEquipeService({ idUtilisateur, idTournoi });
		return res.status(200).json({ message: "Utilisateur retiré de l'équipe" });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

/**
 * BLOC: obtention de tous les utilisateurs non administrateurs
 * Rôle: Gère les utilisateurs non administrateurs (consultation).
 */
export async function getAllNonAdminUsers(req, res, next) {
	try {
		const users = await getAllNonAdminUsersService();
		return res.status(200).json(users);
	} catch (error) {
		return next(error);
	}
}

export async function updateEquipe(req, res, next) {
	try {
		const idEquipe = Number(req.params.idEquipe);
		const nomEquipe = String(req.body?.nomEquipe || "").trim();

		if (!idEquipe || !nomEquipe) {
			return res.status(400).json({ message: "Id équipe et nom équipe requis" });
		}

		const equipe = await updateEquipeService({ idEquipe, nomEquipe });
		return res.status(200).json({ message: "Équipe modifiée", equipe });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

export async function deleteEquipe(req, res, next) {
	try {
		const idEquipe = Number(req.params.idEquipe);
		if (!idEquipe) {
			return res.status(400).json({ message: "Id équipe requis" });
		}

		await deleteEquipeService({ idEquipe });
		return res.status(200).json({ message: "Équipe supprimée" });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

export async function updateParticipantAdmin(req, res, next) {
	try {
		const idParticipant = Number(req.params.idParticipant);
		const { nom, prenom, courriel } = req.body;

		if (!idParticipant || !nom || !prenom || !courriel) {
			return res.status(400).json({ message: "Id participant, nom, prénom et courriel requis" });
		}

		await updateParticipantAdminService({ idParticipant, nom, prenom, courriel });
		return res.status(200).json({ message: "Participant modifié" });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}

export async function deleteParticipantAdmin(req, res, next) {
	try {
		const idParticipant = Number(req.params.idParticipant);

		if (!idParticipant) {
			return res.status(400).json({ message: "Id participant requis" });
		}

		await deleteParticipantAdminService({ idParticipant });
		return res.status(200).json({ message: "Participant supprimé" });
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}
