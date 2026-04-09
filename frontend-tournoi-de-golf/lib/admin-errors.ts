/**
 * MODULE: frontend-tournoi-de-golf/lib/admin-errors.ts
 * Rôle: Centralise les messages d'erreur liés à l'accès administrateur.
 */
import { ApiError } from "@/services/api";

export const ADMIN_AUTH_ERROR_MESSAGE =
	"Accès administrateur refusé (session expirée ou non connectée). Reconnectez-vous dans la page Connexion.";

/**
 * BLOC: getAdminPageErrorMessage
 * Rôle: Retourne un message explicite quand la session admin est absente/invalide.
 */
export function getAdminPageErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
		return ADMIN_AUTH_ERROR_MESSAGE;
	}

	if (error instanceof Error) {
		return error.message;
	}

	return fallback;
}
