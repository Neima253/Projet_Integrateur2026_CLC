/**
 * MODULE: BackEnd/Model/inscription.model.js
 * Rôle: Implémente les accès base de données (requêtes SQL, lecture/écriture, agrégations).
 */
import pool from "../database/db.js";

let participantsEquipeColumnReady = false;
let participantsEquipeColumnChecked = false;

async function ensureParticipantsEquipeColumn() {
	if (participantsEquipeColumnChecked) {
		return participantsEquipeColumnReady;
	}

	participantsEquipeColumnChecked = true;

	try {
		const [columns] = await pool.query(`SHOW COLUMNS FROM Participants LIKE 'IdEquipe'`);
		if (Array.isArray(columns) && columns.length > 0) {
			participantsEquipeColumnReady = true;
			return true;
		}

		await pool.query(`ALTER TABLE Participants ADD COLUMN IdEquipe INT NULL`);
		participantsEquipeColumnReady = true;
		return true;
	} catch {
		participantsEquipeColumnReady = false;
		return false;
	}
}

/**
 * BLOC: getOpenTournois
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getOpenTournois() {
	const [rows] = await pool.query(
		`SELECT IdTournoi, NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte
		 FROM Tournoi
		 WHERE InscriptionEstOuverte = TRUE
		 ORDER BY DateDebut ASC`
	);

	return rows;
}

/**
 * BLOC: getTournoiById
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function getTournoiById(idTournoi) {
	const [rows] = await pool.query(
		`SELECT IdTournoi, NomTournoi, InscriptionEstOuverte, NombreEquipeMax
		 FROM Tournoi
		 WHERE IdTournoi = ?
		 LIMIT 1`,
		[idTournoi]
	);

	return rows[0] || null;
}

/**
 * BLOC: createUtilisateur
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function createUtilisateur({
	nom,
	prenom,
	telephone,
	courriel,
	adresse,
	password,
	fonction,
	dateNaissance,
	titre,
}) {
	const [result] = await pool.query(
		`INSERT INTO Utilisateurs (Nom, Prenom, Telephone, Courriel, Adresse, Password, Fonction, DateNaissance, Titre)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		[
			nom,
			prenom,
			telephone || null,
			courriel,
			adresse || null,
			password || null,
			fonction,
			dateNaissance || null,
			titre || null,
		]
	);

	return result.insertId;
}

/**
 * BLOC: Creation d'un employé ou retraité
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function createEmployeRetraite({ idUtilisateur, numeroEmploye, appellation, statut }) {
	const [result] = await pool.query(
		`INSERT INTO EmployeRetraite (NumeroEmploye, Appellation, Statut, IdUtilisateur)
		 VALUES (?, ?, ?, ?)`,
		[numeroEmploye || null, appellation || null, statut, idUtilisateur]
	);

	return result.insertId;
}
/**
 * BLOC: createParticipantCommandite
 * Rôle: Exécute l'opération SQL correspondante et retourne id de l'enregistrement créé.
 */
export async function createParticipantCommandite({
	nom, 
	prenom, 
	telephone, 
	courrielProfessionnel, 
	idCommandite
}) {
	const [result] = await pool.query(
		`INSERT INTO ParticipantsCommandites (Nom, Prenom, Telephone, Courriel, IdCommandite)
		 VALUES (?, ?, ?, ?, ?)`,
		[nom, prenom, telephone || null, courrielProfessionnel || null, idCommandite]
	);

	return result.insertId;
}

/**
 * BLOC: createCommanditePlace permet de créer une place de commandite pour un tournoi
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 * 
*/
export async function createCommanditePlace({ IdCommandite, nomInvite, prenomInvite, telephoneInvite, courrielProfessionnelInvite })
{	const [result] = await pool.query(
		`INSERT INTO CommanditePlace (IdCommandite, NomInvite, PrenomInvite, TelephoneInvite, courrielInvite)
		 VALUES (?, ?, ?, ?, ?)`,
		[IdCommandite, nomInvite, prenomInvite, telephoneInvite || null, courrielProfessionnelInvite || null]
	);

	return result.insertId;

}

/**
 * BLOC: createCommanditeMonetaire permet de créer une commandite monétaire pour un tournoi
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 * 
*/
export async function createCommanditeMonetaire({ IdCommandite, montant }) {
	const [result] = await pool.query(
		`INSERT INTO CommanditeMonetaire (IdCommandite, montant)
		 VALUES (?, ?)`,
		[IdCommandite, montant]
	);
	return result.insertId;
}

/**
 * BLOC: Creation d'un participant
 * Rôle: Exécute l'opération SQL correspondante et retourne id de l'enregistrement créé.
 */

