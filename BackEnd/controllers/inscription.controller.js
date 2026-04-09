/**
 * MODULE: BackEnd/controllers/inscription.controller.js
 * Rôle: Contrôleur principal des inscriptions (employé/retraité/commanditaire),
 * de l'espace utilisateur et des opérations admin liées aux inscriptions.
 */
import bcrypt from "bcrypt";
import {

			// se
			countEquipesByTournoiService,
			countMembersInEquipeService,
			countCommanditeUsageByConfigService,

			// creation
			createCommanditaireService,
			createCommanditeMonetaireService,
			createCommanditePlaceService,
			createCommanditeService,
			createEquipeService,
			createEmployeRetraiteService,
			createInscriptionService,
			createParticipantCommanditeService,
			createUtilisateurService,
			createParticipantService,

			// suppression
			deleteInscriptionAdminService,

			// Recherche ou verification d'existence
			findEquipeBySecretCodeService,
			findCommanditaireByUserService,
			findEmployeRetraiteByUserService,
			findInscriptionByUserAndTournoiService,
			findUserByEmailService,
			findUserByPhoneService,
			findParticipantByUserService,

			// Recupération de données
			getAllCommanditairesAdminService,
			getInscriptionsAdminService,
			getOpenTournoisService,
			getTournoiByIdService,
			getTournoiCommanditeConfigByIdService,
			getUtilisateurByIdService,
			findEquipeByIdAndTournoiService,

			// lecture de listes spécifiques
			listCommanditesByCommanditaireService,
			listInscriptionsByUserService,

			// mise à jour de données
			updateInscriptionEquipeService,
			updateJoueurCommanditeService,
			updateUserPasswordByIdService,
			updateUtilisateurProfileService,

} from "../services/inscription.service.js";

/**
 * BLOC: isRoleCompatible
 * Rôle: Vérifie qu'un courriel existant correspond au même type de compte attendu.
 */
function isRoleCompatible(existingRole, expectedRole) {
	return existingRole === expectedRole;
}

/**
 * BLOC: normalizeTrimmed
 * Rôle: Normalise les champs texte entrants pour éviter les erreurs de validation liées aux espaces.
 */
function normalizeTrimmed(value) {
	return String(value || "").trim();
}

/**
 * BLOC: requiredSponsoredPlayersForConfig
 * Rôle: Calcule le nombre minimal de joueurs commandités selon le type de commandite.
 */
function requiredSponsoredPlayersForConfig(config) {
	if (config.TypeCommandite === "PLACES") {
		return Math.max(Number(config.QuantitePlaces) || 0, 1);
	}

	if (config.TypeCommandite === "EQUIPES") {
		return 4;
	}

	return 0;
}

/**
 * BLOC: listOpenTournois
 * Rôle: Gère le cycle de vie des tournois et leurs paramètres administratifs.
 */
