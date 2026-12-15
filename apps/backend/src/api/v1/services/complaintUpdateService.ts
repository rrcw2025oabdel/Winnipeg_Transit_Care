import prisma from "../../../config/prisma";
import type { Prisma } from "@prisma/client";

import type {
  CreateComplaintUpdate,
} from "../validations/complaintUpdateSchema";

export const complaintUpdateService = {

  // Retrieve updates for complaints owned by a user.
  async getForUser(userId: number) {
    return prisma.complaintUpdate.findMany({
      where: {
        complaint: {
          userId,
        },
      },
      orderBy: {
        id: "desc",
      },
    });
  },

  // Retrieve feedback submitted by an administrator.
  async getForAdmin(adminId: number) {
    return prisma.complaintUpdate.findMany({
      where: {
        adminId,
      },
      orderBy: {
        id: "desc",
      },
    });
  },

  // Create feedback and update complaint status.
  async create(
    data: CreateComplaintUpdate,
    adminId: number
  ) {
    return prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {

        const complaint = await tx.complaint.findUnique({
          where: {
            complaintId: data.complaintId,
          },
        });

        if (!complaint) {
          return null;
        }

        await tx.complaint.update({
          where: {
            complaintId: data.complaintId,
          },
          data: {
            status: data.status,
          },
        });

        return tx.complaintUpdate.create({
          data: {
            complaintId: data.complaintId,
            adminId,
            status: data.status,
            adminNote: data.adminNote,
          },
        });
      }
    );
  },
};