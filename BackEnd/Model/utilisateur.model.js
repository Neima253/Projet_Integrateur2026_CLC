/**
 * MODULE: BackEnd/Model/utilisateur.model.js
 * Rôle: Implémente les accès base de données (requêtes SQL, lecture/écriture, agrégations).
 */
import pool from "../database/db.js";

/**
 * BLOC: findUserByEmail
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function findUserByEmail(courriel) {
	const [rows] = await pool.query(
		`SELECT IdUtilisateur, Nom, Prenom, Telephone, Courriel, Adresse, Password, Fonction
		 FROM Utilisateurs
		 WHERE Courriel = ?
		 LIMIT 1`,
		[courriel]
	);

	return rows[0] || null;
}
/**
 * BLOC: findUserByPhone
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function findUserByPhone(telephone) {
	const [rows] = await pool.query(
		`SELECT IdUtilisateur, Nom, Prenom, Telephone, Courriel, Adresse, Password, Fonction
		 FROM Utilisateurs
		 WHERE Telephone = ?
		 LIMIT 1`,
		[telephone]
	);

	return rows[0] || null;
}

/**
 * BLOC: Création d'un utilisateur
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function createUser({ nom, prenom, telephone, courriel, adresse, password, fonction }) {
	const [result] = await pool.query(
		`INSERT INTO Utilisateurs (Nom, Prenom, Telephone, Courriel, Adresse, Password, Fonction)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		[nom, prenom, telephone || null, courriel, adresse || null, password, fonction]
	);

	const [rows] = await pool.query(
		`SELECT IdUtilisateur, Nom, Prenom, Telephone, Courriel, Adresse, Fonction
		 FROM Utilisateurs
		 WHERE IdUtilisateur = ?
		 LIMIT 1`,
		[result.insertId]
	);

	return rows[0] || null;
}



/**
 * BLOC: Lister tous les utilisateurs sauf les administrateurs
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */

export async function listNonAdminUsers() {
	const [rows] = await pool.query(
		`SELECT u.IdUtilisateur, u.Nom, u.Prenom, u.Telephone, u.Courriel, u.Adresse, u.Fonction
		 FROM Utilisateurs u
		 LEFT JOIN Administrateurs a ON a.IdUtilisateur = u.IdUtilisateur
		 WHERE a.IdUtilisateur IS NULL AND && u.Fonction != "ADMIN"
		 ORDER BY u.IdUtilisateur DESC`
	);

	return rows;
}
/**
 * BLOC: Liste des administrateurs
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function listAdmins() {
	const [rows] = await pool.query(
		`SELECT u.IdUtilisateur, u.Nom, u.Prenom, u.Courriel, u.Telephone, u.Adresse
		 FROM Utilisateurs u
		 INNER JOIN Administrateurs a ON a.IdUtilisateur = u.IdUtilisateur
		 ORDER BY u.IdUtilisateur DESC`
	);

	return rows;
}

/**
 * BLOC: Création d'un administrateur
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function createAdminUser({ nom, prenom, telephone, courriel, adresse, passwordHash }) {
	const connection = await pool.getConnection();

	try {
		await connection.beginTransaction();

		const [insertUserResult] = await connection.query(
			`INSERT INTO Utilisateurs (Nom, Prenom, Telephone, Courriel, Adresse, Password, Fonction)
			 VALUES (?, ?, ?, ?, ?, ?, 'ADMIN')`,
			[nom, prenom, telephone || null, courriel, adresse || null, passwordHash]
		);

		const idUtilisateur = insertUserResult.insertId;

		await connection.query(
			`INSERT INTO Administrateurs (IdUtilisateur)
			 VALUES (?)`,
			[idUtilisateur]
		);

		await connection.commit();

		const [rows] = await connection.query(
			`SELECT IdUtilisateur, Nom, Prenom, Courriel, Telephone, Adresse
			 FROM Utilisateurs
			 WHERE IdUtilisateur = ?`,
			[idUtilisateur]
		);

		return rows[0] || null;
	} catch (error) {
		await connection.rollback();
		throw error;
	} finally {
		connection.release();
	}
}

/**
 * BLOC: Suppression d'un administrateur
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function deleteAdminUser(idUtilisateur) {
	const [result] = await pool.query(
		`DELETE FROM Utilisateurs
		 WHERE IdUtilisateur = ? AND Fonction = 'ADMIN'`,
		[idUtilisateur]
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: Comptage des administrateurs
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function countAdmins() {
	const [rows] = await pool.query(
		`SELECT COUNT(*) AS total
		 FROM Utilisateurs
		 WHERE Fonction = 'ADMIN'`
	);

	return rows[0]?.total || 0;
}

/**
 * BLOC: Mise à jour du mot de passe d'un utilisateur
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
 */
export async function updateUserPasswordById(idUtilisateur, passwordHash) {
	const [result] = await pool.query(
		`UPDATE Utilisateurs
		 SET Password = ?
		 WHERE IdUtilisateur = ?`,
		[passwordHash, idUtilisateur]
	);

	return result.affectedRows > 0;
}