export async function listOpenTournois(req, res) {
	try {
		const tournois = await getOpenTournoisService();
		return res.status(200).json(tournois);
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: listInscriptionsAdmin
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function listInscriptionsAdmin(req, res) {
	try {
		const inscriptions = await getInscriptionsAdminService();
		return res.status(200).json(inscriptions);
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: deleteInscriptionAdmin
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export async function deleteInscriptionAdmin(req, res) {
	try {
		const idInscription = Number(req.params.idInscription);

		if (!Number.isInteger(idInscription) || idInscription <= 0) {
			return res.status(400).json({ message: "Inscription invalide" });
		}

		const deleted = await deleteInscriptionAdminService(idInscription);

		if (!deleted) {
			return res.status(404).json({ message: "Inscription introuvable" });
		}

		return res.status(200).json({ message: "Inscription supprimée" });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: listAllCommanditairesAdmin
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function listAllCommanditairesAdmin(req, res) {
	try {
		const commanditaires = await getAllCommanditairesAdminService();
		return res.status(200).json(commanditaires);
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: getMyUserSpace
 * Rôle: Retourne le profil connecté et ses inscriptions pour alimenter la page "Mon espace".
 */
export async function getMyUserSpace(req, res) {
	try {
		const idUtilisateur = Number(req.user?.id);
		if (!idUtilisateur) {
			return res.status(401).json({ message: "Authentification requise" });
		}

		const utilisateur = await getUtilisateurByIdService(idUtilisateur);
		if (!utilisateur) {
			return res.status(404).json({ message: "Utilisateur introuvable" });
		}

		const inscriptions = await listInscriptionsByUserService(idUtilisateur);
		if (utilisateur.Fonction !== "ADMIN" && inscriptions.length === 0) {
			return res.status(403).json({
				message:
					"Accès refusé: vous devez être inscrit à un tournoi (employé, retraité ou commanditaire) ou être administrateur",
			});
		}

		return res.status(200).json({ utilisateur, inscriptions });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: updateMyUserProfile
 * Rôle: Lit ou met à jour les informations de profil utilisateur.
 */
export async function updateMyUserProfile(req, res) {
	try {
		const idUtilisateur = Number(req.user?.id);
		if (!idUtilisateur) {
			return res.status(401).json({ message: "Authentification requise" });
		}

		const utilisateur = await getUtilisateurByIdService(idUtilisateur);
		if (!utilisateur) {
			return res.status(404).json({ message: "Utilisateur introuvable" });
		}

		const inscriptions = await listInscriptionsByUserService(idUtilisateur);
		if (utilisateur.Fonction !== "ADMIN" && inscriptions.length === 0) {
			return res.status(403).json({
				message:
					"Accès refusé: vous devez être inscrit à un tournoi (employé, retraité ou commanditaire) ou être administrateur",
			});
		}

		const { nom, prenom, telephone, adresse } = req.body;
		if (nom !== undefined && !String(nom || "").trim()) {
			return res.status(400).json({ message: "Le nom ne peut pas être vide" });
		}
		if (prenom !== undefined && !String(prenom || "").trim()) {
			return res.status(400).json({ message: "Le prénom ne peut pas être vide" });
		}

		await updateUtilisateurProfileService(idUtilisateur, { nom, prenom, telephone, adresse });
		const updated = await getUtilisateurByIdService(idUtilisateur);

		return res.status(200).json({ message: "Profil mis à jour", utilisateur: updated });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: getMyCommandites
 * Rôle: Retourne les commandites et joueurs associés du commanditaire connecté.
 */
export async function getMyCommandites(req, res) {
	try {
		const idUtilisateur = Number(req.user?.id);
		const role = req.user?.role;

		if (!idUtilisateur) {
			return res.status(401).json({ message: "Authentification requise" });
		}

		if (role !== "COMMANDITAIRE") {
			return res.status(403).json({ message: "Accès réservé aux commanditaires" });
		}

		const inscriptions = await listInscriptionsByUserService(idUtilisateur);
		if (inscriptions.length === 0) {
			return res.status(403).json({
				message: "Accès refusé: inscription commanditaire au tournoi requise",
			});
		}

		const commanditaire = await findCommanditaireByUserService(idUtilisateur);
		if (!commanditaire) {
			return res.status(200).json({
				commanditaire: {
					IdCommanditaire: null,
					NomEntreprise: "",
					NumeroEntreprise: null,
				},
				commandites: [],
			});
		}

		const commandites = await listCommanditesByCommanditaireService(commanditaire.IdCommanditaire);

		return res.status(200).json({
			commanditaire: {
				IdCommanditaire: commanditaire.IdCommanditaire,
				NomEntreprise: commanditaire.NomEntreprise,
				NumeroEntreprise: commanditaire.NumeroEntreprise,
			},
			commandites,
		});
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: updateMyCommanditePlayer
 * Rôle: Gère les données de commandite et les opérations associées aux joueurs commandités.
 */
export async function updateMyCommanditePlayer(req, res) {
	try {
		const idUtilisateur = Number(req.user?.id);
		const role = req.user?.role;
		const idJoueurCommandite = Number(req.params.idJoueurCommandite);
		const { prenom, nom, telephone, courrielProfessionnel } = req.body;

		if (!idUtilisateur) {
			return res.status(401).json({ message: "Authentification requise" });
		}

		if (role !== "COMMANDITAIRE") {
			return res.status(403).json({ message: "Accès réservé aux commanditaires" });
		}

		const inscriptions = await listInscriptionsByUserService(idUtilisateur);
		if (inscriptions.length === 0) {
			return res.status(403).json({
				message: "Accès refusé: inscription commanditaire au tournoi requise",
			});
		}

		if (!Number.isInteger(idJoueurCommandite) || idJoueurCommandite <= 0) {
			return res.status(400).json({ message: "Joueur commandité invalide" });
		}

		if (prenom !== undefined && !String(prenom || "").trim()) {
			return res.status(400).json({ message: "Le prénom ne peut pas être vide" });
		}

		if (nom !== undefined && !String(nom || "").trim()) {
			return res.status(400).json({ message: "Le nom ne peut pas être vide" });
		}

		const commanditaire = await findCommanditaireByUserService(idUtilisateur);
		if (!commanditaire) {
			return res.status(404).json({ message: "Profil commanditaire introuvable" });
		}

		const updated = await updateJoueurCommanditeService({
			idJoueurCommandite,
			idCommanditaire: commanditaire.IdCommanditaire,
			prenom,
			nom,
			telephone,
			courrielProfessionnel,
		});

		if (!updated) {
			return res.status(404).json({ message: "Joueur commandité introuvable" });
		}

		return res.status(200).json({ message: "Joueur commandité mis à jour" });
	} catch (error) {
		return res.status(500).json({ message: "Erreur serveur", error: error.message });
	}
}

/**
 * BLOC: inscrireEmploye
 * Rôle: Crée ou réutilise un compte employé/retraité puis crée son inscription au tournoi.
 */
export async function inscrireEmploye(req, res) {
	try {
		const {
				nom,
				prenom,
				courriel,
				telephone,
				adresse,
				dateNaissance,
				numeroEmploye,
				appellation,
				statut,
				idTournoi,
				password,
				teamAction,
				nomEquipe,
				codeSecretEquipe,
		} = req.body;

		if (!nom || !prenom || !courriel || !idTournoi || !statut) {
			return res.status(400).json({
				message: "Nom, prénom, courriel, statut et tournoi sont requis",
			});
		}

		if (!password || String(password).length < 8) {
			return res.status(400).json({ message: "Mot de passe requis (minimum 8 caractères)" });
		}

		if (!["ACTIF", "RETRAITE"].includes(statut)) {
			return res.status(400).json({ message: "Statut invalide" });
		}
//
		const normalizedTeamAction = ["none", "create", "join"].includes(String(teamAction || "none"))
			? String(teamAction || "none")
			: "none";

		if (normalizedTeamAction === "create" && !normalizeTrimmed(nomEquipe)) {
			return res.status(400).json({ message: "Nom d'équipe requis pour créer une équipe" });
		}

		if (normalizedTeamAction === "join" && !normalizeTrimmed(codeSecretEquipe)) {
			return res.status(400).json({ message: "Code secret requis pour rejoindre une équipe" });
		}

		const tournoi = await getTournoiByIdService(idTournoi);
		if (!tournoi || !tournoi.InscriptionEstOuverte) {
			return res.status(400).json({ message: "Tournoi invalide ou fermé" });
		}

		let user = await findUserByEmailService(courriel);
		let userPhone = await findUserByPhoneService(telephone);
		let idUtilisateur;
		// Si l'email ou le téléphone existe déjà, 
		// on vérifie que c'est compatible avec un compte employé/retraité 
		// et on réutilise le compte existant (en mettant à jour le mot de passe si besoin)

		if (user || userPhone) {
			if (!isRoleCompatible(user?.Fonction || userPhone?.Fonction, "EMPLOYE_RETRAITE")) {
				return res.status(409).json({
					message: "Cet email ou numéro de téléphone est déjà utilisé avec un autre type de compte",
				});
			}

			if (!user?.Password || !userPhone?.Password) {
				const hashedPassword = await bcrypt.hash(String(password), 10);
				await updateUserPasswordByIdService(user?.IdUtilisateur || userPhone?.IdUtilisateur, hashedPassword);
			}
			idUtilisateur = user?.IdUtilisateur || userPhone?.IdUtilisateur;
		} else {
			const hashedPassword = await bcrypt.hash(String(password), 10);
			// Si l'email ou le téléphone n'existe pas, on crée un nouvel utilisateur
			// idUtilisateur est créé avec la fonction EMPLOYE_RETRAITE même pour les retraités, 
			// car ils font partie de la même table et on différencie par le champ Statut. 
			// On gère ensuite les spécificités liées au statut
			// avec la fonction EMPLOYE_RETRAITE et on crée ensuite le profil employé/retraité associé
			idUtilisateur = await createUtilisateurService({
				nom,
				prenom,
				courriel,
				telephone,
				adresse,
				dateNaissance,
				password: hashedPassword,
				titre: appellation,
				fonction: "EMPLOYE_RETRAITE",
			});
		}

		const existingInscription = await findInscriptionByUserAndTournoiService(idUtilisateur, idTournoi);
		if (existingInscription) {
			return res.status(409).json({ message: "Utilisateur déjà inscrit à ce tournoi" });
		}
		// On crée le profil employé/retraité associé à l'utilisateur 
		// s'il n'existe pas déjà (en cas de réutilisation d'un compte existant)

		const employeProfile = await findEmployeRetraiteByUserService(idUtilisateur);
		if (!employeProfile) {
			await createEmployeRetraiteService({ idUtilisateur, numeroEmploye, appellation, statut });
		}

		// On enregistre l'employé/retraite comme participant au tournoi (inscription + équipe si besoin)
		const participantRegister = await findParticipantByUserService(idUtilisateur);
		if (!participantRegister) {
			await createParticipantService({ idUtilisateur });
		}

		const idInscription = await createInscriptionService({
			idUtilisateur,
			idTournoi,
			idEquipe: null,
		});

		let equipe = null;

		if (normalizedTeamAction === "create") {
			const nombreEquipes = await countEquipesByTournoiService(idTournoi);
			if (nombreEquipes >= tournoi.NombreEquipeMax) {
				return res.status(400).json({ message: "Nombre maximum d'équipes atteint" });
			}

			equipe = await createEquipeService({
				nomEquipe: normalizeTrimmed(nomEquipe),
				idTournoi,
			});

			if (!equipe?.IdEquipe) {
				return res.status(500).json({ message: "Impossible de créer l'équipe" });
			}

			await updateInscriptionEquipeService({ idInscription, idEquipe: equipe.IdEquipe });
		}

		if (normalizedTeamAction === "join") {
			equipe = await findEquipeBySecretCodeService({
				codeSecret: normalizeTrimmed(codeSecretEquipe),
				idTournoi,
			});

			if (!equipe) {
				return res.status(404).json({ message: "Équipe introuvable pour ce tournoi" });
			}

			const members = await countMembersInEquipeService(equipe.IdEquipe);
			if (members >= 4) {
				return res.status(400).json({ message: "Équipe complète (4 joueurs)" });
			}

			await updateInscriptionEquipeService({ idInscription, idEquipe: equipe.IdEquipe });
		}

		return res.status(201).json({
			message: "Inscription employé enregistrée",
			idInscription,
			equipe: equipe
				? {
					idEquipe: equipe.IdEquipe,
					nomEquipe: equipe.NomEquipe,
					codeSecret: equipe.CodeSecret,
				}
				: null,
		});
	} catch (error) {
		const isDuplicate = error?.code === "ER_DUP_ENTRY";
		return res.status(isDuplicate ? 409 : 500).json({
			message: isDuplicate ? "Inscription déjà existante pour cet utilisateur" : "Erreur serveur",
			error: error.message,
		});
	}
}

/**
 * BLOC: inscrireCommanditaire
 * Rôle: Valide les options de commandite, crée le commanditaire et enregistre l'inscription + joueurs.
 */
// export async function inscrireCommanditaire(req, res) {
// 	try {
// 		const {
// 			nom,
// 			prenom,
// 			courriel,
// 			telephone,
// 			adresse,
// 			dateNaissance,
// 			titre,
// 			numeroEntreprise,
// 			nomEntreprise,
// 			idTournoi,
// 			commandites,
// 			password,
// 		} = req.body;

// 		if (!nom || !prenom || !courriel || !idTournoi || !nomEntreprise) {
// 			return res.status(400).json({
// 				message: "Nom, prénom, courriel, entreprise et tournoi sont requis",
// 			});
// 		}

// 		if (!password || String(password).length < 5) {
// 			return res.status(400).json({
// 				message: "Mot de passe requis (minimum 5 caractères)",
// 			});
// 		}

// 		if (!Array.isArray(commandites) || commandites.length === 0) {
// 			return res.status(400).json({ message: "Au moins un type de commandite est requis" });
// 		}

// 		const tournoi = await getTournoiByIdService(idTournoi);
// 		if (!tournoi || !tournoi.InscriptionEstOuverte) {
// 			return res.status(400).json({ message: "Tournoi invalide ou fermé" });
// 		}

// 		const selectedConfigIds = commandites.map(selection => Number(selection.idTournoiCommanditeConfig));
// 		if (selectedConfigIds.some(id => !Number.isInteger(id) || id <= 0)) {
// 			return res.status(400).json({ message: "Sélection de commandite invalide" });
// 		}

// 		if (new Set(selectedConfigIds).size !== selectedConfigIds.length) {
// 			return res.status(400).json({ message: "Un type de commandite ne peut être sélectionné qu'une seule fois" });
// 		}

// 		const preparedSelections = [];
// 		for (const selection of commandites) {
// 			const config = await getTournoiCommanditeConfigByIdService(Number(selection.idTournoiCommanditeConfig));
// 			if (!config || config.IdTournoi !== Number(idTournoi)) {
// 				return res.status(400).json({ message: "Type de commandite invalide pour ce tournoi" });
// 			}

// 			const used = await countCommanditeUsageByConfigService(config.IdTournoiCommanditeConfig);
// 			if (used >= config.NombreAcceptes) {
// 				return res.status(400).json({
// 					message: `Capacité atteinte pour la commandite ${config.NomCommandite}`,
// 				});
// 			}

// 			const requiredPlayers = requiredSponsoredPlayersForConfig(config);
// 			const rawPlayers = Array.isArray(selection.joueurs) ? selection.joueurs : [];
// 			const normalizedPlayers = rawPlayers
// 				.map(joueur => ({
// 					prenom: normalizeTrimmed(joueur.prenom),
// 					nom: normalizeTrimmed(joueur.nom),
// 					telephone: normalizeTrimmed(joueur.telephone),
// 					courrielProfessionnel: normalizeTrimmed(joueur.courrielProfessionnel),
// 				}))
// 				.filter(
// 					joueur =>
// 						joueur.prenom || joueur.nom || joueur.telephone || joueur.courrielProfessionnel
// 				);

// 			if (requiredPlayers > 0) {
// 				if (normalizedPlayers.length < requiredPlayers) {
// 					return res.status(400).json({
// 						message: `La commandite ${config.NomCommandite} requiert ${requiredPlayers} joueur(s) commandité(s)`,
// 					});
// 				}

// 				const missingFields = normalizedPlayers.slice(0, requiredPlayers).some(
// 					joueur =>
// 						!joueur.prenom ||
// 						!joueur.nom ||
// 						!joueur.telephone ||
// 						!joueur.courrielProfessionnel
// 				);

// 				if (missingFields) {
// 					return res.status(400).json({
// 						message: `Informations incomplètes pour les joueurs de la commandite ${config.NomCommandite}`,
// 					});
// 				}
// 			}

// 			preparedSelections.push({ config, normalizedPlayers, requiredPlayers });
// 		}

// 		let user = await findUserByEmailService(courriel);
// 		let idUtilisateur;

// 		if (user) {
// 			if (!isRoleCompatible(user.Fonction, "COMMANDITAIRE")) {
// 				return res.status(409).json({
// 					message: "Cet email est déjà utilisé avec un autre type de compte",
// 				});
// 			}

// 			if (!user.Password) {
// 				const hashedPassword = await bcrypt.hash(String(password), 10);
// 				await updateUserPasswordByIdService(user.IdUtilisateur, hashedPassword);
// 			}
// 			idUtilisateur = user.IdUtilisateur;
// 		} else {
// 			const hashedPassword = await bcrypt.hash(String(password), 10);
// 			idUtilisateur = await createUtilisateurService({
// 				nom,
// 				prenom,
// 				courriel,
// 				telephone,
// 				adresse,
// 				dateNaissance,
// 				password: hashedPassword,
// 				titre,
// 				fonction: "COMMANDITAIRE",
// 			});
// 		}

// 		const existingInscription = await findInscriptionByUserAndTournoiService(idUtilisateur, idTournoi);
// 		if (existingInscription) {
// 			return res.status(409).json({ message: "Utilisateur déjà inscrit à ce tournoi" });
// 		}

// 		let commanditaire = await findCommanditaireByUserService(idUtilisateur);
// 		if (!commanditaire) {
// 			const idCommanditaire = await createCommanditaireService({
// 				idUtilisateur,
// 				numeroEntreprise,
// 				nomEntreprise,
// 			});

// 			commanditaire = { IdCommanditaire: idCommanditaire };
// 		}

// 		const idInscription = await createInscriptionService({
// 			idUtilisateur,
// 			idTournoi,
// 			idEquipe: null,
// 		});

// 		for (const selection of preparedSelections) {
// 			const config = selection.config;

// 			const idCommandite = await createCommanditeService({
// 				idCommanditaire: commanditaire.IdCommanditaire,
// 				idInscription,
// 				idTournoiCommanditeConfig: config.IdTournoiCommanditeConfig,
// 				nom: config.NomCommandite,
// 				typeCommandite: config.TypeCommandite,
// 				quantitePlaces: config.QuantitePlaces,
// 				quantiteEquipes: config.QuantiteEquipes,
// 				montant: config.Montant,
// 			});

// 			if (selection.requiredPlayers > 0) {
// 				await createJoueursCommanditeService(idCommandite, selection.normalizedPlayers);
// 			}
// 		}

// 		return res.status(201).json({
// 			message: "Inscription commanditaire enregistrée",
// 			idInscription,
// 			idCommanditaire: commanditaire.IdCommanditaire,
// 		});
// 	} catch (error) {
// 		const isDuplicate = error?.code === "ER_DUP_ENTRY";
// 		return res.status(isDuplicate ? 409 : 500).json({
// 			message: isDuplicate ? "Inscription déjà existante pour cet utilisateur" : "Erreur serveur",
// 			error: error.message,
// 		});
// 	}
// }

// ...existing code...

// export async function inscrireCommanditaire(req, res) {
//     try {
//         const {
//             nom,
//             prenom,
//             courriel,
//             telephone,
//             adresse,
//             dateNaissance,
//             titre,
//             numeroEntreprise,
//             nomEntreprise,
//             idTournoi,
//             commandites,
//             password,
//         } = req.body;

//         if (!nom || !prenom || !courriel || !idTournoi || !nomEntreprise) {
//             return res.status(400).json({
//                 message: "Nom, prénom, courriel, entreprise et tournoi sont requis",
//             });
//         }

//         if (!password || String(password).length < 5) {
//             return res.status(400).json({
//                 message: "Mot de passe requis (minimum 5 caractères)",
//             });
//         }

//         if (!Array.isArray(commandites) || commandites.length === 0) {
//             return res.status(400).json({ message: "Au moins un type de commandite est requis" });
//         }

//         const tournoi = await getTournoiByIdService(idTournoi);
//         if (!tournoi || !tournoi.InscriptionEstOuverte) {
//             return res.status(400).json({ message: "Tournoi invalide ou fermé" });
//         }

//         const selectedConfigIds = commandites.map((s) => Number(s.idTournoiCommanditeConfig));
//         if (selectedConfigIds.some((id) => !Number.isInteger(id) || id <= 0)) {
//             return res.status(400).json({ message: "Sélection de commandite invalide" });
//         }

//         if (new Set(selectedConfigIds).size !== selectedConfigIds.length) {
//             return res.status(400).json({
//                 message: "Un type de commandite ne peut être sélectionné qu'une seule fois",
//             });
//         }

//         const preparedSelections = [];
//         for (const selection of commandites) {
//             const config = await getTournoiCommanditeConfigByIdService(Number(selection.idTournoiCommanditeConfig));
//             if (!config || config.IdTournoi !== Number(idTournoi)) {
//                 return res.status(400).json({ message: "Type de commandite invalide pour ce tournoi" });
//             }

//             const used = await countCommanditeUsageByConfigService(config.IdTournoiCommanditeConfig);
//             if (used >= config.NombreAcceptes) {
//                 return res.status(400).json({
//                     message: `Capacité atteinte pour la commandite ${config.NomCommandite}`,
//                 });
//             }

//             const requiredPlayers = requiredSponsoredPlayersForConfig(config);
//             const rawPlayers = Array.isArray(selection.joueurs) ? selection.joueurs : [];

//             const normalizedPlayers = rawPlayers
//                 .map((joueur) => ({
//                     prenom: normalizeTrimmed(joueur.prenom),
//                     nom: normalizeTrimmed(joueur.nom),
//                     telephone: normalizeTrimmed(joueur.telephone),
//                     courrielProfessionnel: normalizeTrimmed(joueur.courrielProfessionnel),
//                 }))
//                 .filter(
//                     (j) => j.prenom || j.nom || j.telephone || j.courrielProfessionnel
//                 );

//             if (requiredPlayers > 0) {
//                 if (normalizedPlayers.length < requiredPlayers) {
//                     return res.status(400).json({
//                         message: `La commandite ${config.NomCommandite} requiert ${requiredPlayers} joueur(s) commandité(s)`,
//                     });
//                 }

//                 const missingFields = normalizedPlayers.slice(0, requiredPlayers).some(
//                     (j) => !j.prenom || !j.nom || !j.telephone || !j.courrielProfessionnel
//                 );

//                 if (missingFields) {
//                     return res.status(400).json({
//                         message: `Informations incomplètes pour les joueurs de la commandite ${config.NomCommandite}`,
//                     });
//                 }
//             }

//             preparedSelections.push({
//                 config,
//                 requiredPlayers,
//                 playersToCreate: requiredPlayers > 0 ? normalizedPlayers.slice(0, requiredPlayers) : [],
//             });
//         }

//         let user = await findUserByEmailService(courriel);
//         let idUtilisateur;

//         if (user) {
//             if (!isRoleCompatible(user.Fonction, "COMMANDITAIRE")) {
//                 return res.status(409).json({
//                     message: "Cet email est déjà utilisé avec un autre type de compte",
//                 });
//             }

//             if (!user.Password) {
//                 const hashedPassword = await bcrypt.hash(String(password), 10);
//                 await updateUserPasswordByIdService(user.IdUtilisateur, hashedPassword);
//             }
//             idUtilisateur = user.IdUtilisateur;
//         } else {
//             const hashedPassword = await bcrypt.hash(String(password), 10);
//             idUtilisateur = await createUtilisateurService({
//                 nom: normalizeTrimmed(nom),
//                 prenom: normalizeTrimmed(prenom),
//                 courriel: normalizeTrimmed(courriel),
//                 telephone: normalizeTrimmed(telephone),
//                 adresse: normalizeTrimmed(adresse),
//                 dateNaissance,
//                 password: hashedPassword,
//                 titre: normalizeTrimmed(titre),
//                 fonction: "COMMANDITAIRE",
//             });
//         }

//         const existingInscription = await findInscriptionByUserAndTournoiService(idUtilisateur, idTournoi);
//         if (existingInscription) {
//             return res.status(409).json({ message: "Utilisateur déjà inscrit à ce tournoi" });
//         }

//         let commanditaire = await findCommanditaireByUserService(idUtilisateur);
//         if (!commanditaire) {
//             const idCommanditaire = await createCommanditaireService({
//                 idUtilisateur,
//                 numeroEntreprise: normalizeTrimmed(numeroEntreprise),
//                 nomEntreprise: normalizeTrimmed(nomEntreprise),
//             });
//             commanditaire = { IdCommanditaire: idCommanditaire };
//         }

//         const idInscription = await createInscriptionService({
//             idUtilisateur,
//             idTournoi,
//             idEquipe: null,
//         });

//         for (const selection of preparedSelections) {
//             const config = selection.config;

//             const idCommandite = await createCommanditeService({
//                 idCommanditaire: commanditaire.IdCommanditaire,
//                 idInscription,
//                 idTournoiCommanditeConfig: config.IdTournoiCommanditeConfig,
//                 nom: config.NomCommandite,
//                 typeCommandite: config.TypeCommandite,
//                 quantitePlaces: config.QuantitePlaces,
//                 quantiteEquipes: config.QuantiteEquipes,
//                 montant: config.Montant,
//             });
			
// 			for (const invite of selection.config.Invitations) {
// 				 const idCommanditePlace = await createCommanditePlaceService({
// 					idCommandite,
// 					prenom: normalizeTrimmed(invite.prenom),
// 					nom: normalizeTrimmed(invite.nom),
// 					telephone: normalizeTrimmed(invite.telephone),
// 					courrielProfessionnel: normalizeTrimmed(invite.courrielProfessionnel),
// 				});
// 				 await createParticipantService({
// 					idUtilisateur: null,
// 					idParticipantCommandite: null,
// 					idParticipantCommanditePlace: idCommanditePlace,
// 				});
// 			}

//             // IMPORTANT: ordre conforme à ton schéma
//             // 1) ParticipantsCommandites
//             // 2) Participants (IdParticipantCommandite)
//             for (const joueur of selection.playersToCreate) {
//                 const idParticipantCommandite = await createParticipantCommanditeService({
//                     nom: joueur.nom,
//                     prenom: joueur.prenom,
//                     telephone: joueur.telephone || null,
//                     courriel: joueur.courrielProfessionnel,
//                     idCommandite,
//                 });

//                 await createParticipantService({
//                     idUtilisateur: null,
//                     idParticipantCommandite,
//                     idParticipantCommanditePlace: null,
//                 });
//             }
//         }

//         return res.status(201).json({
//             message: "Inscription commanditaire enregistrée",
//             idInscription,
//             idCommanditaire: commanditaire.IdCommanditaire,
//         });
//     } catch (error) {
//         const isDuplicate = error?.code === "ER_DUP_ENTRY";
//         return res.status(isDuplicate ? 409 : 500).json({
//             message: isDuplicate
//                 ? "Doublon détecté (email déjà utilisé pour un participant commandité ou inscription existante)"
//                 : "Erreur serveur",
//             error: error.message,
//         });
//     }
// }

export async function inscrireCommanditaire(req, res) {
    try {
        const {
            nom,
            prenom,
            courriel,
            telephone,
            adresse,
            dateNaissance,
            titre,
            numeroEntreprise,
            nomEntreprise,
            idTournoi,
            commandites,
            password,
        } = req.body;

        // 1) Validation de base
        if (!nom || !prenom || !courriel || !idTournoi || !nomEntreprise) {
            return res.status(400).json({
                message: "Nom, prénom, courriel, entreprise et tournoi sont requis",
            });
        }

        if (!password || String(password).length < 5) {
            return res.status(400).json({
                message: "Mot de passe requis (minimum 5 caractères)",
            });
        }

        if (!Array.isArray(commandites) || commandites.length === 0) {
            return res.status(400).json({
                message: "Au moins un type de commandite est requis",
            });
        }

        const tournoi = await getTournoiByIdService(Number(idTournoi));
        if (!tournoi || !tournoi.InscriptionEstOuverte) {
            return res.status(400).json({ message: "Tournoi invalide ou fermé" });
        }

        // 2) Validation des sélections (config unique)
        const selectedConfigIds = commandites.map((s) => Number(s.idTournoiCommanditeConfig));
        if (selectedConfigIds.some((id) => !Number.isInteger(id) || id <= 0)) {
            return res.status(400).json({ message: "Sélection de commandite invalide" });
        }

        if (new Set(selectedConfigIds).size !== selectedConfigIds.length) {
            return res.status(400).json({
                message: "Une configuration de commandite ne peut être sélectionnée qu'une seule fois",
            });
        }

        // 3) Préparation / validation des joueurs
        const preparedSelections = [];

        for (const selection of commandites) {
            const configId = Number(selection.idTournoiCommanditeConfig);
            const config = await getTournoiCommanditeConfigByIdService(configId);

            if (!config || Number(config.IdTournoi) !== Number(idTournoi)) {
                return res.status(400).json({
                    message: "Type de commandite invalide pour ce tournoi",
                });
            }

            // Capacité commandite
            const used = await countCommanditeUsageByConfigService(config.IdTournoiCommanditeConfig);
			const maxAccepted = Number(config.NombreAcceptes || 0);
			if (maxAccepted > 0 && Number(used) >= maxAccepted) {
                return res.status(400).json({
                    message: `Capacité atteinte pour la commandite ${config.NomCommandite}`,
                });
            }

            const rawPlayers = Array.isArray(selection.joueurs) ? selection.joueurs : [];
            const normalizedPlayers = rawPlayers
                .map((j) => ({
                    prenom: normalizeTrimmed(j.prenom),
                    nom: normalizeTrimmed(j.nom),
                    telephone: normalizeTrimmed(j.telephone),
                    courrielProfessionnel: normalizeTrimmed(j.courrielProfessionnel),
                }))
                .filter((j) => j.prenom || j.nom || j.telephone || j.courrielProfessionnel);

            const nomEquipeSelection = normalizeTrimmed(selection.nomEquipe);
            const idEquipeCibleSelection = Number(selection.idEquipeCible || 0);

            // Validation selon type
            if (config.TypeCommandite === "EQUIPES") {
				const requiredPlayers = 4;

				if (!nomEquipeSelection) {
					return res.status(400).json({
						message: `Le nom d'équipe est requis pour la commandite ${config.NomCommandite}`,
					});
				}

                if (normalizedPlayers.length < requiredPlayers) {
                    return res.status(400).json({
                        message: `La commandite ${config.NomCommandite} requiert ${requiredPlayers} joueur(s)`,
                    });
                }

                const missing = normalizedPlayers.slice(0, requiredPlayers).some(
                    (j) => !j.prenom || !j.nom || !j.telephone || !j.courrielProfessionnel
                );

                if (missing) {
                    return res.status(400).json({
                        message: `Informations incomplètes pour les joueurs de ${config.NomCommandite}`,
                    });
                }

                preparedSelections.push({
                    config,
					nomEquipe: nomEquipeSelection,
                    playersToCreate: normalizedPlayers.slice(0, requiredPlayers),
                });
                continue;
            }

            if (config.TypeCommandite === "PLACES") {
				let idEquipeCible = null;

				if (idEquipeCibleSelection > 0) {
					const equipeCible = await findEquipeByIdAndTournoiService({
						idEquipe: idEquipeCibleSelection,
						idTournoi: Number(idTournoi),
					});

					if (!equipeCible) {
						return res.status(400).json({
							message: `Équipe cible invalide pour ${config.NomCommandite}`,
						});
					}

					const members = await countMembersInEquipeService(idEquipeCibleSelection);
					if (members + normalizedPlayers.length > 4) {
						return res.status(400).json({
							message: `L'équipe cible n'a pas assez de places (${config.NomCommandite})`,
						});
					}

					idEquipeCible = idEquipeCibleSelection;
				}

                // Le front peut envoyer 0 invité (ex: >=10 places)
                const missing = normalizedPlayers.some(
                    (j) => !j.prenom || !j.nom || !j.telephone || !j.courrielProfessionnel
                );

                if (missing) {
                    return res.status(400).json({
                        message: `Informations incomplètes pour les invités de ${config.NomCommandite}`,
                    });
                }

                preparedSelections.push({
                    config,
					idEquipeCible,
                    playersToCreate: normalizedPlayers,
                });
                continue;
            }

            // MONETAIRE
            preparedSelections.push({
                config,
                playersToCreate: [],
            });
        }

        // 4) Utilisateur commanditaire (réutiliser ou créer)
        let user = await findUserByEmailService(normalizeTrimmed(courriel));
        let idUtilisateur;

        if (user) {
            if (!isRoleCompatible(user.Fonction, "COMMANDITAIRE")) {
                return res.status(409).json({
                    message: "Cet email est déjà utilisé avec un autre type de compte",
                });
            }

            if (!user.Password) {
                const hashedPassword = await bcrypt.hash(String(password), 10);
                await updateUserPasswordByIdService(user.IdUtilisateur, hashedPassword);
            }

            idUtilisateur = user.IdUtilisateur;
        } else {
            const hashedPassword = await bcrypt.hash(String(password), 10);

            idUtilisateur = await createUtilisateurService({
                nom: normalizeTrimmed(nom),
                prenom: normalizeTrimmed(prenom),
                courriel: normalizeTrimmed(courriel),
                telephone: normalizeTrimmed(telephone),
                adresse: normalizeTrimmed(adresse),
                dateNaissance,
                password: hashedPassword,
                titre: normalizeTrimmed(titre),
                fonction: "COMMANDITAIRE",
            });
        }

        // 5) Empêcher double inscription tournoi
        const existingInscription = await findInscriptionByUserAndTournoiService(
            idUtilisateur,
            Number(idTournoi)
        );
        if (existingInscription) {
            return res.status(409).json({ message: "Utilisateur déjà inscrit à ce tournoi" });
        }

        // 6) Profil commanditaire
        let commanditaire = await findCommanditaireByUserService(idUtilisateur);
        if (!commanditaire) {
            const idCommanditaire = await createCommanditaireService({
                idUtilisateur,
                numeroEntreprise: normalizeTrimmed(numeroEntreprise),
                nomEntreprise: normalizeTrimmed(nomEntreprise),
            });
            commanditaire = { IdCommanditaire: idCommanditaire };
        }

        // 7) Inscription tournoi
        const idInscription = await createInscriptionService({
            idUtilisateur,
            idTournoi: Number(idTournoi),
            idEquipe: null,
        });

        // 8) Création commandites + participants selon type
        for (const selection of preparedSelections) {
			const { config, playersToCreate } = selection;

			const idCommandite = await createCommanditeService({
				idCommanditaire: commanditaire.IdCommanditaire,
				idInscription,
				idTournoiCommanditeConfig: config.IdTournoiCommanditeConfig,
				nom: config.NomCommandite,
				typeCommandite: config.TypeCommandite,
				quantitePlaces: config.QuantitePlaces,
				quantiteEquipes: config.QuantiteEquipes,
				montant: config.Montant,
			});

            // MONETAIRE
            if (config.TypeCommandite === "MONETAIRE") {
                await createCommanditeMonetaireService({
					IdCommandite: idCommandite,
                    montant: config.Montant,
                });
                continue;
            }

            // EQUIPES -> ParticipantsCommandites puis Participants
            if (config.TypeCommandite === "EQUIPES") {
				const equipeCommandite = await createEquipeService({
					nomEquipe: selection.nomEquipe,
					idTournoi: Number(idTournoi),
					idCommandite,
				});

                for (const joueur of playersToCreate) {
                    const idParticipantCommandite = await createParticipantCommanditeService({
                        nom: joueur.nom,
                        prenom: joueur.prenom,
                        telephone: joueur.telephone || null,
						courrielProfessionnel: joueur.courrielProfessionnel,
                        idCommandite,
                    });

                    await createParticipantService({
                        idUtilisateur: null,
                        idParticipantCommandite,
						idCommanditePlace: null,
						idEquipe: equipeCommandite?.IdEquipe || null,
                    });
                }
            }

            // PLACES -> CommanditePlace puis Participants
            if (config.TypeCommandite === "PLACES") {
                for (const invite of playersToCreate) {
                    const idCommanditePlace = await createCommanditePlaceService({
						IdCommandite: idCommandite,
						prenomInvite: invite.prenom,
						nomInvite: invite.nom,
						telephoneInvite: invite.telephone || null,
						courrielProfessionnelInvite: invite.courrielProfessionnel,
                    });

                    await createParticipantService({
                        idUtilisateur: null,
                        idParticipantCommandite: null,
						idCommanditePlace: idCommanditePlace,
						idEquipe: selection.idEquipeCible || null,
                    });
                }
            }
        }

        return res.status(201).json({
            message: "Inscription commanditaire enregistrée",
            idInscription,
            idCommanditaire: commanditaire.IdCommanditaire,
        });
    } catch (error) {
        const isDuplicate = error?.code === "ER_DUP_ENTRY";
        return res.status(isDuplicate ? 409 : 500).json({
            message: isDuplicate
                ? "Doublon détecté (courriel déjà utilisé ou inscription existante)"
                : "Erreur serveur",
            error: error.message,
        });
    }
}
