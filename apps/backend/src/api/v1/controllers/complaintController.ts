import type { Request, Response, NextFunction } from "express";

import {
  complaintService,
} from "../services/complaintService";

import type {
  CreateComplaint,
  ArchiveComplaint,
  SaveComplaintDraft,
} from "../validations/complaintSchema";

export const complaintController = {

  // GET the authenticated user's saved drafts.
  async getDrafts(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const drafts = await complaintService.getDrafts(res.locals.appUser.id);
      res.status(200).json(drafts);
    } catch (error) {
      next(error);
    }
  },

  // POST a new draft owned by the authenticated user.
  async createDraft(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await complaintService.createDraft(
        res.locals.appUser.id,
        res.locals.validatedData as SaveComplaintDraft
      );
      if (result.kind === "invalidRoute") {
        res.status(400).json({ message: "Selected bus route does not exist." });
        return;
      }
      res.status(201).json(result.draft);
    } catch (error) {
      next(error);
    }
  },

  // PUT changes to an existing draft.
  async updateDraft(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await complaintService.updateDraft(
        Number(req.params.id),
        res.locals.appUser.id,
        res.locals.validatedData as SaveComplaintDraft
      );
      if (result.kind === "invalidRoute") {
        res.status(400).json({ message: "Selected bus route does not exist." });
        return;
      }
      if (result.kind === "notFound") {
        res.status(404).json({ message: "Draft not found." });
        return;
      }
      res.status(200).json(result.draft);
    } catch (error) {
      next(error);
    }
  },

  // DELETE a draft belonging to the authenticated user.
  async removeDraft(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const removed = await complaintService.removeDraft(
        Number(req.params.id), res.locals.appUser.id
      );
      if (!removed) {
        res.status(404).json({ message: "Draft not found." });
        return;
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },

  // POST a saved draft as a real complaint.
  async submitDraft(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await complaintService.submitDraft(
        Number(req.params.id), res.locals.appUser.id
      );
      if (result.kind === "notFound") {
        res.status(404).json({ message: "Draft not found." });
        return;
      }
      if (result.kind === "incomplete") {
        res.status(400).json({ message: "Select a route and complete the title and description before submitting." });
        return;
      }
      if (result.kind === "changed") {
        res.status(409).json({ message: "The draft has changed. Refresh and try again." });
        return;
      }
      res.status(201).json(result.complaint);
    } catch (error) {
      next(error);
    }
  },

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
