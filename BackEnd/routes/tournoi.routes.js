/**
 * MODULE: BackEnd/routes/tournoi.routes.js
 * Rôle: Déclare les routes HTTP et branche les middlewares d'accès/autorisation.
 */
import express from "express";
import {
	createTournoiCommandite,
	deleteTournoiCommandite,
	getTournois,
	patchTournoi,
	postTournoi,
	listTournoiCommandites,
	removeTournoi,
	updateTournoiCommandite,
} from "../controllers/tournoi.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/:idTournoi/commandites", listTournoiCommandites);

router.use(requireAuth, requireAdmin);
router.get("/", getTournois);
router.post("/", postTournoi);
router.patch("/:id", patchTournoi);
router.delete("/:id", removeTournoi);
router.post("/:idTournoi/commandites", createTournoiCommandite);
router.patch("/:idTournoi/commandites/:idConfig", updateTournoiCommandite);
router.delete("/:idTournoi/commandites/:idConfig", deleteTournoiCommandite);

export default router;
