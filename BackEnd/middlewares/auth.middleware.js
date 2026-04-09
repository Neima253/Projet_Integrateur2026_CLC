/**
 * MODULE: BackEnd/middlewares/auth.middleware.js
 * Rôle: Centralise les traitements transverses (auth, rôles, gestion des erreurs).
 */
import { verifyToken } from "../utils/jwt.js";

/**
 * BLOC: requireAuth
 * Rôle: Applique la logique d'authentification et de contrôle d'accès.
 */
export function requireAuth(req, res, next) {
	const authorizationHeader = req.headers.authorization || "";
	const token = authorizationHeader.startsWith("Bearer ")
		? authorizationHeader.substring(7)
		: null;

	if (!token) {
		return res.status(401).json({ message: "Authentification requise" });
	}

	try {
		const payload = verifyToken(token);
		req.user = payload;
		return next();
	} catch (error) {
		return res.status(401).json({ message: "Token invalide", error: error.message });
	}
}
