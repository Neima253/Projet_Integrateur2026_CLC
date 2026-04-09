/**
 * MODULE: BackEnd/routes/paiement.routes.js
 * Rôle: Déclare les routes HTTP et branche les middlewares d'accès/autorisation.
 */
import express from "express";
import { finaliserPaiementInscription, listPaiementsAdmin } from "../controllers/paiement.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/admin", requireAuth, requireAdmin, listPaiementsAdmin);
router.post("/finaliser", finaliserPaiementInscription);

export default router;
