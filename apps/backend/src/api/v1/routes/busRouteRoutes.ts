
import { Router } from "express";

import {
  busRouteController,
} from "../controllers/busRouteController";

import {
  busRouteIdParams,
} from "../validations/busRoutesSchema";

import { validateRequest } from "../validate";
import { requireAppUser } from "../middleware/requireAppUser";
import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

// Public: GET all bus routes.
router.get("/", busRouteController.getAll);

// Public: GET a bus route by ID.
router.get(
  "/:id",
  validateRequest(busRouteIdParams, "params"),
  busRouteController.getById
);

// Administrative modifications are temporarily disabled.
router.post("/", requireAppUser, requireAdmin, (_req, res) => {
  res.status(403).json({
    message: "Administrator access required.",
  });
});

router.put("/:id", requireAppUser, requireAdmin, (_req, res) => {
  res.status(403).json({
    message: "Administrator access required.",
  });
});

router.delete("/:id", requireAppUser, requireAdmin, (_req, res) => {
  res.status(403).json({
    message: "Administrator access required.",
  });
});

export default router;
