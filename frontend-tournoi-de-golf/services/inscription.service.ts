/**
 * MODULE: frontend-tournoi-de-golf/services/inscription.service.ts
 * Rôle: Couche d'accès API du domaine inscription (tournois, équipes, commandites,
 * espace utilisateur, paiements et opérations d'administration associées).
 */

/**  Ce service centralise toutes les interactions avec l'API liées aux inscriptions, 
 * tournois, équipes, commandites, espace utilisateur et paiements. 
 * Il fournit des méthodes claires et typées pour chaque opération, 
 * facilitant ainsi la maintenance et l'évolution de la logique métier côté client.  
 */

import api from "./api";
/*
  Types liés à l'inscription, tournois, équipes, commandites, espace utilisateur et paiements
  Ces types définissent la structure des données utilisées dans les différentes méthodes du service d'inscription,
  permettant une meilleure compréhension et une utilisation plus sûre de ces méthodes dans l'ensemble de l'application.
*/
// RegisterPayload définit la structure des données nécessaires pour l'inscription d'un utilisateur,
// tandis que RegisterResponse définit la structure de la réponse attendue après une tentative d'inscription.
type RegisterPayload = {
  email: string;
  password: string;
  name?: string;
};

// RegisterResponse représente la structure de la réponse attendue après une tentative d'inscription,
// incluant un token d'authentification et des informations utilisateur si l'inscription est réussie.

type RegisterResponse = {
  token?: string;
  user?: unknown;
};

/*
  Tournoi représente la structure des données d'un tournoi, 
  incluant les informations de base telles que le nom, les dates, 
  le nombre maximum d'équipes et l'état d'ouverture des inscriptions.
*/
export type Tournoi = {
  IdTournoi: number;
  NomTournoi: string;
  DateDebut: string;
  DateFin: string;
  NombreEquipeMax: number;
  InscriptionEstOuverte: boolean;
};

/*
  EmployePayload représente la structure des données nécessaires pour créer ou mettre à jour un employé,
  incluant les informations personnelles, le statut et les informations liées au tournoi.
*/
type EmployePayload = {
  nom: string;
  prenom: string;
  courriel: string;
  password: string;
  telephone?: string;
  adresse?: string;
  dateNaissance?: string;
  numeroEmploye?: string;
  appellation?: string;
  statut: "ACTIF" | "RETRAITE";
  idTournoi: number;
  teamAction?: "none" | "create" | "join";
  nomEquipe?: string;
  codeSecretEquipe?: string;
  montantPaye?: number;
};
/*
  JoueurCommanditePayload représente la structure des données d'un joueur pour une commandite, 
  incluant les informations personnelles et professionnelles.
*/
type JoueurCommanditePayload = {
  prenom: string;
  nom: string;
  telephone?: string;
  courrielProfessionnel?: string;
};
/*
  CommanditePayload représente la structure des données d'une commandite, 
  incluant les informations de base telles que l'identifiant du tournoi et les joueurs associés.
*/
type CommanditePayload = {
  idTournoiCommanditeConfig: number;
  nomEquipe?: string;
  idEquipeCible?: number;
  joueurs?: JoueurCommanditePayload[];
};
/*
  CommanditairePayload représente la structure des données d'un commanditaire, 
  incluant les informations personnelles, professionnelles et les commandites associées.
*/
type CommanditairePayload = {
  nom: string;
  prenom: string;
  courriel: string;
  password: string;
  telephone?: string;
  adresse?: string;
  dateNaissance?: string;
  titre?: string;
  numeroEntreprise?: string;
  nomEntreprise: string;
  idTournoi: number;
  commandites: CommanditePayload[];
  montantPaye?: number;
};
/*
  TournoiCommanditeConfig représente la structure des données d'une configuration de commandite pour un tournoi, 
  incluant les informations de base telles que l'identifiant du tournoi, le nom de la commandite, le type de commandite,
  le montant et les quantités associées.
*/
export type TournoiCommanditeConfig = {
  IdTournoiCommanditeConfig: number;
  IdTournoi: number;
  NomCommandite: string;
  TypeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
  PackageLevel : "Diamant" | "Or" | "Argent" | "Bronze";
  Montant: number;
  QuantitePlaces?: number | null;
  QuantiteEquipes?: number | null;
  NombreAcceptes: number;
  NombreUtilise?: number;
};

