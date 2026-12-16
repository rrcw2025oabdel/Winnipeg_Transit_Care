import express from "express";
import { getAuth } from "@clerk/express";
import prisma from "../../../config/prisma";

const router = express.Router();

// GET /api/v1/favourites -> this user's favourite route ids
router.get("/", async (req, res, next) => {
    try {
        const { userId } = getAuth(req);
        if (!userId) {
            res.status(401).json({ message: "Authentication required" });
            return;
        }
        const fave = await prisma.favourite.findMany({
            where: { userId },
            select: { routeId: true },
        });
        res.json(fave.map((f) => f.routeId));
    } catch (error) {
        next(error);
    }
});

// POST /api/v1/favourites/:routeId
router.post("/:routeId", async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const routeId = Number(req.params.routeId);
    if (!Number.isInteger(routeId) || routeId <= 0) {
      res.status(400).json({ message: "Invalid route id" });
      return;
    }

    const route = await prisma.busRoute.findUnique({ where: { id: routeId } });
    if (!route) {
      res.status(404).json({ message: "Bus route not found." });
      return;
    }

    await prisma.favourite.upsert({
      where: { userId_routeId: { userId, routeId } },
      update: {},
      create: { userId, routeId },
    });
    res.status(201).json({ ok: true });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/favourites/:routeId
router.delete("/:routeId", async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const routeId = Number(req.params.routeId);
    if (!Number.isInteger(routeId) || routeId <= 0) {
      res.status(400).json({ message: "Invalid route id" });
      return;
    }

    await prisma.favourite.deleteMany({
      where: { userId, routeId },
    });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;