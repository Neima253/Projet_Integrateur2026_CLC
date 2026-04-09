/**
 * MODULE: frontend-tournoi-de-golf/services/auth.service.ts
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import api from "./api";

export type AuthUser = {
  IdUtilisateur: number;
  Nom: string;
  Prenom: string;
  Courriel: string;
  Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
};

type LoginResponse = {
  token?: string;
  user?: AuthUser;
};

const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    return api.post<LoginResponse>("/auth/login", { email, password });
  },
};

export default authService;
