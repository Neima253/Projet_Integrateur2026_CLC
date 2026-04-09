/**
 * MODULE: BackEnd/controllers/tournoi.controller.js
 * Rôle: Expose les endpoints HTTP et orchestre les validations, services et réponses API.
 */
import {
	createTournoiCommanditeService,
	deleteTournoiCommanditeService,
	getTournoisService,
	listTournoiCommanditesService,
	patchTournoiService,
	postTournoiService,
	removeTournoiService,
	updateTournoiCommanditeService,
} from "../services/tournoi.service.js";

/**
 * BLOC: getTournois
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getTournois(req, res) {
	try {
		const tournois = await getTournoisService();
		return res.status(200).json(tournois);
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: postTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function postTournoi(req, res) {
	try {
		const { nomTournoi, dateDebut, dateFin, nombreEquipeMax, inscriptionEstOuverte } = req.body;

		if (!nomTournoi || !dateDebut || !dateFin || !nombreEquipeMax) {
			return res.status(400).json({
				message: "Nom du tournoi, dates et nombre d'équipes max requis",
			});
		}

		const tournoi = await postTournoiService({
			nomTournoi,
			dateDebut,
			dateFin,
			nombreEquipeMax: Number(nombreEquipeMax),
			inscriptionEstOuverte: Boolean(inscriptionEstOuverte),
		});

		return res.status(201).json({ message: "Tournoi créé", tournoi });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: patchTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function patchTournoi(req, res) {
	try {
		const idTournoi = Number(req.params.id);

		if (!Number.isInteger(idTournoi) || idTournoi <= 0) {
			return res.status(400).json({ message: "Identifiant tournoi invalide" });
		}

		const payload = {
			nomTournoi: req.body.nomTournoi,
			dateDebut: req.body.dateDebut,
			dateFin: req.body.dateFin,
			nombreEquipeMax:
				req.body.nombreEquipeMax !== undefined ? Number(req.body.nombreEquipeMax) : undefined,
			inscriptionEstOuverte:
				req.body.inscriptionEstOuverte !== undefined
					? Boolean(req.body.inscriptionEstOuverte)
					: undefined,
		};

		const tournoi = await patchTournoiService(idTournoi, payload);
		if (!tournoi) {
			return res.status(404).json({ message: "Tournoi introuvable ou aucune modification" });
		}

		return res.status(200).json({ message: "Tournoi mis à jour", tournoi });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: removeTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function removeTournoi(req, res) {
	try {
		const idTournoi = Number(req.params.id);

		if (!Number.isInteger(idTournoi) || idTournoi <= 0) {
			return res.status(400).json({ message: "Identifiant tournoi invalide" });
		}

		const deleted = await removeTournoiService(idTournoi);
		if (!deleted) {
			return res.status(404).json({ message: "Tournoi introuvable" });
		}

		return res.status(200).json({ message: "Tournoi supprimé" });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: listTournoiCommandites
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function listTournoiCommandites(req, res) {
	try {
		const idTournoi = Number(req.params.idTournoi);
		if (!Number.isInteger(idTournoi) || idTournoi <= 0) {
			return res.status(400).json({ message: "Tournoi invalide" });
		}

		const configs = await listTournoiCommanditesService(idTournoi);
		return res.status(200).json(configs);
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: createTournoiCommandite
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createTournoiCommandite(req, res) {
	try {
		const idTournoi = Number(req.params.idTournoi);
		const {
			nomCommandite,
			typeCommandite,
			montant,
			quantitePlaces,
			quantiteEquipes,
			nombreAcceptes,
		} = req.body;

		if (!nomCommandite || !typeCommandite || montant === undefined || nombreAcceptes === undefined) {
			return res.status(400).json({
				message: "Nom, type, montant et nombre accepté sont requis",
			});
		}

		const config = await createTournoiCommanditeService({
			idTournoi,
			nomCommandite,
			typeCommandite,
			montant: Number(montant),
			quantitePlaces: quantitePlaces !== undefined ? Number(quantitePlaces) : null,
			quantiteEquipes: quantiteEquipes !== undefined ? Number(quantiteEquipes) : null,
			nombreAcceptes: Number(nombreAcceptes),
		});

		return res.status(201).json({ message: "Type de commandite ajouté", config });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: updateTournoiCommandite
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function updateTournoiCommandite(req, res) {
	try {
		const idConfig = Number(req.params.idConfig);
		const config = await updateTournoiCommanditeService(idConfig, req.body);

		if (!config) {
			return res.status(404).json({ message: "Configuration introuvable" });
		}

		return res.status(200).json({ message: "Configuration mise à jour", config });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: deleteTournoiCommandite
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function deleteTournoiCommandite(req, res) {
	try {
		const idConfig = Number(req.params.idConfig);
		const deleted = await deleteTournoiCommanditeService(idConfig);

		if (!deleted) {
			return res.status(404).json({ message: "Configuration introuvable" });
		}

		return res.status(200).json({ message: "Configuration supprimée" });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}
