/**
 * MODULE: BackEnd/routes/equipe.routes.js
 * Rôle: Déclare les routes HTTP et branche les middlewares d'accès/autorisation.
 */
import express from "express";
import {
	createEmptyEquipe,
	listAllEquipesAdmin,
	listEquipesTournoi,
	moveOrAddMemberEquipe,
	removeMemberEquipe,
	getAllNonAdminUsers,
	updateEquipe,
	deleteEquipe,
	updateParticipantAdmin,
	deleteParticipantAdmin,
} from "../controllers/equipe.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/admin/completes", requireAuth, requireAdmin, listAllEquipesAdmin);
// router.get("/tournois/:idTournoi", requireAuth, requireAdmin, listEquipesTournoi);
router.get("/tournois/:idTournoi", listEquipesTournoi);
router.post("/tournois/:idTournoi/empty", requireAuth, requireAdmin, createEmptyEquipe);
router.patch("/:idEquipe", requireAuth, requireAdmin, updateEquipe);
router.delete("/:idEquipe", requireAuth, requireAdmin, deleteEquipe);
router.post("/:idEquipe/members", requireAuth, requireAdmin, moveOrAddMemberEquipe);
router.delete("/:idEquipe/members/participant/:idParticipant", requireAuth, requireAdmin, removeMemberEquipe);
router.delete("/:idEquipe/members/:idUtilisateur", requireAuth, requireAdmin, removeMemberEquipe);
router.get("/users/allNonAdmin", requireAuth, requireAdmin, getAllNonAdminUsers);
router.patch("/participants/:idParticipant", requireAuth, requireAdmin, updateParticipantAdmin);
router.delete("/participants/:idParticipant", requireAuth, requireAdmin, deleteParticipantAdmin);

export default router;
