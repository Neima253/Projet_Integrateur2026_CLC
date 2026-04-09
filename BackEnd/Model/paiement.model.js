/**
 * MODULE: BackEnd/Model/paiement.model.js
 * Rôle: Accès aux données de paiement et récupération enrichie des inscriptions
 * nécessaires au workflow de confirmation post-paiement.
 */
import pool from "../database/db.js";

/**
 * BLOC: createPaiement
 * Rôle: Insère un paiement validé dans la table Paiement avec la date courante.
 * @param {number} idInscription - ID de l'inscription associée au paiement
 * @param {number} montant - Montant payé en dollars
 * @returns {number} L'ID du paiement créé
 */
export async function createPaiement({ idInscription, montant }) {
	const [result] = await pool.query(
		`INSERT INTO Paiement (IdInscription, Montant, DatePaiement)
		 VALUES (?, ?, CURDATE())`,
		[idInscription, montant]
	);

	return result.insertId;
}

/**
 * BLOC: getInscriptionById
 * Rôle: Retourne les détails d'inscription (utilisateur, tournoi et équipe) utilisés
 * pour le reçu de paiement et l'email de confirmation.
 * @param {number} idInscription - ID de l'inscription à récupérer
 * @returns {object|null} Objet contenant: IdInscription, IdUtilisateur, IdTournoi, IdEquipe,
 *                       Courriel, Prenom, Nom, Fonction, NomTournoi, NomEquipe, CodeSecret
 */
export async function getInscriptionById(idInscription) {
	const [rows] = await pool.query(
		`SELECT i.IdInscription, i.IdUtilisateur, i.IdTournoi, i.IdEquipe,
		        u.Courriel, u.Prenom, u.Nom, u.Fonction,
		        t.NomTournoi,
		        e.NomEquipe, e.CodeSecret
		 FROM Inscription i
		 INNER JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
		 INNER JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 LEFT JOIN Equipe e ON e.IdEquipe = i.IdEquipe
		 WHERE i.IdInscription = ?
		 LIMIT 1`,
		[idInscription]
	);

	return rows[0] || null;
}

/**
 * BLOC: hasPaiementForInscription
 * Rôle: Vérifie l'existence d'un paiement pour empêcher la double facturation.
 * @param {number} idInscription - ID de l'inscription à vérifier
 * @returns {boolean} true si un paiement existe, false sinon
 */
export async function hasPaiementForInscription(idInscription) {
	const [rows] = await pool.query(
		`SELECT COUNT(*) AS total
		 FROM Paiement
		 WHERE IdInscription = ?`,
		[idInscription]
	);

	return Number(rows[0]?.total || 0) > 0;
}

/**
 * BLOC: listAllPaiementsForAdmin
 * Rôle: Liste les paiements avec le participant et le tournoi pour la vue d'administration.
 * @returns {array} Liste des paiements avec détails
 */
export async function listAllPaiementsForAdmin() {
	const [rows] = await pool.query(
		`SELECT
			p.IdPaiement,
			p.Montant,
			p.DatePaiement,
			i.IdInscription,
			u.IdUtilisateur,
			u.Prenom,
			u.Nom,
			u.Courriel,
			u.Fonction,
			t.IdTournoi,
			t.NomTournoi
		 FROM Paiement p
		 INNER JOIN Inscription i ON i.IdInscription = p.IdInscription
		 INNER JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
		 INNER JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 ORDER BY p.DatePaiement DESC, p.IdPaiement DESC`
	);

	return rows;
}
