
import prisma from "../../../config/prisma";

import type {
  CreateComplaint,
  SaveComplaintDraft,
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

  // For Drafting Unfinished Complaints

  // Retrieving the drafts owned by a user, most recently saved first.
  async getDraftsForUser(userId: number) {
    return prisma.complaintDraft.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  },

  // Creating a draft.
  async createDraft(userId: number, data: SaveComplaintDraft) {
    if (!(await routeExists(data.routeId))) {
      return { status: "bad_route" } as const;
    }

    const draft = await prisma.complaintDraft.create({
      data: {
        userId,
        routeId: data.routeId ?? null,
        title: data.title,
        description: data.description,
      },
    });

    return { status: "ok", draft } as const;
  },

  // Updating a draft owned by the user.
  async updateDraft(
    draftId: number,
    userId: number,
    data: SaveComplaintDraft
  ) {
    const existing = await prisma.complaintDraft.findFirst({
      where: { id: draftId, userId },
    });

    if (!existing) {
      return { status: "not_found" } as const;
    }

    if (!(await routeExists(data.routeId))) {
      return { status: "bad_route" } as const;
    }

    const draft = await prisma.complaintDraft.update({
      where: { id: draftId },
      data: {
        routeId: data.routeId ?? null,
        title: data.title,
        description: data.description,
      },
    });

    return { status: "ok", draft } as const;
  },

  // Turning a finished draft into a complaint.
  // The complaint is created and the draft deleted in one transaction.
  async submitDraft(draftId: number, userId: number) {
    const draft = await prisma.complaintDraft.findFirst({
      where: { id: draftId, userId },
    });

    if (!draft) {
      return { status: "not_found" } as const;
    }

    if (
      draft.routeId === null ||
      !draft.title.trim() ||
      !draft.description.trim()
    ) {
      return { status: "incomplete" } as const;
    }

    const [complaint] = await prisma.$transaction([
      prisma.complaint.create({
        data: {
          userId,
          routeId: draft.routeId,
          title: draft.title.trim(),
          description: draft.description.trim(),
          status: "Submitted",
        },
        include: withRoute,
      }),
      prisma.complaintDraft.delete({
        where: { id: draftId },
      }),
    ]);

    return {
      status: "ok",
      complaint: toResponse(complaint),
    } as const;
  },

  // Discarding a draft owned by the user.
  // Returns false if nothing was deleted.
  async removeDraft(draftId: number, userId: number) {
    const result = await prisma.complaintDraft.deleteMany({
      where: { id: draftId, userId },
    });

    return result.count > 0;
  },
};