/*
  TournoiEquipe représente la structure des données d'une équipe dans un tournoi, 
  incluant les informations de base telles que l'identifiant de l'équipe, le nom de l'équipe, 
  le code secret, l'identifiant du tournoi et le nombre de membres.
*/
export type TournoiEquipe = {
  IdEquipe: number;
  NomEquipe: string;
  CodeSecret: string;
  IdTournoi: number;
  NombreMembres: number;
  IdCommandite?: number | null;
};

/*
  EquipeCompleteAdmin représente la structure des données d'une équipe complète pour l'administration, 
  incluant les informations de base telles que l'identifiant de l'équipe, le nom de l'équipe, 
  le code secret, l'identifiant du tournoi et les joueurs associés.
*/
export type EquipeCompleteAdmin = {
  IdEquipe: number;
  NomEquipe: string;
  CodeSecret: string;
  IdTournoi: number;
  NomTournoi: string;
  NombreMembres: number;
  Joueurs: Array<{
    IdInscription: number;
    IdUtilisateur: number;
    Prenom: string;
    Nom: string;
    Courriel: string;
    Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
  }>;
};

/*
  CommanditaireCompletAdmin représente la structure des données d'un commanditaire complet pour l'administration, 
  incluant les informations de base telles que l'identifiant du commanditaire, le nom de l'entreprise, 
  les informations de l'utilisateur et les commandites associées.
*/
export type CommanditaireCompletAdmin = {
  IdCommanditaire: number;
  NomEntreprise: string;
  NumeroEntreprise?: string | null;
  Utilisateur: {
    IdUtilisateur: number;
    Prenom: string;
    Nom: string;
    Courriel: string;
    Telephone?: string | null;
  };
  Commandites: Array<{
    IdCommandite: number;
    NomCommandite: string;
    TypeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
    Montant: number;
    QuantitePlaces?: number | null;
    QuantiteEquipes?: number | null;
    IdTournoi?: number | null;
    NomTournoi?: string | null;
  }>;
};

/*
  PaiementAdmin représente la structure des données d'un paiement pour l'administration, 
  incluant les informations de base telles que l'identifiant du paiement, le montant, la date, 
  l'identifiant de l'inscription, l'identifiant de l'utilisateur et l'identifiant du tournoi.
*/
export type PaiementAdmin = {
  IdPaiement: number;
  Montant: number;
  DatePaiement: string;
  IdInscription: number;
  IdUtilisateur: number;
  Prenom: string;
  Nom: string;
  Courriel: string;
  Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
  IdTournoi: number;
  NomTournoi: string;
};

/*
  UserSpaceOverview représente la structure des données de l'espace utilisateur, 
  incluant les informations de base telles que l'identifiant, le nom, le prénom, le courriel, 
  le téléphone, l'adresse, la fonction et le statut de l'employé.
*/
export type UserSpaceOverview = {
  utilisateur: {
    IdUtilisateur: number;
    Nom: string;
    Prenom: string;
    Courriel: string;
    Telephone?: string | null;
    Adresse?: string | null;
    Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
    StatutEmploye?: "ACTIF" | "RETRAITE" | null;
  };
  inscriptions: Array<{
    IdInscription: number;
    DateInscription: string;
    IdTournoi: number;
    NomTournoi: string;
    IdEquipe?: number | null;
    NomEquipe?: string | null;
    CodeSecret?: string | null;
  }>;
};

/*
  MyCommanditesPayload représente la structure des données d'un commanditaire et de ses commandites pour l'espace utilisateur, 
  incluant les informations de base telles que le nom de l'entreprise, le numéro d'entreprise, 
  et les détails des commandites associées.
*/
export type MyCommanditesPayload = {
  commanditaire: {
    IdCommanditaire: number;
    NomEntreprise: string;
    NumeroEntreprise?: string | null;
  };
  commandites: Array<{
    IdCommandite: number;
    NomCommandite: string;
    TypeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
    Montant: number;
    QuantitePlaces?: number | null;
    QuantiteEquipes?: number | null;
    IdTournoi?: number | null;
    NomTournoi?: string | null;
    Joueurs: Array<{
      IdJoueurCommandite: number;
      Prenom: string;
      Nom: string;
      Telephone?: string | null;
      CourrielProfessionnel?: string | null;
    }>;
  }>;
};

