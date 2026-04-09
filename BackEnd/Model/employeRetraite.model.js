/**
 * MODULE: BackEnd/Model/employeRetraite.model.js
 * Rôle: Implémente les accès base de données (requêtes SQL, lecture/écriture, agrégations).
 */
import pool from "../database/db.js";

/**
 * BLOC: createEmployeRetraite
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
 * BLOC: findEmployeRetraiteByUser
 * Rôle: Exécute l'opération SQL correspondante et retourne les données au service.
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
