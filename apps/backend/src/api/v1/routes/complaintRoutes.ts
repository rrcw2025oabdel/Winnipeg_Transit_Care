import { Router } from "express";

import {
  complaintController,
} from "../controllers/complaintController";

import {
  createComplaintSchema,
  archiveComplaintSchema,
  complaintQuerySchema,
  complaintParamsSchema,
  saveComplaintDraftSchema,
  draftParamsSchema,
} from "../validations/complaintSchema";

import { requireAdmin } from "../middleware/requireAdmin";
import { requireAppUser } from "../middleware/requireAppUser";
import { validateRequest } from "../validate";

const router = Router();

// All complaint endpoints require authentication.
router.use(requireAppUser);

// Drafts must be registered before the general complaint ID routes.
router.get("/drafts", complaintController.getDrafts);

router.post(
  "/drafts",
  validateRequest(saveComplaintDraftSchema),
  complaintController.createDraft
);

router.put(
  "/drafts/:id",
  validateRequest(draftParamsSchema, "params"),
  validateRequest(saveComplaintDraftSchema),
  complaintController.updateDraft
);

router.delete(
  "/drafts/:id",
  validateRequest(draftParamsSchema, "params"),
  complaintController.removeDraft
);

router.post(
  "/drafts/:id/submit",
  validateRequest(draftParamsSchema, "params"),
  complaintController.submitDraft
);

// Retrieve all complaints for administrators.
router.get(
  "/admin",
  requireAdmin,
  complaintController.getAllForAdmin
);

// Retrieve complaints owned by the authenticated user.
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