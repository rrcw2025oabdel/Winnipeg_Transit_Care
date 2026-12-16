
import { Router } from "express";

import {
  busRouteController,
} from "../controllers/busRouteController";

import {
  busRouteIdParams,
  busRouteBody,
  busRouteUpdateBody,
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

// Only authenticated administrators can modify routes.
router.post(
  "/",
  requireAppUser,
  requireAdmin,
  validateRequest(busRouteBody),
  busRouteController.create
);

router.put(
  "/:id",
  requireAppUser,
  requireAdmin,
  validateRequest(busRouteIdParams, "params"),
  validateRequest(busRouteUpdateBody),
  busRouteController.update
);

router.delete(
  "/:id",
  requireAppUser,
  requireAdmin,
  validateRequest(busRouteIdParams, "params"),
  busRouteController.delete
);

export default router;
