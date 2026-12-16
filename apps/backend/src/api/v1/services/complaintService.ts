import prisma from "../../../config/prisma";

import {
  createComplaintSchema,
  type CreateComplaint,
  type SaveComplaintDraft,
} from "../validations/complaintSchema";

// Include the route's number and name so the front-end can show it as text.
const withRoute = {
  route: {
    select: {
      routeNumber: true,
      routeName: true,
    },
  },
} as const;

// Turns the nested route into the "D10 - Panet" label the front-end displays.
function toResponse<
  T extends { route: { routeNumber: string; routeName: string } }
>(complaint: T) {
  const { route, ...rest } = complaint;

  return {
    ...rest,
    route: `${route.routeNumber} - ${route.routeName}`,
  };
}

// Checks that a chosen bus route exists (a draft may have no route yet).
async function routeExists(routeId: number | null | undefined) {
  if (routeId === null || routeId === undefined) {
    return true;
  }

  const route = await prisma.busRoute.findUnique({
    where: { id: routeId },
  });

  return route !== null;
}

export const complaintService = {

  // Drafts belong to the application user derived from the Clerk session.
  async getDrafts(userId: number) {
    return prisma.complaintDraft.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  },

  async createDraft(userId: number, data: SaveComplaintDraft) {
    if (!(await routeExists(data.routeId))) {
      return { kind: "invalidRoute" } as const;
    }

    const draft = await prisma.complaintDraft.create({
      data: {
        userId,
        routeId: data.routeId ?? null,
        title: data.title,
        description: data.description,
      },
    });

    return { kind: "saved", draft } as const;
  },

  async updateDraft(draftId: number, userId: number, data: SaveComplaintDraft) {
    if (!(await routeExists(data.routeId))) {
      return { kind: "invalidRoute" } as const;
    }

    return prisma.$transaction(async (tx) => {
      const result = await tx.complaintDraft.updateMany({
        where: { id: draftId, userId },
        data: {
          routeId: data.routeId ?? null,
          title: data.title,
          description: data.description,
        },
      });

      if (result.count === 0) {
        return { kind: "notFound" } as const;
      }

      const draft = await tx.complaintDraft.findFirst({
        where: { id: draftId, userId },
      });

      if (!draft) {
        return { kind: "notFound" } as const;
      }

      return { kind: "saved", draft } as const;
    });
  },

  async removeDraft(draftId: number, userId: number) {
    const result = await prisma.complaintDraft.deleteMany({
      where: { id: draftId, userId },
    });
    return result.count > 0;
  },

  // Submitting converts the draft into a complaint in one transaction.
  async submitDraft(draftId: number, userId: number) {
    return prisma.$transaction(async (tx) => {
      const draft = await tx.complaintDraft.findFirst({
        where: { id: draftId, userId },
      });

      if (!draft) {
        return { kind: "notFound" } as const;
      }

      const result = createComplaintSchema.safeParse({
        userId,
        routeId: draft.routeId,
        title: draft.title,
        description: draft.description,
      });

      if (!result.success) {
        return { kind: "incomplete" } as const;
      }

      // Only one concurrent submission can consume the same draft.
      const removed = await tx.complaintDraft.deleteMany({
        where: { id: draftId, userId, updatedAt: draft.updatedAt },
      });

      if (removed.count === 0) {
        return { kind: "changed" } as const;
      }

      const complaint = await tx.complaint.create({
        data: { ...result.data, status: "Submitted" },
        include: withRoute,
      });

      return { kind: "submitted", complaint: toResponse(complaint) } as const;
    });
  },

  // Retrieve all complaints for administrators.
  async getAllForAdmin() {
    const complaints = await prisma.complaint.findMany({
      include: withRoute,
      orderBy: { complaintId: "desc" },
    });

    return complaints.map(toResponse);
  },

  // Retrieving the complaints owned by a user.
  async getForUser(userId: number) {
    const complaints = await prisma.complaint.findMany({
      where: { userId },
      include: withRoute,
      orderBy: { complaintId: "asc" },
    });

    return complaints.map(toResponse);
  },

  // Creates a complaint. Returns null if the bus route does not exist.
  async create(data: CreateComplaint) {
    const route = await prisma.busRoute.findUnique({
      where: { id: data.routeId },
    });

    if (!route) {
      return null;
    }

    const complaint = await prisma.complaint.create({
      data: {
        userId: data.userId,
        routeId: data.routeId,
        title: data.title,
        description: data.description,
        status: "Submitted",
      },
      include: withRoute,
    });

    return toResponse(complaint);
  },

  // Archiving or restoring a complaint.
  // Returns null if the complaint does not exist for the user.
  async setArchived(
    complaintId: number,
    userId: number,
    archived: boolean
  ) {
    const existing = await prisma.complaint.findFirst({
      where: { complaintId, userId },
    });

    if (!existing) {
      return null;
    }

    const complaint = await prisma.complaint.update({
      where: { complaintId },
      data: { archived },
      include: withRoute,
    });

    return toResponse(complaint);
  },

  // Deleting/Cancelling a complaint owned by the user.
  // Returns false if nothing was deleted.
  async remove(complaintId: number, userId: number) {
    const result = await prisma.complaint.deleteMany({
      where: { complaintId, userId },
    });

    return result.count > 0;
  },
};
