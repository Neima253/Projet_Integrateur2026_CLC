/**
 * MODULE: BackEnd/middlewares/role.middleware.js
 * Rôle: Centralise les traitements transverses (auth, rôles, gestion des erreurs).
 */
/**
 * BLOC: requireAdmin
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export function requireAdmin(req, res, next) {
	if (!req.user) {
		return res.status(401).json({ message: "Authentification requise" });
	}

	if (req.user.role !== "ADMIN") {
		return res.status(403).json({ message: "Accès administrateur requis" });
	}

	return next();
}
