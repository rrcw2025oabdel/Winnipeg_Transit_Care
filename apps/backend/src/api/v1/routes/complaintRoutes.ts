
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

import { validateRequest } from "../validate";
import { requireAppUser } from "../middleware/requireAppUser";

const router = Router();

// All complaint endpoints require authentication.
router.use(requireAppUser);

// Draft routes. These are declared before the "/:id" routes so that
// "/drafts" is never mistaken for a complaint ID.
// validateRequest keeps only the last validated data, so a draft ID
// is validated first and then read from req.params in the controller.

// Retrieve the user's drafts.
router.get("/drafts", complaintController.getDrafts);

// Save a new draft.
router.post(
  "/drafts",
  validateRequest(saveComplaintDraftSchema),
  complaintController.createDraft
);

// Save changes to an existing draft.
router.put(
  "/drafts/:id",
  validateRequest(draftParamsSchema, "params"),
  validateRequest(saveComplaintDraftSchema),
  complaintController.updateDraft
);

// Submit a draft as a complaint.
router.post(
  "/drafts/:id/submit",
  validateRequest(draftParamsSchema, "params"),
  complaintController.submitDraft
);

// Discard a draft.
router.delete(
  "/drafts/:id",
  validateRequest(draftParamsSchema, "params"),
  complaintController.removeDraft
);

// Complaint routes.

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
