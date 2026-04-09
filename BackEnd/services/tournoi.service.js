/**
 * MODULE: BackEnd/services/tournoi.service.js
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import {
	createTournoi,
	createTournoiCommanditeConfig,
	deleteTournoi,
	deleteTournoiCommanditeConfig,
	listTournoiCommanditesConfig,
	listTournois,
	updateTournoi,
	updateTournoiCommanditeConfig,
} from "../Model/tournoi.model.js";

/**
 * BLOC: getTournoisService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getTournoisService() {
	return listTournois();
}

/**
 * BLOC: postTournoiService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function postTournoiService(payload) {
	return createTournoi(payload);
}

/**
 * BLOC: patchTournoiService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function patchTournoiService(idTournoi, payload) {
	return updateTournoi(idTournoi, payload);
}

/**
 * BLOC: removeTournoiService
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function removeTournoiService(idTournoi) {
	return deleteTournoi(idTournoi);
}

/**
 * BLOC: listTournoiCommanditesService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function listTournoiCommanditesService(idTournoi) {
	return listTournoiCommanditesConfig(idTournoi);
}

/**
 * BLOC: createTournoiCommanditeService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createTournoiCommanditeService(payload) {
	return createTournoiCommanditeConfig(payload);
}

/**
 * BLOC: updateTournoiCommanditeService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function updateTournoiCommanditeService(idConfig, payload) {
	return updateTournoiCommanditeConfig(idConfig, payload);
}

/**
 * BLOC: deleteTournoiCommanditeService
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function deleteTournoiCommanditeService(idConfig) {
	return deleteTournoiCommanditeConfig(idConfig);
}
