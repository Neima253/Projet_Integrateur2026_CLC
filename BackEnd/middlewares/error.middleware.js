/**
 * MODULE: BackEnd/middlewares/error.middleware.js
 * Rôle: Centralise les traitements transverses (auth, rôles, gestion des erreurs).
 */
/**
 * BLOC: notFoundHandler
 * Rôle: Uniformise la gestion des erreurs et des routes non trouvées.
 */
export function notFoundHandler(req, res, next) {
	return res.status(404).json({
		message: `Route introuvable: ${req.method} ${req.originalUrl}`,
	});
}

/**
 * BLOC: errorHandler
 * Rôle: Uniformise la gestion des erreurs et des routes non trouvées.
 */
export function errorHandler(error, req, res, next) {
	console.error("[ERROR]", error?.message || error);

	if (res.headersSent) {
		return next(error);
	}

	const status = Number(error?.status || error?.statusCode) || 500;
	return res.status(status).json({
		message: status >= 500 ? "Erreur serveur" : error.message,
		error: error?.message,
	});
}
