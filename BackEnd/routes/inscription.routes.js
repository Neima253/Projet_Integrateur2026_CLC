/**
 * MODULE: BackEnd/routes/inscription.routes.js
 * Rôle: Déclare les routes HTTP et branche les middlewares d'accès/autorisation.
 */
import express from "express";
import {
	deleteInscriptionAdmin,
	getMyCommandites,
	getMyUserSpace,
	inscrireCommanditaire,
	inscrireEmploye,
	listAllCommanditairesAdmin,
	listInscriptionsAdmin,
	listOpenTournois,
	updateMyCommanditePlayer,
	updateMyUserProfile,
} from "../controllers/inscription.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/tournois-ouverts", listOpenTournois);
router.get("/admin", requireAuth, requireAdmin, listInscriptionsAdmin);
router.get("/admin/commanditaires-complets", requireAuth, requireAdmin, listAllCommanditairesAdmin);
router.delete("/admin/:idInscription", requireAuth, requireAdmin, deleteInscriptionAdmin);
router.get("/me", requireAuth, getMyUserSpace);
router.patch("/me/profile", requireAuth, updateMyUserProfile);
router.get("/me/commandites", requireAuth, getMyCommandites);
router.patch("/me/commandites/joueurs/:idJoueurCommandite", requireAuth, updateMyCommanditePlayer);
router.post("/employe", inscrireEmploye);
router.post("/commanditaire", inscrireCommanditaire);

export default router;
