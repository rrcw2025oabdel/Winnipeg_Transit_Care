import { Router } from "express";

import {
  complaintUpdateController,
} from "../controllers/complaintUpdateController";

import {
  complaintUpdateQuerySchema,
  complaintUpdateSchema,
} from "../validations/complaintUpdateSchema";

import { validateRequest } from "../validate";
import { requireAppUser } from "../middleware/requireAppUser";
import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

// All complaint update endpoints require authentication.
router.use(requireAppUser);

// Retrieve feedback submitted by the authenticated admin.
router.get(
  "/admin/me",
  requireAdmin,
  complaintUpdateController.getForAdmin
);

// Retrieve updates for the authenticated user.
router.get(
  "/",
  validateRequest(complaintUpdateQuerySchema, "query"),
  complaintUpdateController.getForUser
);

// Create complaint updates as an administrator.
router.post(
  "/",
  requireAdmin,
  validateRequest(complaintUpdateSchema),
  complaintUpdateController.create
);

export default router;