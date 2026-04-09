/**
 * MODULE: BackEnd/services/inscption.service.js
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import { findUserByEmail,findUserByPhone, updateUserPasswordById } from "../Model/utilisateur.model.js";
import { createEmployeRetraite, findEmployeRetraiteByUser } from "../Model/employeRetraite.model.js";
import { countCommanditeUsageByConfig, getTournoiCommanditeConfigById } from "../Model/tournoi.model.js";
import {
			countEquipesByTournoi,
			countMembersInEquipe,

			createCommanditaire,
			createCommandite,
			createEquipe,
			createInscription,
			createParticipantsCommandites,
			createParticipantCommandite,
			createUtilisateur,
			createParticipant,
			createCommanditePlace,
			createCommanditeMonetaire,

			deleteInscriptionCascadeForAdmin,

			findEquipeBySecretCode,
			findCommanditaireByUser,
			findEquipeById,
			findEquipeByIdAndTournoi,
			findInscriptionByUserAndTournoi,
			findParticipantByUser,

			getAllInscriptionsForAdmin,
			getOpenTournois,
			getTournoiById,
			getUtilisateurById,

			listAllCommanditairesWithCommandites,
			listCommanditesByCommanditaireWithJoueurs,
			listInscriptionsByUserWithEquipe,

			updateInscriptionEquipe,
			updateParticipantEquipe,
			updateEquipeName,
			clearEquipeMembers,
			deleteEquipeById,
			updateJoueurCommanditeForCommanditaire,
			updateUtilisateurProfileById,
} from "../Model/inscription.model.js";

/**
 * BLOC: getOpenTournoisService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getOpenTournoisService() {
	return getOpenTournois();
}

/**
 * BLOC: getInscriptionsAdminService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function getInscriptionsAdminService() {
	return getAllInscriptionsForAdmin();
}

/**
 * BLOC: deleteInscriptionAdminService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function deleteInscriptionAdminService(idInscription) {
	return deleteInscriptionCascadeForAdmin(idInscription);
}

/**
 * BLOC: getAllCommanditairesAdminService
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function getAllCommanditairesAdminService() {
	return listAllCommanditairesWithCommandites();
}

/**
 * BLOC: getUtilisateurByIdService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function getUtilisateurByIdService(idUtilisateur) {
	return getUtilisateurById(idUtilisateur);
}

/**
 * BLOC: listInscriptionsByUserService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function listInscriptionsByUserService(idUtilisateur) {
	return listInscriptionsByUserWithEquipe(idUtilisateur);
}

/**
 * BLOC: updateUtilisateurProfileService
 * Rôle: Lit ou met à jour les informations de profil utilisateur.
 */
export async function updateUtilisateurProfileService(idUtilisateur, payload) {
	return updateUtilisateurProfileById(idUtilisateur, payload);
}

