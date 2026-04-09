/**
 * MODULE: frontend-tournoi-de-golf/services/tournoi.service.ts
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
import api from "./api";

export type Tournoi = {
	IdTournoi: number;
	NomTournoi: string;
	DateDebut: string;
	DateFin: string;
	NombreEquipeMax: number;
	InscriptionEstOuverte: boolean | number;
};

type CreateTournoiPayload = {
	nomTournoi: string;
	dateDebut: string;
	dateFin: string;
	nombreEquipeMax: number;
	inscriptionEstOuverte: boolean;
};

type UpdateTournoiPayload = Partial<CreateTournoiPayload>;

const tournoiService = {
	async list(): Promise<Tournoi[]> {
		return api.get<Tournoi[]>("/tournois");
	},
	async create(payload: CreateTournoiPayload): Promise<{ message: string; tournoi: Tournoi }> {
		return api.post<{ message: string; tournoi: Tournoi }>("/tournois", payload);
	},
	async update(idTournoi: number, payload: UpdateTournoiPayload): Promise<{ message: string; tournoi: Tournoi }> {
		return api.patch<{ message: string; tournoi: Tournoi }>(`/tournois/${idTournoi}`, payload);
	},
	async remove(idTournoi: number): Promise<{ message: string }> {
		return api.delete<{ message: string }>(`/tournois/${idTournoi}`);
	},
};

export default tournoiService;
