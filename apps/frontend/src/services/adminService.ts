import {
  adminRepository,
  type CreateAdminFeedback,
} from "../repositories/adminRepository";

export const adminService = {

  // Retrieve all complaints.
  async getComplaints() {
    return adminRepository.getComplaints();
  },

  // Retrieve personalized administrator feedback.
  async getMyFeedback() {
    return adminRepository.getMyFeedback();
  },

  // Validate and submit administrator feedback.
  async createFeedback(data: CreateAdminFeedback) {
    if (
      !Number.isInteger(data.complaintId) ||
      data.complaintId <= 0
    ) {
      throw new Error("Please select a complaint.");
    }

    if (!data.status.trim()) {
      throw new Error("Please select a status.");
    }

    if (data.adminNote.trim().length < 5) {
      throw new Error(
        "Feedback must contain at least 5 characters."
      );
    }

    return adminRepository.createFeedback({
      ...data,
      adminNote: data.adminNote.trim(),
    });
  },
};