/**
 * MODULE: BackEnd/services/paiement.service.js
 * Rôle: Orchestration du paiement d'inscription (validation, anti-doublon,
 * récupération des données utilisateur/équipe et déclenchement de l'email de confirmation).
 */
import {
	createPaiement,
	getInscriptionById,
	hasPaiementForInscription,
	listAllPaiementsForAdmin,
} from "../Model/paiement.model.js";
import { sendInscriptionConfirmationEmail } from "../utils/email.js";

/**
 * BLOC: getRoleLabelForEmail
 * Rôle: Traduit le rôle technique en libellé lisible pour le courriel de confirmation.
 */
function getRoleLabelForEmail(role, statut) {
	if (role === "ADMIN") return "Administrateur";
	if (role === "COMMANDITAIRE") return "Commanditaire";
	if (statut === "RETRAITE") return "Retraité";
	return "Employé";
}

/**
 * BLOC: listPaiementsAdminService
 * Rôle: Expose la liste complète des paiements pour l'espace d'administration.
 */
export async function listPaiementsAdminService() {
	return listAllPaiementsForAdmin();
}

/**
 * BLOC: finaliserPaiementInscriptionService
 * Rôle: Finalise un paiement d'inscription, enregistre la transaction,
 * envoie le courriel de confirmation et retourne le code d'équipe si applicable.
 */
export async function finaliserPaiementInscriptionService({
	idInscription,
	montant,
	numeroCarte,
	nomTitulaire,
	expiration,
	cvv,
	loginEmail,
	loginPassword,
	statutEmploye,
}) {
	const inscriptionId = Number(idInscription);
	const amount = Number(montant);

	if (!Number.isInteger(inscriptionId) || inscriptionId <= 0) {
		const error = new Error("Inscription invalide");
		error.status = 400;
		throw error;
	}

	if (!amount || amount <= 0) {
		const error = new Error("Montant invalide");
		error.status = 400;
		throw error;
	}

	if (!numeroCarte || !nomTitulaire || !expiration || !cvv) {
		const error = new Error("Informations de paiement incomplètes");
		error.status = 400;
		throw error;
	}

	if (!loginEmail || !loginPassword) {
		const error = new Error("Informations de connexion manquantes");
		error.status = 400;
		throw error;
	}

	const inscription = await getInscriptionById(inscriptionId);
	if (!inscription) {
		const error = new Error("Inscription introuvable");
		error.status = 404;
		throw error;
	}

	const alreadyPaid = await hasPaiementForInscription(inscriptionId);
	if (alreadyPaid) {
		const error = new Error("Paiement déjà enregistré pour cette inscription");
		error.status = 409;
		throw error;
	}

	await createPaiement({ idInscription: inscriptionId, montant: amount });

	const roleLabel = getRoleLabelForEmail(inscription.Fonction, statutEmploye);
	const teamCode = inscription.CodeSecret || null;
	const teamName = inscription.NomEquipe || null;

	let emailResult = { sent: false, simulated: true };
	let emailError = null;

	try {
		emailResult = await sendInscriptionConfirmationEmail({
			to: inscription.Courriel,
			prenom: inscription.Prenom,
			nom: inscription.Nom,
			nomTournoi: inscription.NomTournoi,
			roleLabel,
			loginEmail,
			plainPassword: loginPassword,
			teamCode,
			teamName,
		});
	} catch (error) {
		emailError = error.message;
		console.error("Email delivery failed after successful payment:", error.message);
	}

	return {
		message: emailError
			? "Paiement validé, mais l'email de confirmation n'a pas pu être envoyé"
			: "Paiement validé et confirmation envoyée",
		email: emailResult,
		emailError,
		teamCode,
		teamName,
	};
}
