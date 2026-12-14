
import { Router } from "express";

import {
  complaintController,
} from "../controllers/complaintController";

import {
  createComplaintSchema,
  archiveComplaintSchema,
  complaintQuerySchema,
  complaintParamsSchema,
} from "../validations/complaintSchema";

import { validateRequest } from "../validate";
import { requireAppUser } from "../middleware/requireAppUser";

const router = Router();

// All complaint endpoints require authentication.
router.use(requireAppUser);

// Retrieve complaints.
router.get(
  "/",
  validateRequest(complaintQuerySchema, "query"),
  complaintController.getForUser
);

// Create a complaint.
router.post(
  "/",
  validateRequest(createComplaintSchema),
  complaintController.create
);

// Archive or restore a complaint.
router.patch(
  "/:id",
  validateRequest(complaintParamsSchema, "params"),
  validateRequest(archiveComplaintSchema),
  complaintController.setArchived
);

// Cancel a complaint.
router.delete(
  "/:id",
  validateRequest(complaintParamsSchema, "params"),
  validateRequest(complaintQuerySchema, "query"),
  complaintController.remove
);

export default router;
