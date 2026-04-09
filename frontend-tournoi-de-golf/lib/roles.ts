/**
 * MODULE: frontend-tournoi-de-golf/lib/roles.ts
 * Rôle: Contient des fonctions utilitaires de domaine utilisées par plusieurs écrans.
 */
export type AppFonction = "ADMIN" | "EMPLOYE_RETRAITE" | "COMMANDITAIRE";

export type StatutEmploye = "ACTIF" | "RETRAITE" | null | undefined;

/**
 * BLOC: roleEqualsFonction
 * Rôle: Calcule/normalise l'affichage ou la comparaison des rôles applicatifs.
 */
export function roleEqualsFonction(roleOrFonction?: string | null): boolean {
	if (!roleOrFonction) return false;
	return ["ADMIN", "EMPLOYE_RETRAITE", "COMMANDITAIRE"].includes(roleOrFonction);
}

/**
 * BLOC: getRoleLabel
 * Rôle: Calcule/normalise l'affichage ou la comparaison des rôles applicatifs.
 */
export function getRoleLabel(fonction: AppFonction, statutEmploye?: StatutEmploye): string {
	if (fonction === "ADMIN") return "Administrateur";
	if (fonction === "COMMANDITAIRE") return "Commanditaire";
	if (statutEmploye === "RETRAITE") return "Retraité";
	return "Employé";
}
