/**
 * MODULE: BackEnd/routes/admin.routes.js
 * Rôle: Déclare les routes HTTP et branche les middlewares d'accès/autorisation.
 */
import express from "express";
import { createAdmin, getAdmins, removeAdmin } from "../controllers/admin.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get("/users", getAdmins);
router.post("/users", createAdmin);
router.delete("/users/:id", removeAdmin);

export default router;
