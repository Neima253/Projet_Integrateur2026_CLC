/**
 * MODULE: frontend-tournoi-de-golf/hooks/useAdminAuthRedirect.ts
 * Rôle: Déclenche une redirection différée vers la connexion quand une erreur d'accès admin est détectée.
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_AUTH_ERROR_MESSAGE } from "@/lib/admin-errors";

/**
 * BLOC: useAdminAuthRedirect
 * Rôle: Redirige vers la page de connexion après 5 secondes en cas d'accès admin refusé.
 */
export function useAdminAuthRedirect(errorMessage: string) {
	const router = useRouter();
	const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
	const isAdminAuthError = errorMessage === ADMIN_AUTH_ERROR_MESSAGE;

	useEffect(() => {
		if (!isAdminAuthError) {
			setSecondsRemaining(null);
			return;
		}

		setSecondsRemaining(5);

		const interval = window.setInterval(() => {
			setSecondsRemaining((previous) => {
				if (previous === null) {
					return null;
				}

				if (previous <= 1) {
					window.clearInterval(interval);
					return 0;
				}

				return previous - 1;
			});
		}, 1000);

		const timeout = window.setTimeout(() => {
			router.push("/auth/login");
		}, 5000);

		return () => {
			window.clearTimeout(timeout);
			window.clearInterval(interval);
		};
	}, [isAdminAuthError, router]);

	return {
		isAdminAuthError,
		secondsRemaining,
	};
}
