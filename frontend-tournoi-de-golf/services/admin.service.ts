/**
 * MODULE: frontend-tournoi-de-golf/services/admin.service.ts
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import api from "./api";

export type AdminUser = {
  IdUtilisateur: number;
  Nom: string;
  Prenom: string;
  Courriel: string;
  Telephone?: string | null;
  Adresse?: string | null;
};

type CreateAdminPayload = {
  nom: string;
  prenom: string;
  courriel: string;
  password: string;
  telephone?: string;
  adresse?: string;
};

const adminService = {
  async getAdmins(): Promise<AdminUser[]> {
    return api.get<AdminUser[]>("/admin/users");
  },
  async createAdmin(payload: CreateAdminPayload): Promise<{ message: string; admin: AdminUser }> {
    return api.post<{ message: string; admin: AdminUser }>("/admin/users", payload);
  },
  async deleteAdmin(idUtilisateur: number): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/users/${idUtilisateur}`);
  },
};

export default adminService;
