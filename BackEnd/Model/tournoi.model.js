/**
 * MODULE: BackEnd/Model/tournoi.model.js
 * Rôle: Implémente les accès base de données (requêtes SQL, lecture/écriture, agrégations).
 */
import pool from "../database/db.js";

/**
 * BLOC: listTournois
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function listTournois() {
	const [rows] = await pool.query(
		`SELECT IdTournoi, NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte
		 FROM Tournoi
		 ORDER BY DateDebut DESC, IdTournoi DESC`
	);

	return rows;
}

/**
 * BLOC: createTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function createTournoi({ nomTournoi, dateDebut, dateFin, nombreEquipeMax, inscriptionEstOuverte }) {
	const [result] = await pool.query(
		`INSERT INTO Tournoi (NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte)
		 VALUES (?, ?, ?, ?, ?)`,
		[nomTournoi, dateDebut, dateFin, nombreEquipeMax, inscriptionEstOuverte ? 1 : 0]
	);

	const [rows] = await pool.query(
		`SELECT IdTournoi, NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte
		 FROM Tournoi
		 WHERE IdTournoi = ?`,
		[result.insertId]
	);

	return rows[0] || null;
}

/**
 * BLOC: updateTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function updateTournoi(idTournoi, payload) {
	const updates = [];
	const values = [];

	if (payload.nomTournoi !== undefined) {
		updates.push("NomTournoi = ?");
		values.push(payload.nomTournoi);
	}

	if (payload.dateDebut !== undefined) {
		updates.push("DateDebut = ?");
		values.push(payload.dateDebut);
	}

	if (payload.dateFin !== undefined) {
		updates.push("DateFin = ?");
		values.push(payload.dateFin);
	}

	if (payload.nombreEquipeMax !== undefined) {
		updates.push("NombreEquipeMax = ?");
		values.push(payload.nombreEquipeMax);
	}

	if (payload.inscriptionEstOuverte !== undefined) {
		updates.push("InscriptionEstOuverte = ?");
		values.push(payload.inscriptionEstOuverte ? 1 : 0);
	}

	if (updates.length === 0) {
		return null;
	}

	values.push(idTournoi);

	await pool.query(
		`UPDATE Tournoi
		 SET ${updates.join(", ")}
		 WHERE IdTournoi = ?`,
		values
	);

	const [rows] = await pool.query(
		`SELECT IdTournoi, NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte
		 FROM Tournoi
		 WHERE IdTournoi = ?`,
		[idTournoi]
	);

	return rows[0] || null;
}

/**
 * BLOC: deleteTournoi
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function deleteTournoi(idTournoi) {
	const [result] = await pool.query(
		`DELETE FROM Tournoi WHERE IdTournoi = ?`,
		[idTournoi]
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: listTournoiCommanditesConfig
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
// export async function listTournoiCommanditesConfig(idTournoi) {
// 	const [rows] = await pool.query(
// 		`SELECT c.IdTournoiCommanditeConfig, c.IdTournoi, c.NomCommandite, c.TypeCommandite,
// 		        c.Montant, c.QuantitePlaces, c.QuantiteEquipes, c.NombreAcceptes,
// 		        COUNT(cmd.IdCommandite) AS NombreUtilise
// 		 FROM TournoiCommanditesConfig c
// 		 LEFT JOIN Commandites cmd ON cmd.IdTournoiCommanditeConfig = c.IdTournoiCommanditeConfig
// 		 WHERE c.IdTournoi = ?
// 		 GROUP BY c.IdTournoiCommanditeConfig
// 		 ORDER BY c.IdTournoiCommanditeConfig DESC`,
// 		[idTournoi]
// 	);

// 	return rows;
// }



export async function listTournoiCommanditesConfig(idTournoi) {
	const [rows] = await pool.query(
		`SELECT
            IdTournoiCommanditeConfig,
            IdTournoi,
            NomCommandite,
            TypeCommandite,
            package AS PackageLevel,
            Montant,
            QuantitePlaces,
            QuantiteEquipes,
            NombreAcceptes
         FROM TournoiCommanditesConfig
         WHERE IdTournoi = ?
         ORDER BY
           FIELD(TypeCommandite, 'PLACES', 'EQUIPES', 'MONETAIRE'),
           FIELD(package, 'Diamond', 'Gold', 'Silver', 'Bronze')`,
		[idTournoi]
	);

	return rows;
}


/**
 * BLOC: createTournoiCommanditeConfig
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function createTournoiCommanditeConfig({
	idTournoi,
	nomCommandite,
	typeCommandite,
	montant,
	quantitePlaces,
	quantiteEquipes,
	nombreAcceptes,
}) {
	const [result] = await pool.query(
		`INSERT INTO TournoiCommanditesConfig
		 (IdTournoi, NomCommandite, TypeCommandite, Montant, QuantitePlaces, QuantiteEquipes, NombreAcceptes)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		[
			idTournoi,
			nomCommandite,
			typeCommandite,
			montant,
			quantitePlaces || null,
			quantiteEquipes || null,
			nombreAcceptes,
		]
	);

	const [rows] = await pool.query(
		`SELECT * FROM TournoiCommanditesConfig WHERE IdTournoiCommanditeConfig = ?`,
		[result.insertId]
	);

	return rows[0] || null;
}

/**
 * BLOC: updateTournoiCommanditeConfig
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function updateTournoiCommanditeConfig(idConfig, payload) {
	const updates = [];
	const values = [];

	if (payload.nomCommandite !== undefined) {
		updates.push("NomCommandite = ?");
		values.push(payload.nomCommandite);
	}
	if (payload.typeCommandite !== undefined) {
		updates.push("TypeCommandite = ?");
		values.push(payload.typeCommandite);
	}
	if (payload.montant !== undefined) {
		updates.push("Montant = ?");
		values.push(payload.montant);
	}
	if (payload.quantitePlaces !== undefined) {
		updates.push("QuantitePlaces = ?");
		values.push(payload.quantitePlaces);
	}
	if (payload.quantiteEquipes !== undefined) {
		updates.push("QuantiteEquipes = ?");
		values.push(payload.quantiteEquipes);
	}
	if (payload.nombreAcceptes !== undefined) {
		updates.push("NombreAcceptes = ?");
		values.push(payload.nombreAcceptes);
	}

	if (updates.length === 0) {
		return null;
	}

	values.push(idConfig);

	await pool.query(
		`UPDATE TournoiCommanditesConfig
		 SET ${updates.join(", ")}
		 WHERE IdTournoiCommanditeConfig = ?`,
		values
	);

	const [rows] = await pool.query(
		`SELECT * FROM TournoiCommanditesConfig WHERE IdTournoiCommanditeConfig = ?`,
		[idConfig]
	);

	return rows[0] || null;
}

/**
 * BLOC: deleteTournoiCommanditeConfig
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function deleteTournoiCommanditeConfig(idConfig) {
	const [result] = await pool.query(
		`DELETE FROM TournoiCommanditesConfig WHERE IdTournoiCommanditeConfig = ?`,
		[idConfig]
	);

	return result.affectedRows > 0;
}

/**
 * BLOC: getTournoiCommanditeConfigById
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function getTournoiCommanditeConfigById(idConfig) {
	const [rows] = await pool.query(
		`SELECT * FROM TournoiCommanditesConfig WHERE IdTournoiCommanditeConfig = ? LIMIT 1`,
		[idConfig]
	);

	return rows[0] || null;
}

/**
 * BLOC: countCommanditeUsageByConfig comptabilise 
 * le nombre de fois qu'une configuration de commandite a été utilisée dans la table Commandites.
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function countCommanditeUsageByConfig(idConfig) {
	const [rows] = await pool.query(
		`SELECT COUNT(*) AS total
		 FROM Commandites
		 WHERE IdTournoiCommanditeConfig = ?`,
		[idConfig]
	);

	return rows[0]?.total || 0;
}