/**
 * BLOC: findCommanditaireByUserService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function findCommanditaireByUserService(idUtilisateur) {
	return findCommanditaireByUser(idUtilisateur);
}

/**
 * BLOC: listCommanditesByCommanditaireService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function listCommanditesByCommanditaireService(idCommanditaire) {
	return listCommanditesByCommanditaireWithJoueurs(idCommanditaire);
}

/**
 * BLOC: updateJoueurCommanditeService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function updateJoueurCommanditeService(payload) {
	return updateJoueurCommanditeForCommanditaire(payload);
}

/**
 * BLOC: findUserByEmailService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function findUserByEmailService(email) {
	return findUserByEmail(email);
}
/**
 * BLOC: findUserByPhoneService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function findUserByPhoneService(telephone) {
	return findUserByPhone(telephone);
}



/**
 * BLOC: updateUserPasswordByIdService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function updateUserPasswordByIdService(idUtilisateur, hashedPassword) {
	return updateUserPasswordById(idUtilisateur, hashedPassword);
}

/**
 * BLOC: getTournoiByIdService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getTournoiByIdService(idTournoi) {
	return getTournoiById(idTournoi);
}

/**
 * BLOC: findInscriptionByUserAndTournoiService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function findInscriptionByUserAndTournoiService(idUtilisateur, idTournoi) {
	return findInscriptionByUserAndTournoi(idUtilisateur, idTournoi);
}

/**
 * BLOC: findEmployeRetraiteByUserService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function findEmployeRetraiteByUserService(idUtilisateur) {
	return findEmployeRetraiteByUser(idUtilisateur);
}

/**
 * BLOC: findParticipantByUserService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function findParticipantByUserService(idUtilisateur) {
	if (idUtilisateur && typeof idUtilisateur === "object") {
		return findParticipantByUser(idUtilisateur);
	}

	return findParticipantByUser({ idUtilisateur });
}

/**
 * BLOC: createParticipantService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function createParticipantService(payload) {
	return createParticipant(payload);
}

export async function createParticipantCommanditeService(payload) {
	return createParticipantCommandite(payload);
}

export async function createCommanditePlaceService(payload) {
	return createCommanditePlace(payload);
}

export async function createCommanditeMonetaireService(payload) {
	return createCommanditeMonetaire(payload);
}

/**
 * BLOC: createEmployeRetraiteService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function createEmployeRetraiteService(payload) {
	return createEmployeRetraite(payload);
}

/**
 * BLOC: createUtilisateurService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function createUtilisateurService(payload) {
	return createUtilisateur(payload);
}

/**
 * BLOC: createInscriptionService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function createInscriptionService(payload) {
	return createInscription(payload);
}

/**
 * BLOC: createEquipeService
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function createEquipeService(payload) {
	return createEquipe(payload);
}

export async function findEquipeByIdService(idEquipe) {
	return findEquipeById(idEquipe);
}

export async function findEquipeByIdAndTournoiService(payload) {
	return findEquipeByIdAndTournoi(payload);
}

/**
 * BLOC: findEquipeBySecretCodeService
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function findEquipeBySecretCodeService(payload) {
	return findEquipeBySecretCode(payload);
}

/**
 * BLOC: countMembersInEquipeService
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function countMembersInEquipeService(idEquipe) {
	return countMembersInEquipe(idEquipe);
}

/**
 * BLOC: updateInscriptionEquipeService
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function updateInscriptionEquipeService(payload) {
	return updateInscriptionEquipe(payload);
}

export async function updateParticipantEquipeService(payload) {
	return updateParticipantEquipe(payload);
}

export async function updateEquipeNameService(payload) {
	return updateEquipeName(payload);
}

export async function clearEquipeMembersService(idEquipe) {
	return clearEquipeMembers(idEquipe);
}

export async function deleteEquipeByIdService(idEquipe) {
	return deleteEquipeById(idEquipe);
}

/**
 * BLOC: countEquipesByTournoiService
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function countEquipesByTournoiService(idTournoi) {
	return countEquipesByTournoi(idTournoi);
}

/**
 * BLOC: countCommanditeUsageByConfigService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function countCommanditeUsageByConfigService(idConfig) {
	return countCommanditeUsageByConfig(idConfig);
}

/**
 * BLOC: getTournoiCommanditeConfigByIdService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function getTournoiCommanditeConfigByIdService(idConfig) {
	return getTournoiCommanditeConfigById(idConfig);
}

/**
 * BLOC: createCommanditaireService
 * Rôle: Expose une opération métier de service réutilisable par les contrôleurs/écrans.
 */
export async function createCommanditaireService(payload) {
	return createCommanditaire(payload);
}

/**
 * BLOC: createCommanditeService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createCommanditeService(payload) {
	return createCommandite(payload);
}

/**
 * BLOC: createParticipantsCommanditesService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createParticipantsCommanditesService(idCommandite, joueurs = []) {
	return createParticipantsCommandites(idCommandite, joueurs);
}
