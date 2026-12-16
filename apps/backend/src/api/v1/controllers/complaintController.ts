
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

  // For Drafting Unfinished Complaints
  
  // GET the drafts of the authenticated user.
  async getDrafts(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = res.locals.appUser.id;

      const drafts =
        await complaintService.getDraftsForUser(userId);

      res.status(200).json(drafts);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to retrieve drafts.",
      });
    }
  },

  // POST a new draft.
  async createDraft(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = res.locals.appUser.id;

      const data =
        res.locals.validatedData as SaveComplaintDraft;

      const result =
        await complaintService.createDraft(userId, data);

      if (result.status === "bad_route") {
        res.status(400).json({
          message: "Selected bus route does not exist.",
        });
        return;
      }

      res.status(201).json(result.draft);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to save draft.",
      });
    }
  },

  // PUT an existing draft (continue editing).
  // The ID comes from the URL (validated by the params middleware).
  async updateDraft(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const draftId = Number(req.params.id);

      const userId = res.locals.appUser.id;

      const data =
        res.locals.validatedData as SaveComplaintDraft;

      const result =
        await complaintService.updateDraft(
          draftId,
          userId,
          data
        );

      if (result.status === "not_found") {
        res.status(404).json({
          message: "Draft not found.",
        });
        return;
      }

      if (result.status === "bad_route") {
        res.status(400).json({
          message: "Selected bus route does not exist.",
        });
        return;
      }

      res.status(200).json(result.draft);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to save draft.",
      });
    }
  },

  // POST to submit a draft as a real complaint.
  async submitDraft(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const draftId = Number(req.params.id);

      const userId = res.locals.appUser.id;

      const result =
        await complaintService.submitDraft(draftId, userId);

      if (result.status === "not_found") {
        res.status(404).json({
          message: "Draft not found.",
        });
        return;
      }

      if (result.status === "incomplete") {
        res.status(400).json({
          message:
            "Choose a route and add a title and description before submitting.",
        });
        return;
      }

      res.status(201).json(result.complaint);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to submit draft.",
      });
    }
  },

  // DELETE (discard) a draft.
  async removeDraft(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const draftId = Number(req.params.id);

      const userId = res.locals.appUser.id;

      const removed =
        await complaintService.removeDraft(draftId, userId);

      if (!removed) {
        res.status(404).json({
          message: "Draft not found.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to discard draft.",
      });
    }
  },
};