/*
  AdminInscription représente la structure des données d'une inscription pour l'administration, 
  incluant les informations de base telles que l'identifiant de l'inscription, la date, 
  l'identifiant de l'utilisateur et l'identifiant du tournoi.
*/
export type AdminInscription = {
  IdInscription: number;
  DateInscription: string;
  IdUtilisateur: number;
  IdTournoi: number;
  Nom: string;
  Prenom: string;
  Courriel: string;
  Telephone?: string | null;
  Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
  NomTournoi: string;
  StatutEmploye?: "ACTIF" | "RETRAITE" | null;
  NumeroEmploye?: string | null;
  Appellation?: string | null;
  NomEntreprise?: string | null;
  NumeroEntreprise?: string | null;
  NomCommandite?: string | null;
  TypeCommandite?: "PLACES" | "EQUIPES" | "MONETAIRE" | null;
  QuantitePlaces?: number | null;
  QuantiteEquipes?: number | null;
  Montant?: number | null;
}

/*
  AllUserNonAdmin représente la structure des données d'un utilisateur non administrateur, 
  incluant les informations de base telles que l'identifiant, le nom, le prénom, le courriel et la fonction.
*/

export type AllUserNonAdmin = {
  IdParticipant: number;
  IdInscription?: number | null;
  DateInscription?: string | null;
  IdUtilisateur?: number | null;
  IdTournoi?: number | null;
  IdEquipe?: number | null;
  Prenom: string;
  Nom: string;
  Courriel: string;
  Fonction: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | "ADMIN";
  StatutEmploye?: "ACTIF" | "RETRAITE" | null;
  TypeParticipant: "INSCRIPTION_UTILISATEUR" | "COMMANDITE_PARTICIPANT" | "COMMANDITE_PLACE" | "AUTRE";
  NumeroEmploye?: string | null;
  Appellation?: string | null;
  NomEntreprise?: string | null;
  NumeroEntreprise?: string | null;
  NomCommandite?: string | null;
  TypeCommandite?: "PLACES" | "EQUIPES" | "MONETAIRE" | null;
  QuantitePlaces?: number | null;
  QuantiteEquipes?: number | null;
  NomTournoi?: string | null;
  InscritParPrenom?: string | null;
  InscritParNom?: string | null;
  InscritParMatricule?: string | null;
  InscritParType?: "EMPLOYE_RETRAITE" | "COMMANDITAIRE" | null;
};

/**
 * Ce service centralise toutes les interactions avec l'API liées aux inscriptions,
 * tournois, équipes, commandites, espace utilisateur et paiements.
 * Il fournit des méthodes claires et typées pour chaque opération, 
 * facilitant ainsi la maintenance et l'évolution de la logique métier côté client.
 */