export async function createParticipant({ idUtilisateur, idParticipantCommandite, idCommanditePlace, idEquipe }) {
	const hasEquipeColumn = await ensureParticipantsEquipeColumn();

	if (!hasEquipeColumn) {
		const [result] = await pool.query(
			`INSERT INTO Participants (IdUtilisateur, IdParticipantCommandite, IdCommanditePlace)
			 VALUES (?, ?, ?)`,
			[idUtilisateur || null, idParticipantCommandite || null, idCommanditePlace || null]
		);

		return result.insertId;
	}

	const [result] = await pool.query(
		`INSERT INTO Participants (IdUtilisateur, IdParticipantCommandite, IdCommanditePlace, IdEquipe)
		 VALUES (?, ?, ?, ?)`,
		[idUtilisateur || null, idParticipantCommandite || null, idCommanditePlace || null, idEquipe || null]
	);

	return result.insertId;
}

/**
 * BLOC: Chercher un employé ou retraité par ID utilisateur
 * Rôle: Obtention d'un employé ou retraité par ID utilisateur.
 */
export async function findEmployeRetraiteByUser(idUtilisateur) {
	const [rows] = await pool.query(
		`SELECT IdEmploye, IdUtilisateur, NumeroEmploye, Appellation, Statut
		 FROM EmployeRetraite
		 WHERE IdUtilisateur = ?
		 LIMIT 1`,
		[idUtilisateur]
	);

	return rows[0] || null;
}

/**
 * BLOC: Chercher un participant par ID utilisateur
 * Rôle: Obtention d'un participant par ID utilisateur.
 */
// export async function findParticipantByUser(idUtilisateur) {
// 	const [rows] = await pool.query(
// 		`SELECT *
// 		 FROM Participants
// 		 WHERE IdUtilisateur = ?
// 		 LIMIT 1`,
// 		[idUtilisateur]
// 	);

// 	return rows[0] || null;
// }

export async function findParticipantByUser({
    idUtilisateur = null,
    idParticipantCommandite = null,
	idCommanditePlace = null
} = {}) {
    if (!idUtilisateur && !idParticipantCommandite && !idCommanditePlace) {
        throw new Error("idUtilisateur, idParticipantCommandite ou idCommanditePlace requis");
    }

    let query = `
        SELECT *
        FROM Participants
        WHERE 1 = 1
    `;
    const params = [];

    if (idUtilisateur) {
        query += ` AND IdUtilisateur = ?`;
        params.push(idUtilisateur);
    }

    if (idParticipantCommandite) {
        query += ` AND IdParticipantCommandite = ?`;
        params.push(idParticipantCommandite);
    }
	if (idCommanditePlace) {
		query += ` AND IdCommanditePlace = ?`;
		params.push(idCommanditePlace);
	}

    query += ` LIMIT 1`;

    const [rows] = await pool.query(query, params);
    return rows[0] || null;
}

/**
 * BLOC: Creation d'un commanditaire
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function createCommanditaire({ idUtilisateur, numeroEntreprise, nomEntreprise }) {
	const [result] = await pool.query(
		`INSERT INTO Commanditaires (NumeroEntreprise, NomEntreprise, IdUtilisateur)
		 VALUES (?, ?, ?)`,
		[numeroEntreprise || null, nomEntreprise, idUtilisateur]
	);

	return result.insertId;
}

/**
 * BLOC: Chercher un commanditaire par ID utilisateur
 * Rôle: Obtention d'un commanditaire par ID utilisateur.
 */
export async function findCommanditaireByUser(idUtilisateur) {
	const [rows] = await pool.query(
		`SELECT IdCommanditaire, NumeroEntreprise, NomEntreprise, IdUtilisateur
		 FROM Commanditaires
		 WHERE IdUtilisateur = ?
		 LIMIT 1`,
		[idUtilisateur]
	);

	return rows[0] || null;
}

export async function findParticipantById(idParticipant) {
	const [rows] = await pool.query(
		`SELECT IdParticipant, IdUtilisateur, IdParticipantCommandite, IdCommanditePlace, IdEquipe
		 FROM Participants
		 WHERE IdParticipant = ?
		 LIMIT 1`,
		[idParticipant]
	);

	return rows[0] || null;
}

export async function updateUtilisateurAdminParticipant({ idUtilisateur, nom, prenom, courriel }) {
	const [result] = await pool.query(
		`UPDATE Utilisateurs
		 SET Nom = ?, Prenom = ?, Courriel = ?
		 WHERE IdUtilisateur = ?`,
		[String(nom || "").trim(), String(prenom || "").trim(), String(courriel || "").trim(), idUtilisateur]
	);

	return result.affectedRows > 0;
}

export async function updateParticipantCommanditeById({ idParticipantCommandite, nom, prenom, courriel }) {
	const [result] = await pool.query(
		`UPDATE ParticipantsCommandites
		 SET Nom = ?, Prenom = ?, Courriel = ?
		 WHERE IdParticipantCommandite = ?`,
		[String(nom || "").trim(), String(prenom || "").trim(), String(courriel || "").trim(), idParticipantCommandite]
	);

	return result.affectedRows > 0;
}

