
import prisma from "../../../config/prisma";

export const userService = {
  async findOrCreate(clerkId: string) {
    return prisma.user.upsert({
      where: {
        clerkId,
      },
      update: {},
      create: {
        clerkId,
      },
    });
  },
};