// inscriptionService regroupe toutes les méthodes d'appel à l'API pour les fonctionnalités d'inscription,
const inscriptionService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    return api.post<RegisterResponse>("/auth/register", payload);
  },

  /** getOpenTournois récupère la liste des tournois actuellement ouverts à l'inscription,
   * permettant aux utilisateurs de voir les options disponibles pour s'inscrire.
   */
  async getOpenTournois(): Promise<Tournoi[]> {
    return api.get<Tournoi[]>("/inscriptions/tournois-ouverts");
  },

  /** inscrireEmploye gère l'inscription d'un employé ou retraité à un tournoi, 
   * en prenant en compte les différentes options de création ou de jointure d'équipe, 
   * ainsi que les détails personnels et professionnels nécessaires.
   */
  async inscrireEmploye(payload: EmployePayload): Promise<{ message: string; idInscription: number }> {
    return api.post<{ message: string; idInscription: number }>("/inscriptions/employe", payload);
  },

  /** inscrireCommanditaire gère l'inscription d'un commanditaire à un tournoi,
   * en prenant en compte les différentes options de création ou de jointure d'équipe,
   * ainsi que les détails personnels et professionnels nécessaires.
   */
  async inscrireCommanditaire(
    payload: CommanditairePayload
  ): Promise<{ message: string; idInscription: number; idCommanditaire: number }> {
    return api.post<{ message: string; idInscription: number; idCommanditaire: number }>(
      "/inscriptions/commanditaire",
      payload
    );
  },

  /** getTournoiCommanditesConfig récupère la configuration des commandites pour un tournoi spécifique,
   * permettant aux utilisateurs et à l'administration de voir les options de commandite disponibles,
   * ainsi que les détails associés à chaque option.
   */
  async getTournoiCommanditesConfig(idTournoi: number): Promise<TournoiCommanditeConfig[]> {
    return api.get<TournoiCommanditeConfig[]>(`/tournois/${idTournoi}/commandites`);
  },
  /** createTournoiCommanditeConfig crée une nouvelle configuration de commandite pour un tournoi spécifique,
   * en prenant en compte les détails de la commandite tels que le nom, le type, le montant et les quantités.
   */
  async createTournoiCommanditeConfig(
    idTournoi: number,
    payload: {
      nomCommandite: string;
      typeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
      montant: number;
      quantitePlaces?: number;
      quantiteEquipes?: number;
      nombreAcceptes: number;
    }
  ): Promise<{ message: string; config: TournoiCommanditeConfig }> {
    return api.post<{ message: string; config: TournoiCommanditeConfig }>(
      `/tournois/${idTournoi}/commandites`,
      payload
    );
  },
  /** updateTournoiCommanditeConfig met à jour une configuration de commandite existante pour un tournoi spécifique,
   * en prenant en compte les détails de la commandite tels que le nom, le type, le montant et les quantités.
   */
  async updateTournoiCommanditeConfig(
    idTournoi: number,
    idConfig: number,
    payload: Partial<{
      nomCommandite: string;
      typeCommandite: "PLACES" | "EQUIPES" | "MONETAIRE";
      montant: number;
      quantitePlaces: number;
      quantiteEquipes: number;
      nombreAcceptes: number;
    }>
  ): Promise<{ message: string; config: TournoiCommanditeConfig }> {
    return api.patch<{ message: string; config: TournoiCommanditeConfig }>(
      `/tournois/${idTournoi}/commandites/${idConfig}`,
      payload
    );
  },
  /** deleteTournoiCommanditeConfig supprime une configuration de commandite existante pour un tournoi spécifique,
   * en prenant en compte l'identifiant de la configuration à supprimer.
   */
  async deleteTournoiCommanditeConfig(idTournoi: number, idConfig: number): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/tournois/${idTournoi}/commandites/${idConfig}`);
  },
  /** getTournoiEquipesAdmin récupère les équipes d'un tournoi spécifique pour l'administration,
   * permettant de voir les équipes et leurs membres.
   */
  async getTournoiEquipesAdmin(idTournoi: number): Promise<TournoiEquipe[]> {
    return api.get<TournoiEquipe[]>(`/equipes/tournois/${idTournoi}`);
  },
  /** createEquipeEmpty crée une nouvelle équipe vide pour un tournoi spécifique,
   * en prenant en compte le nom de l'équipe.
   */
  async createEquipeEmpty(idTournoi: number, nomEquipe: string): Promise<{ message: string; equipe: TournoiEquipe }> {
    return api.post<{ message: string; equipe: TournoiEquipe }>(`/equipes/tournois/${idTournoi}/empty`, { nomEquipe });
  },

  async updateEquipeAdmin(idEquipe: number, nomEquipe: string): Promise<{ message: string; equipe: TournoiEquipe }> {
    return api.patch<{ message: string; equipe: TournoiEquipe }>(`/equipes/${idEquipe}`, { nomEquipe });
  },

  async deleteEquipeAdmin(idEquipe: number): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/equipes/${idEquipe}`);
  },
  /** addOrMoveMembreEquipe ajoute ou déplace un membre dans une équipe spécifique,
   * en prenant en compte l'identifiant du participant et du tournoi.
   */
  async addOrMoveMembreEquipe(
    idEquipe: number,
    payload: { idParticipant: number; idTournoi: number }
  ): Promise<{ message: string }> {
    return api.post<{ message: string }>(`/equipes/${idEquipe}/members`, payload);
  },
  /** removeMembreEquipe supprime un membre d'une équipe spécifique,
   * en prenant en compte l'identifiant de l'utilisateur et du tournoi.
   */
  async removeMembreEquipe(
    idEquipe: number,
    idUtilisateur: number,
    idTournoi: number
  ): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/equipes/${idEquipe}/members/${idUtilisateur}?idTournoi=${idTournoi}`);
  },

  async removeMembreEquipeByParticipant(
    idEquipe: number,
    idParticipant: number
  ): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/equipes/${idEquipe}/members/participant/${idParticipant}`);
  },
  /** getInscriptionsAdmin récupère toutes les inscriptions pour l'administration,
   * permettant de voir les détails des inscriptions.
   */
  async getInscriptionsAdmin(): Promise<AdminInscription[]> {
    return api.get<AdminInscription[]>("/inscriptions/admin");
  },

    /** getAllNonAdminUsers récupère tous les utilisateurs non administrateurs,
   * permettant de voir les détails des utilisateurs.
   */
  async getAllNonAdminUsers(): Promise<AllUserNonAdmin[]> {
    return api.get<AllUserNonAdmin[]>("/equipes/users/allNonAdmin");
  },

  async updateParticipantAdmin(
    idParticipant: number,
    payload: { nom: string; prenom: string; courriel: string }
  ): Promise<{ message: string }> {
    return api.patch<{ message: string }>(`/equipes/participants/${idParticipant}`, payload);
  },

  async deleteParticipantAdmin(idParticipant: number): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/equipes/participants/${idParticipant}`);
  },

  /** deleteInscriptionAdmin supprime une inscription spécifique pour l'administration,
   * en prenant en compte l'identifiant de l'inscription à supprimer.
   */
  async deleteInscriptionAdmin(idInscription: number): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/inscriptions/admin/${idInscription}`);
  },
  /** getEquipesCompletesAdmin récupère toutes les équipes complètes pour l'administration,
   * permettant de voir les détails des équipes.
   */
  async getEquipesCompletesAdmin(): Promise<EquipeCompleteAdmin[]> {
    return api.get<EquipeCompleteAdmin[]>("/equipes/admin/completes");
  },
  /** getCommanditairesCompletsAdmin récupère tous les commanditaires complets pour l'administration,
   * permettant de voir les détails des commanditaires.
   */
  async getCommanditairesCompletsAdmin(): Promise<CommanditaireCompletAdmin[]> {
    return api.get<CommanditaireCompletAdmin[]>("/inscriptions/admin/commanditaires-complets");
  },
	async getPaiementsAdmin(): Promise<PaiementAdmin[]> {
    return api.get<PaiementAdmin[]>("/paiements/admin");
	},
  /** getMyUserSpace récupère les informations de l'utilisateur connecté,
   * permettant de voir les détails de son espace personnel.
   */
  async getMyUserSpace(): Promise<UserSpaceOverview> {
    return api.get<UserSpaceOverview>("/inscriptions/me");
  },
  /** updateMyProfile met à jour les informations de profil de l'utilisateur connecté,
   * en prenant en compte les champs modifiables.
   */
  async updateMyProfile(payload: {
    nom?: string;
    prenom?: string;
    telephone?: string;
    adresse?: string;
  }): Promise<{ message: string; utilisateur: UserSpaceOverview["utilisateur"] }> {
    return api.patch<{ message: string; utilisateur: UserSpaceOverview["utilisateur"] }>(
      "/inscriptions/me/profile",
      payload
    );
  },
  /** getMyCommandites récupère les commandites de l'utilisateur connecté,
   * permettant de voir les détails de ses commandites.
   */
  async getMyCommandites(): Promise<MyCommanditesPayload> {
    return api.get<MyCommanditesPayload>("/inscriptions/me/commandites");
  },
  /** updateMyCommanditePlayer met à jour les informations d'un joueur commandité,
   * en prenant en compte l'identifiant du joueur commandité et les champs modifiables.
   */
  async updateMyCommanditePlayer(
    idJoueurCommandite: number,
    payload: {
      prenom?: string;
      nom?: string;
      telephone?: string;
      courrielProfessionnel?: string;
    }
  ): Promise<{ message: string }> {
    return api.patch<{ message: string }>(`/inscriptions/me/commandites/joueurs/${idJoueurCommandite}`, payload);
  },
  /** finaliserPaiement finalise le paiement pour une inscription,
   * en prenant en compte les informations de paiement et les informations de connexion.
   */
  async finaliserPaiement(payload: {
    idInscription: number;
    montant: number;
    numeroCarte: string;
    nomTitulaire: string;
    expiration: string;
    cvv: string;
    loginEmail: string;
    loginPassword: string;
    statutEmploye?: "ACTIF" | "RETRAITE";
  }): Promise<{ message: string; email: { sent: boolean; simulated: boolean }; teamCode?: string; teamName?: string; emailError?: string }> {
    return api.post<{ message: string; email: { sent: boolean; simulated: boolean }; teamCode?: string; teamName?: string; emailError?: string }>(
      "/paiements/finaliser",
      payload
    );
  },

  /** allUserNonAdmin récupère tous les utilisateurs non administrateurs,
   * permettant de voir les détails de ces utilisateurs.
   */
  async allUserNonAdmin(): Promise<Array<{ IdUtilisateur: number; Prenom: string; Nom: string; Courriel: string }>> {
    return api.get<Array<{ IdUtilisateur: number; Prenom: string; Nom: string; Courriel: string }>>("/users/allNonAdmin");
  },


};

export default inscriptionService;
