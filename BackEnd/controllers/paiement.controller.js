/**
 * MODULE: BackEnd/controllers/paiement.controller.js
 * Rôle: Expose les endpoints HTTP et orchestre les validations, services et réponses API.
 */
import { finaliserPaiementInscriptionService, listPaiementsAdminService } from "../services/paiement.service.js";

/**
 * BLOC: listPaiementsAdmin
 * Rôle: Gère le workflow de paiement et ses effets de bord (confirmation, retour UI).
 */
export async function listPaiementsAdmin(req, res, next) {
	try {
		const paiements = await listPaiementsAdminService();
		return res.status(200).json(paiements);
	} catch (error) {
		return next(error);
	}
}

/**
 * BLOC: finaliserPaiementInscription
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function finaliserPaiementInscription(req, res, next) {
	try {
		const result = await finaliserPaiementInscriptionService(req.body);
		return res.status(200).json(result);
	} catch (error) {
		if (error?.status) {
			return res.status(error.status).json({ message: error.message });
		}
		return next(error);
	}
}
