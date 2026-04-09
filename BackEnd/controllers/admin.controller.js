/**
 * MODULE: BackEnd/controllers/admin.controller.js
 * Rôle: Expose les endpoints HTTP et orchestre les validations, services et réponses API.
 */
import bcrypt from "bcrypt";
import {
  countAdmins,
  createAdminUser,
  deleteAdminUser,
  findUserByEmail,
  listAdmins,
} from "../Model/utilisateur.model.js";

/**
 * BLOC: getAdmins
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function getAdmins(req, res) {
  try {
    const admins = await listAdmins();
    return res.status(200).json(admins);
  } catch (error) {
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}

/**
 * BLOC: createAdmin
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function createAdmin(req, res) {
  try {
    const { nom, prenom, courriel, password, telephone, adresse } = req.body;

    if (!nom || !prenom || !courriel || !password) {
      return res.status(400).json({ message: "Nom, prénom, courriel et mot de passe requis" });
    }

    const existingUser = await findUserByEmail(courriel);
    if (existingUser) {
      return res.status(409).json({ message: "Un utilisateur existe déjà avec ce courriel" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await createAdminUser({
      nom,
      prenom,
      courriel,
      telephone,
      adresse,
      passwordHash,
    });

    return res.status(201).json({ message: "Administrateur créé", admin });
  } catch (error) {
    const isDuplicate = error?.code === "ER_DUP_ENTRY";
    return res.status(isDuplicate ? 409 : 500).json({
      message: isDuplicate ? "Courriel déjà utilisé" : "Erreur serveur",
      error: error.message,
    });
  }
}

/**
 * BLOC: removeAdmin
 * Rôle: Exécute une opération réservée à l'administration de la plateforme.
 */
export async function removeAdmin(req, res) {
  try {
    const idUtilisateur = Number(req.params.id);

    if (!Number.isInteger(idUtilisateur) || idUtilisateur <= 0) {
      return res.status(400).json({ message: "Identifiant invalide" });
    }

    if (req.user?.id === idUtilisateur) {
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte" });
    }

    const totalAdmins = await countAdmins();
    if (totalAdmins <= 1) {
      return res.status(400).json({ message: "Impossible de supprimer le dernier administrateur" });
    }

    const deleted = await deleteAdminUser(idUtilisateur);
    if (!deleted) {
      return res.status(404).json({ message: "Administrateur introuvable" });
    }

    return res.status(200).json({ message: "Administrateur supprimé" });
  } catch (error) {
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
