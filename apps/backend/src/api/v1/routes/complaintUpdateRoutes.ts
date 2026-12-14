
import { Router } from "express";

import {
  complaintUpdateController,
} from "../controllers/complaintUpdateController";

import {
  complaintUpdateQuerySchema,
} from "../validations/complaintUpdateSchema";

import { validateRequest } from "../validate";
import { requireAppUser } from "../middleware/requireAppUser";

const router = Router();

// All complaint update endpoints require authentication.
router.use(requireAppUser);

// Retrieve complaint updates for the authenticated user.
router.get(
  "/",
  validateRequest(complaintUpdateQuerySchema, "query"),
  complaintUpdateController.getForUser
);

// Creating complaint updates is restricted to administrators.
router.post("/", (_req, res) => {
  res.status(403).json({
    message: "Administrator access required.",
  });
});

export default router;