export async function updateCommanditePlaceById({ idCommanditePlace, nom, prenom, courriel }) {
	const [result] = await pool.query(
		`UPDATE CommanditePlace
		 SET nomInvite = ?, prenomInvite = ?, courrielInvite = ?
		 WHERE IdCommanditePlace = ?`,
		[String(nom || "").trim(), String(prenom || "").trim(), String(courriel || "").trim(), idCommanditePlace]
	);

	return result.affectedRows > 0;
}

export async function deleteParticipantCommanditeById(idParticipantCommandite) {
	const [result] = await pool.query(
		`DELETE FROM ParticipantsCommandites WHERE IdParticipantCommandite = ?`,
		[idParticipantCommandite]
	);

	return result.affectedRows > 0;
}

export async function deleteCommanditePlaceById(idCommanditePlace) {
	const [result] = await pool.query(
		`DELETE FROM CommanditePlace WHERE IdCommanditePlace = ?`,
		[idCommanditePlace]
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: creation d'une inscription
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
// export async function createInscription({ idUtilisateur, idTournoi, idEquipe }) {
// 	const [result] = await pool.query(
// 		`INSERT INTO Inscription (DateInscription, IdUtilisateur, IdTournoi, IdEquipe)
// 		 VALUES (CURDATE(), ?, ?, ?)`,
// 		[idUtilisateur, idTournoi, idEquipe || null]
// 	);

// 	return result.insertId;
// }

export async function createInscription({ idUtilisateur, idTournoi}) {
	const [result] = await pool.query(
		`INSERT INTO Inscription (DateInscription, IdUtilisateur, IdTournoi)
		 VALUES (CURDATE(), ?, ?)`,
		[idUtilisateur, idTournoi]
	);

	return result.insertId;
}



/**
 * BLOC: creation d'une commandite
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createCommandite({
	idCommanditaire,
	idInscription,
	idTournoiCommanditeConfig,
	nom,
	typeCommandite,
	quantitePlaces,
	quantiteEquipes,
	montant,
}) {
	const [result] = await pool.query(
		`INSERT INTO Commandites (IdCommanditaire, IdInscription, IdTournoiCommanditeConfig, Nom, TypeCommandite, QuantitePlaces, QuantiteEquipes, Montant)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		[
			idCommanditaire,
			idInscription || null,
			idTournoiCommanditeConfig || null,
			nom,
			typeCommandite,
			quantitePlaces || null,
			quantiteEquipes || null,
			montant,
		]
	);

	return result.insertId;
}

/**
 * BLOC: creation d'un paiement
 * Rôle: Gère le workflow de paiement et ses effets de bord (confirmation, retour UI).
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
 * BLOC: Obtention d'une inscription par ID
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function getInscriptionById(idInscription) {
	const [rows] = await pool.query(
		`SELECT i.IdInscription, i.IdUtilisateur, i.IdTournoi,
		        u.Courriel, u.Prenom, u.Nom, u.Fonction,
		        t.NomTournoi
		 FROM Inscription i
		 INNER JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
		 INNER JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 WHERE i.IdInscription = ?
		 LIMIT 1`,
		[idInscription]
	);

	return rows[0] || null;
}

/**
 * BLOC: statut de paiement d'une inscription
 * Rôle: Vérifie si une inscription a un paiement associé.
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
 * BLOC: Compter le nombre d'équipes pour un tournoi spécifique
 * Rôle: Obtention du nombre d'équipes pour un tournoi spécifique.
 */
export async function countEquipesByTournoi(idTournoi) {
	const [rows] = await pool.query(
		`SELECT COUNT(*) AS total FROM Equipe WHERE IdTournoi = ?`,
		[idTournoi]
	);

	return rows[0]?.total || 0;
}

/**
 * BLOC: Génération d'un code secret aléatoire pour une équipe
 * Rôle: Génère un code secret aléatoire pour une équipe.
 */
function makeSecretCode() {
	return Math.random().toString(36).slice(2, 10).toUpperCase();
}

/**
 * BLOC: création d'une équipe
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function createEquipe({ nomEquipe, idTournoi, idCommandite = null }) {
	const codeSecret = makeSecretCode();
	const [result] = await pool.query(
		`INSERT INTO Equipe (NomEquipe, CodeSecret, IdTournoi, idCommandite)
		 VALUES (?, ?, ?, ?)`,
		[nomEquipe, codeSecret, idTournoi, idCommandite]
	);

	const [rows] = await pool.query(
		`SELECT IdEquipe, NomEquipe, CodeSecret, IdTournoi
		 FROM Equipe
		 WHERE IdEquipe = ?`,
		[result.insertId]
	);

	return rows[0] || null;
}

export async function findEquipeById(idEquipe) {
	const [rows] = await pool.query(
		`SELECT IdEquipe, NomEquipe, CodeSecret, IdTournoi
		 FROM Equipe
		 WHERE IdEquipe = ?
		 LIMIT 1`,
		[idEquipe]
	);

	return rows[0] || null;
}

export async function findEquipeByIdAndTournoi({ idEquipe, idTournoi }) {
	const [rows] = await pool.query(
		`SELECT IdEquipe, NomEquipe, CodeSecret, IdTournoi
		 FROM Equipe
		 WHERE IdEquipe = ? AND IdTournoi = ?
		 LIMIT 1`,
		[idEquipe, idTournoi]
	);

	return rows[0] || null;
}

export async function updateEquipeName({ idEquipe, nomEquipe }) {
	const [result] = await pool.query(
		`UPDATE Equipe
		 SET NomEquipe = ?
		 WHERE IdEquipe = ?`,
		[nomEquipe, idEquipe]
	);

	return result.affectedRows > 0;
}

export async function clearEquipeMembers(idEquipe) {
	await pool.query(`UPDATE Inscription SET IdEquipe = NULL WHERE IdEquipe = ?`, [idEquipe]);

	if (await ensureParticipantsEquipeColumn()) {
		await pool.query(`UPDATE Participants SET IdEquipe = NULL WHERE IdEquipe = ?`, [idEquipe]);
	}
}

export async function deleteEquipeById(idEquipe) {
	const [result] = await pool.query(`DELETE FROM Equipe WHERE IdEquipe = ?`, [idEquipe]);
	return result.affectedRows > 0;
}

/**
 * BLOC: recherche d'une équipe par code secret
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function findEquipeBySecretCode({ codeSecret, idTournoi }) {
	const [rows] = await pool.query(
		`SELECT IdEquipe, NomEquipe, CodeSecret, IdTournoi
		 FROM Equipe
		 WHERE CodeSecret = ? AND IdTournoi = ?
		 LIMIT 1`,
		[codeSecret, idTournoi]
	);

	return rows[0] || null;
}

/**
 * BLOC: compter le nombre de membres dans une équipe	
 * Rôle: Gère les équipes (création, affectation des membres, consultation).
 */
export async function countMembersInEquipe(idEquipe) {
	if (!(await ensureParticipantsEquipeColumn())) {
		const [rows] = await pool.query(
			`SELECT COUNT(*) AS total
			 FROM Inscription
			 WHERE IdEquipe = ?`,
			[idEquipe]
		);

		return rows[0]?.total || 0;
	}

	const [rows] = await pool.query(
		`SELECT (
			(SELECT COUNT(*) FROM Inscription WHERE IdEquipe = ?)
			+
			(SELECT COUNT(*) FROM Participants WHERE IdEquipe = ?)
		 ) AS total`,
		[idEquipe, idEquipe]
	);

	return rows[0]?.total || 0;
}

export async function updateParticipantEquipe({ idParticipant, idEquipe }) {
	if (!(await ensureParticipantsEquipeColumn())) {
		return false;
	}

	const [result] = await pool.query(
		`UPDATE Participants
		 SET IdEquipe = ?
		 WHERE IdParticipant = ?`,
		[idEquipe || null, idParticipant]
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: Mise à jour de l'équipe d'une inscription (ajout ou suppression d'un membre)
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function updateInscriptionEquipe({ idInscription, idEquipe }) {
	await pool.query(
		`UPDATE Inscription SET IdEquipe = ? WHERE IdInscription = ?`,
		[idEquipe || null, idInscription]
	);
}

/**
 * BLOC: création de joueurs commandités
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createParticipantsCommandites(idCommandite, joueurs = []) {
	for (const joueur of joueurs) {
		await pool.query(
			`INSERT INTO ParticipantsCommandites (IdCommandite, Prenom, Nom, Telephone, Courriel)
			 VALUES (?, ?, ?, ?, ?)`,
			[
				idCommandite,
				String(joueur.prenom || "").trim(),
				String(joueur.nom || "").trim(),
				String(joueur.telephone || "").trim() || null,
				String(joueur.courrielProfessionnel || "").trim() || null,
			]
		);
	}
}

/**
 * BLOC: listEquipesByTournoi
 * Rôle: Liste les équipes pour un tournoi spécifique.
 */
export async function listEquipesByTournoi(idTournoi) {
	if (!(await ensureParticipantsEquipeColumn())) {
		const [rows] = await pool.query(
			`SELECT e.IdEquipe, e.NomEquipe, e.CodeSecret, e.IdTournoi,
			        COUNT(i.IdInscription) AS NombreMembres
			 FROM Equipe e
			 LEFT JOIN Inscription i ON i.IdEquipe = e.IdEquipe
			 WHERE e.IdTournoi = ?
			 GROUP BY e.IdEquipe
			 ORDER BY e.IdEquipe DESC`,
			[idTournoi]
		);

		return rows;
	}

	const [rows] = await pool.query(
		`SELECT e.IdEquipe, e.NomEquipe, e.CodeSecret, e.IdTournoi,
		        (
				COUNT(DISTINCT i.IdInscription) +
				COUNT(DISTINCT p.IdParticipant)
			) AS NombreMembres
		 FROM Equipe e
		 LEFT JOIN Inscription i ON i.IdEquipe = e.IdEquipe
		 LEFT JOIN Participants p ON p.IdEquipe = e.IdEquipe
		 WHERE e.IdTournoi = ?
		 GROUP BY e.IdEquipe
		 ORDER BY e.IdEquipe DESC`,
		[idTournoi]
	);

	return rows;
}

/**
 * BLOC: listAllEquipesWithMembers
 * Rôle: Liste toutes les équipes avec leurs membres pour tous les tournois.
 */
export async function listAllEquipesWithMembers() {
	const hasParticipantsEquipeColumn = await ensureParticipantsEquipeColumn();

	const [rows] = await pool.query(
		hasParticipantsEquipeColumn
			? `SELECT
				e.IdEquipe,
				e.NomEquipe,
				e.CodeSecret,
				e.IdTournoi,
				t.NomTournoi,
				(
					(SELECT COUNT(*) FROM Inscription i2 WHERE i2.IdEquipe = e.IdEquipe)
					+
					(SELECT COUNT(*) FROM Participants p2 WHERE p2.IdEquipe = e.IdEquipe)
				) AS NombreMembres,
				i.IdInscription,
				u.IdUtilisateur,
				u.Prenom,
				u.Nom,
				u.Courriel,
				u.Fonction
			 FROM Equipe e
			 INNER JOIN Tournoi t ON t.IdTournoi = e.IdTournoi
			 LEFT JOIN Inscription i ON i.IdEquipe = e.IdEquipe
			 LEFT JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
			 ORDER BY t.IdTournoi DESC, e.IdEquipe DESC, i.IdInscription ASC`
			: `SELECT
				e.IdEquipe,
				e.NomEquipe,
				e.CodeSecret,
				e.IdTournoi,
				t.NomTournoi,
				(SELECT COUNT(*) FROM Inscription i2 WHERE i2.IdEquipe = e.IdEquipe) AS NombreMembres,
				i.IdInscription,
				u.IdUtilisateur,
				u.Prenom,
				u.Nom,
				u.Courriel,
				u.Fonction
			 FROM Equipe e
			 INNER JOIN Tournoi t ON t.IdTournoi = e.IdTournoi
			 LEFT JOIN Inscription i ON i.IdEquipe = e.IdEquipe
			 LEFT JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
			 ORDER BY t.IdTournoi DESC, e.IdEquipe DESC, i.IdInscription ASC`
	);

	const teamsMap = new Map();

	for (const row of rows) {
		if (!teamsMap.has(row.IdEquipe)) {
			teamsMap.set(row.IdEquipe, {
				IdEquipe: row.IdEquipe,
				NomEquipe: row.NomEquipe,
				CodeSecret: row.CodeSecret,
				IdTournoi: row.IdTournoi,
				NomTournoi: row.NomTournoi,
				NombreMembres: Number(row.NombreMembres || 0),
				Joueurs: [],
			});
		}

		if (row.IdUtilisateur) {
			teamsMap.get(row.IdEquipe).Joueurs.push({
				IdInscription: row.IdInscription,
				IdUtilisateur: row.IdUtilisateur,
				Prenom: row.Prenom,
				Nom: row.Nom,
				Courriel: row.Courriel,
				Fonction: row.Fonction,
			});
		}
	}

	return Array.from(teamsMap.values());
}

/**
 * BLOC: Obtenir une inscription spécifique pour un utilisateur et un tournoi donné
 * Rôle: Recherche une inscription spécifique pour un utilisateur et un tournoi donné.
 */
export async function findInscriptionByUserAndTournoi(idUtilisateur, idTournoi) {
	const [rows] = await pool.query(
		`SELECT IdInscription, IdUtilisateur, IdTournoi
		 FROM Inscription
		 WHERE IdUtilisateur = ? AND IdTournoi = ?
		 LIMIT 1`,
		[idUtilisateur, idTournoi]
	);

	return rows[0] || null;
}

/**
 * BLOC: Récupération de toutes les inscriptions pour l'administration
 * Rôle: Récupère toutes les inscriptions pour l'administration.
 */
export async function getAllInscriptionsForAdmin() {
	const [rows] = await pool.query(
		`SELECT
			i.IdInscription,
			i.DateInscription,
			u.IdUtilisateur,
			u.Nom,
			u.Prenom,
			u.Courriel,
			u.Telephone,
			u.Fonction,
			t.IdTournoi,
			t.NomTournoi,
			er.Statut AS StatutEmploye,
			er.NumeroEmploye,
			er.Appellation,
			c.IdCommanditaire,
			c.NomEntreprise,
			c.NumeroEntreprise,
			cmd.IdCommandite,
			cmd.Nom AS NomCommandite,
			cmd.TypeCommandite,
			cmd.QuantitePlaces,
			cmd.QuantiteEquipes,
			cmd.Montant
		 FROM Inscription i
		 INNER JOIN Utilisateurs u ON u.IdUtilisateur = i.IdUtilisateur
		 INNER JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 LEFT JOIN EmployeRetraite er ON er.IdUtilisateur = u.IdUtilisateur
		 LEFT JOIN Commanditaires c ON c.IdUtilisateur = u.IdUtilisateur
		 LEFT JOIN Commandites cmd ON cmd.IdCommanditaire = c.IdCommanditaire
		 ORDER BY i.DateInscription DESC, i.IdInscription DESC`
	);

	return rows;
}

/**
 * BLOC: Suppression en cascade d'une inscription pour l'administration
 * Rôle: Supprime une inscription et toutes les données associées pour l'administration.
 */
export async function deleteInscriptionCascadeForAdmin(idInscription) {
	const connection = await pool.getConnection();

	try {
		await connection.beginTransaction();

		const [inscriptionRows] = await connection.query(
			`SELECT IdInscription FROM Inscription WHERE IdInscription = ? LIMIT 1`,
			[idInscription]
		);

		if (!inscriptionRows.length) {
			await connection.rollback();
			return false;
		}

		const [commanditeRows] = await connection.query(
			`SELECT IdCommandite FROM Commandites WHERE IdInscription = ?`,
			[idInscription]
		);

		for (const row of commanditeRows) {
			await connection.query(
				`DELETE FROM ParticipantsCommandites WHERE IdCommandite = ?`,
				[row.IdCommandite]
			);
		}

		await connection.query(
			`DELETE FROM Commandites WHERE IdInscription = ?`,
			[idInscription]
		);

		await connection.query(
			`DELETE FROM Paiement WHERE IdInscription = ?`,
			[idInscription]
		);

		const [result] = await connection.query(
			`DELETE FROM Inscription WHERE IdInscription = ?`,
			[idInscription]
		);

		await connection.commit();
		return result.affectedRows > 0;
	} catch (error) {
		await connection.rollback();
		throw error;
	} finally {
		connection.release();
	}
}

/**
 * BLOC: liste de tous les paiements pour l'administration
 * Rôle: Liste tous les paiements pour l'administration.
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

/**
 * BLOC: Liste tous les commanditaires avec leurs commandites pour l'administration
 * Rôle: Liste tous les commanditaires avec leurs commandites pour l'administration.
 */
export async function listAllCommanditairesWithCommandites() {
	const [rows] = await pool.query(
		`SELECT
			c.IdCommanditaire,
			c.NomEntreprise,
			c.NumeroEntreprise,
			u.IdUtilisateur,
			u.Prenom,
			u.Nom,
			u.Courriel,
			u.Telephone,
			cmd.IdCommandite,
			cmd.Nom AS NomCommandite,
			cmd.TypeCommandite,
			cmd.Montant,
			cmd.QuantitePlaces,
			cmd.QuantiteEquipes,
			cfg.IdTournoi,
			t.NomTournoi
		 FROM Commanditaires c
		 INNER JOIN Utilisateurs u ON u.IdUtilisateur = c.IdUtilisateur
		 LEFT JOIN Commandites cmd ON cmd.IdCommanditaire = c.IdCommanditaire
		 LEFT JOIN TournoiCommanditesConfig cfg ON cfg.IdTournoiCommanditeConfig = cmd.IdTournoiCommanditeConfig
		 LEFT JOIN Tournoi t ON t.IdTournoi = cfg.IdTournoi
		 ORDER BY c.IdCommanditaire DESC, cmd.IdCommandite DESC`
	);

	const sponsorsMap = new Map();

	for (const row of rows) {
		if (!sponsorsMap.has(row.IdCommanditaire)) {
			sponsorsMap.set(row.IdCommanditaire, {
				IdCommanditaire: row.IdCommanditaire,
				NomEntreprise: row.NomEntreprise,
				NumeroEntreprise: row.NumeroEntreprise,
				Utilisateur: {
					IdUtilisateur: row.IdUtilisateur,
					Prenom: row.Prenom,
					Nom: row.Nom,
					Courriel: row.Courriel,
					Telephone: row.Telephone,
				},
				Commandites: [],
			});
		}

		if (row.IdCommandite) {
			sponsorsMap.get(row.IdCommanditaire).Commandites.push({
				IdCommandite: row.IdCommandite,
				NomCommandite: row.NomCommandite,
				TypeCommandite: row.TypeCommandite,
				Montant: row.Montant,
				QuantitePlaces: row.QuantitePlaces,
				QuantiteEquipes: row.QuantiteEquipes,
				IdTournoi: row.IdTournoi,
				NomTournoi: row.NomTournoi,
			});
		}
	}

	return Array.from(sponsorsMap.values());
}

/**
 * BLOC: Obtenir les informations d'un utilisateur par ID
 * Rôle: Récupère les informations d'un utilisateur spécifique par son ID.
 */
export async function getUtilisateurById(idUtilisateur) {
	const [rows] = await pool.query(
		`SELECT u.IdUtilisateur,
		        u.Nom,
		        u.Prenom,
		        u.Courriel,
		        u.Telephone,
		        u.Adresse,
		        u.Fonction,
		        er.Statut AS StatutEmploye
		 FROM Utilisateurs u
		 LEFT JOIN EmployeRetraite er ON er.IdUtilisateur = u.IdUtilisateur
		 WHERE u.IdUtilisateur = ?
		 LIMIT 1`,
		[idUtilisateur]
	);

	return rows[0] || null;
}

/**
 * BLOC: Liste des inscriptions d'un utilisateur avec les informations de l'équipe associée
 * Rôle: Récupère toutes les inscriptions d'un utilisateur avec les informations de l'équipe associée.
 */
export async function listInscriptionsByUserWithEquipe(idUtilisateur) {
	const [rows] = await pool.query(
		`SELECT
			i.IdInscription,
			i.DateInscription,
			i.IdTournoi,
			t.NomTournoi,
			i.IdEquipe,
			e.NomEquipe,
			e.CodeSecret
		 FROM Inscription i
		 INNER JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 LEFT JOIN Equipe e ON e.IdEquipe = i.IdEquipe
		 WHERE i.IdUtilisateur = ?
		 ORDER BY i.DateInscription DESC, i.IdInscription DESC`,
		[idUtilisateur]
	);

	return rows;
}

/**
 * BLOC: Liste des commandites d'un commanditaire avec les informations des joueurs commandités
 * Rôle: Récupère toutes les commandites d'un commanditaire avec les informations des joueurs commandités.
 */
export async function listCommanditesByCommanditaireWithJoueurs(idCommanditaire) {
	const [rows] = await pool.query(
		`SELECT
			c.IdCommandite,
			c.Nom AS NomCommandite,
			c.TypeCommandite,
			c.Montant,
			c.QuantitePlaces,
			c.QuantiteEquipes,
			t.IdTournoi,
			t.NomTournoi,
			pc.IdParticipantCommandite AS IdJoueurCommandite,
			pc.Prenom,
			pc.Nom,
			pc.Telephone,
			pc.Courriel AS CourrielProfessionnel
		 FROM Commandites c
		 LEFT JOIN Inscription i ON i.IdInscription = c.IdInscription
		 LEFT JOIN Tournoi t ON t.IdTournoi = i.IdTournoi
		 LEFT JOIN ParticipantsCommandites pc ON pc.IdCommandite = c.IdCommandite
		 WHERE c.IdCommanditaire = ?
		 ORDER BY c.IdCommandite DESC, pc.IdParticipantCommandite ASC`,
		[idCommanditaire]
	);

	const commanditesMap = new Map();

	for (const row of rows) {
		if (!commanditesMap.has(row.IdCommandite)) {
			commanditesMap.set(row.IdCommandite, {
				IdCommandite: row.IdCommandite,
				NomCommandite: row.NomCommandite,
				TypeCommandite: row.TypeCommandite,
				Montant: row.Montant,
				QuantitePlaces: row.QuantitePlaces,
				QuantiteEquipes: row.QuantiteEquipes,
				IdTournoi: row.IdTournoi,
				NomTournoi: row.NomTournoi,
				Joueurs: [],
			});
		}

		if (row.IdJoueurCommandite) {
			commanditesMap.get(row.IdCommandite).Joueurs.push({
				IdJoueurCommandite: row.IdJoueurCommandite,
				Prenom: row.Prenom,
				Nom: row.Nom,
				Telephone: row.Telephone,
				CourrielProfessionnel: row.CourrielProfessionnel,
			});
		}
	}

	return Array.from(commanditesMap.values());
}

/**
 * BLOC: Mise à jour d'un joueur commandité pour un commanditaire spécifique
 * Rôle: Met à jour les informations d'un joueur commandité pour un commanditaire spécifique.
 */
export async function updateJoueurCommanditeForCommanditaire({
	idJoueurCommandite,
	idCommanditaire,
	prenom,
	nom,
	telephone,
	courrielProfessionnel,
}) {
	const updates = [];
	const values = [];

	if (prenom !== undefined) {
		updates.push("Prenom = ?");
		values.push(String(prenom || "").trim());
	}

	if (nom !== undefined) {
		updates.push("Nom = ?");
		values.push(String(nom || "").trim());
	}

	if (telephone !== undefined) {
		updates.push("Telephone = ?");
		values.push(String(telephone || "").trim() || null);
	}

	if (courrielProfessionnel !== undefined) {
		updates.push("Courriel = ?");
		values.push(String(courrielProfessionnel || "").trim() || null);
	}

	if (updates.length === 0) {
		return false;
	}

	values.push(idJoueurCommandite, idCommanditaire);

	const [result] = await pool.query(
		`UPDATE ParticipantsCommandites pc
		 INNER JOIN Commandites c ON c.IdCommandite = pc.IdCommandite
		 SET ${updates.join(", ")}
		 WHERE pc.IdParticipantCommandite = ?
		   AND c.IdCommanditaire = ?`,
		values
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: Mise à jour du profil d'un utilisateur par ID
 * Rôle: Met à jour les informations de profil d'un utilisateur spécifique.
 */
export async function updateUtilisateurProfileById(idUtilisateur, payload) {
	const updates = [];
	const values = [];

	if (payload.nom !== undefined) {
		updates.push("Nom = ?");
		values.push(String(payload.nom || "").trim());
	}

	if (payload.prenom !== undefined) {
		updates.push("Prenom = ?");
		values.push(String(payload.prenom || "").trim());
	}

	if (payload.telephone !== undefined) {
		updates.push("Telephone = ?");
		values.push(String(payload.telephone || "").trim() || null);
	}

	if (payload.adresse !== undefined) {
		updates.push("Adresse = ?");
		values.push(String(payload.adresse || "").trim() || null);
	}

	if (updates.length === 0) {
		return false;
	}

	values.push(idUtilisateur);

	const [result] = await pool.query(
		`UPDATE Utilisateurs
		 SET ${updates.join(", ")}
		 WHERE IdUtilisateur = ?`,
		values
	);

	return result.affectedRows > 0;

}


/**
 * BLOC: Lister tous les utilisateurs sauf les administrateurs
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */

export async function listNonAdminUsers() {
	const [rows] = await pool.query(
		`SELECT
			p.IdParticipant,
			p.IdEquipe,
			p.IdUtilisateur,
			COALESCE(iu.IdInscription, c.IdInscription) AS IdInscription,
			COALESCE(iu.DateInscription, i_cmd.DateInscription) AS DateInscription,
			COALESCE(iu.IdTournoi, i_cmd.IdTournoi) AS IdTournoi,
			COALESCE(tu.NomTournoi, t_cmd.NomTournoi) AS NomTournoi,
			COALESCE(u.Prenom, pc.Prenom, cp.prenomInvite) AS Prenom,
			COALESCE(u.Nom, pc.Nom, cp.nomInvite) AS Nom,
			COALESCE(u.Courriel, pc.Courriel, cp.courrielInvite) AS Courriel,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN u.Fonction
				ELSE 'COMMANDITAIRE'
			END AS Fonction,
			er.Statut AS StatutEmploye,
			er.NumeroEmploye AS NumeroEmploye,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN 'INSCRIPTION_UTILISATEUR'
				WHEN p.IdParticipantCommandite IS NOT NULL THEN 'COMMANDITE_PARTICIPANT'
				WHEN p.IdCommanditePlace IS NOT NULL THEN 'COMMANDITE_PLACE'
				ELSE 'AUTRE'
			END AS TypeParticipant,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN u.Prenom
				ELSE uCmd.Prenom
			END AS InscritParPrenom,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN u.Nom
				ELSE uCmd.Nom
			END AS InscritParNom,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN er.NumeroEmploye
				ELSE cmd.NumeroEntreprise
			END AS InscritParMatricule,
			CASE
				WHEN p.IdUtilisateur IS NOT NULL THEN 'EMPLOYE_RETRAITE'
				ELSE 'COMMANDITAIRE'
			END AS InscritParType
		 FROM Participants p
		 LEFT JOIN Utilisateurs u ON u.IdUtilisateur = p.IdUtilisateur
		 LEFT JOIN EmployeRetraite er ON er.IdUtilisateur = u.IdUtilisateur
		 LEFT JOIN ParticipantsCommandites pc ON pc.IdParticipantCommandite = p.IdParticipantCommandite
		 LEFT JOIN CommanditePlace cp ON cp.IdCommanditePlace = p.IdCommanditePlace
		 LEFT JOIN Commandites c ON c.IdCommandite = COALESCE(pc.IdCommandite, cp.IdCommandite)
		 LEFT JOIN Commanditaires cmd ON cmd.IdCommanditaire = c.IdCommanditaire
		 LEFT JOIN Utilisateurs uCmd ON uCmd.IdUtilisateur = cmd.IdUtilisateur
		 LEFT JOIN Inscription iu ON iu.IdUtilisateur = p.IdUtilisateur
		 LEFT JOIN Inscription i_cmd ON i_cmd.IdInscription = c.IdInscription
		 LEFT JOIN Tournoi tu ON tu.IdTournoi = iu.IdTournoi
		 LEFT JOIN Tournoi t_cmd ON t_cmd.IdTournoi = i_cmd.IdTournoi
		 WHERE (u.Fonction IS NULL OR u.Fonction <> 'ADMIN')
		   AND (p.IdUtilisateur IS NULL OR u.Fonction = 'EMPLOYE_RETRAITE')
		 ORDER BY p.IdParticipant DESC`
	);

	return rows;
}

export async function countInscriptionsForTournoi(idTournoi) {
    const [rows] = await pool.query(
        `
        SELECT COUNT(*) AS total
        FROM Inscription
        WHERE IdTournoi = ?
        `,
        [idTournoi]
    );

    return Number(rows[0]?.total || 0);
}