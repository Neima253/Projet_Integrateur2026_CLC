/**
 * MODULE: BackEnd/controllers/auth.controller.js
 * Rôle: Expose les endpoints HTTP et orchestre les validations, services et réponses API.
 */
import bcrypt from "bcrypt";
import { createUser, findUserByEmail } from "../Model/utilisateur.model.js";
import { generateToken } from "../utils/jwt.js";

/**
 * BLOC: splitName
 * Rôle: Découpe un nom complet en prénom/nom avec une valeur de secours.
 */
function splitName(fullName = "") {
	const trimmed = fullName.trim();

	if (!trimmed) {
		return { nom: "Utilisateur", prenom: "Nouveau" };
	}

	const parts = trimmed.split(/\s+/);
	const prenom = parts.shift();
	const nom = parts.join(" ") || prenom;

	return { nom, prenom };
}

/**
 * BLOC: register
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function register(req, res) {
	try {
		const { email, password, name, fonction } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: "Email et mot de passe requis" });
		}

		const existingUser = await findUserByEmail(email);
		if (existingUser) {
			return res.status(409).json({ message: "Un compte existe déjà avec cet email" });
		}

		const { nom, prenom } = splitName(name);
		const hashedPassword = await bcrypt.hash(password, 10);

		const user = await createUser({
			nom,
			prenom,
			telephone: null,
			courriel: email,
			adresse: null,
			password: hashedPassword,
			fonction: fonction || "EMPLOYE_RETRAITE",
		});

		const token = generateToken({
			id: user.IdUtilisateur,
			email: user.Courriel,
			role: user.Fonction,
		});

		return res.status(201).json({
			message: "Inscription réussie",
			token,
			user,
		});
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: login
 * Rôle: Traite l'authentification utilisateur et prépare la session côté application.
 */
export async function login(req, res) {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: "Email et mot de passe requis" });
		}

		const user = await findUserByEmail(email);
		if (!user || !user.Password) {
			return res.status(401).json({ message: "Identifiants invalides" });
		}

		const passwordValid = await bcrypt.compare(password, user.Password);
		if (!passwordValid) {
			return res.status(401).json({ message: "Identifiants invalides" });
		}

		const token = generateToken({
			id: user.IdUtilisateur,
			email: user.Courriel,
			role: user.Fonction,
		});

		const responseUser = {
			IdUtilisateur: user.IdUtilisateur,
			Nom: user.Nom,
			Prenom: user.Prenom,
			Courriel: user.Courriel,
			Fonction: user.Fonction,
		};

		return res.status(200).json({
			message: "Connexion réussie",
			token,
			user: responseUser,
		});
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}
