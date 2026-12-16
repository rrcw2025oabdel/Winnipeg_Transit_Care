import type { Request, Response } from "express";

import {
  complaintService,
} from "../services/complaintService";

import type {
  CreateComplaint,
  ArchiveComplaint,
  SaveComplaintDraft,
} from "../validations/complaintSchema";

export const complaintController = {

  // GET all complaints for administrators.
  async getAllForAdmin(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const complaints =
        await complaintService.getAllForAdmin();

      res.status(200).json(complaints);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to retrieve complaints.",
      });
    }
  },

  // GET complaints for the authenticated user.
  async getForUser(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = res.locals.appUser.id;

      const complaints =
        await complaintService.getForUser(userId);

      res.status(200).json(complaints);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to retrieve complaints.",
      });
    }
  },

  // POST a new complaint.
  async create(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const data =
        res.locals.validatedData as CreateComplaint;

      const userId = res.locals.appUser.id;

      const complaint =
        await complaintService.create({
          ...data,
          userId,
        });

      if (!complaint) {
        res.status(400).json({
          message: "Selected bus route does not exist.",
        });
        return;
      }

      res.status(201).json(complaint);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to create complaint.",
      });
    }
  },

  // PATCH a complaint to archive or restore it.
  async setArchived(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const complaintId = Number(req.params.id);

      const { archived } =
        res.locals.validatedData as ArchiveComplaint;

      const userId = res.locals.appUser.id;

      const complaint =
        await complaintService.setArchived(
          complaintId,
          userId,
          archived
        );

      if (!complaint) {
        res.status(404).json({
          message: "Complaint not found.",
        });
        return;
      }

      res.status(200).json(complaint);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to update complaint.",
      });
    }
  },

  // DELETE a complaint owned by the authenticated user.
  async remove(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const complaintId = Number(req.params.id);

      const userId = res.locals.appUser.id;

      const removed =
        await complaintService.remove(
          complaintId,
          userId
        );

      if (!removed) {
        res.status(404).json({
          message: "Complaint not found.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to delete complaint.",
      });
    }
  },
};
