import type { Request, Response } from "express";

import {
  complaintUpdateService,
} from "../services/complaintUpdateService";

import type {
  CreateComplaintUpdate,
} from "../validations/complaintUpdateSchema";

export const complaintUpdateController = {

  // GET updates for the authenticated user's complaints.
  async getForUser(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = res.locals.appUser.id;

      const updates =
        await complaintUpdateService.getForUser(userId);

      res.status(200).json(updates);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to retrieve complaint updates.",
      });
    }
  },

  // GET feedback submitted by the authenticated admin.
  async getForAdmin(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const adminId = res.locals.appUser.id;

      const updates =
        await complaintUpdateService.getForAdmin(adminId);

      res.status(200).json(updates);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to retrieve administrator feedback.",
      });
    }
  },

  // POST administrator feedback.
  async create(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const data =
        res.locals.validatedData as CreateComplaintUpdate;

      const adminId = res.locals.appUser.id;

      const update =
        await complaintUpdateService.create(
          data,
          adminId
        );

      if (!update) {
        res.status(404).json({
          message: "Complaint not found.",
        });
        return;
      }

      res.status(201).json(update);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to create complaint update.",
      });
    }
  },
};