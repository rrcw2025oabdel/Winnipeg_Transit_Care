import { authenticatedFetch } from "../config/session";

const API_BASE_URL =
  `${import.meta.env.VITE_API_BASE_URL}/api/v1`;

export interface AdminComplaint {
  complaintId: number;
  userId: number;
  title: string;
  description: string;
  route: string;
  status: string;
  archived: boolean;
}

export interface AdminFeedback {
  id: number;
  complaintId: number;
  adminId: number;
  status: string;
  adminNote: string;
  createdAt: string;
}

export interface CreateAdminFeedback {
  complaintId: number;
  status: string;
  adminNote: string;
}

async function handleResponse<T>(
  response: Response
): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message || "Administrator request failed."
    );
  }

  return response.json() as Promise<T>;
}

export const adminRepository = {

  // Retrieve all complaints.
  async getComplaints(): Promise<AdminComplaint[]> {
    const response = await authenticatedFetch(
      `${API_BASE_URL}/complaints/admin`
    );

    return handleResponse<AdminComplaint[]>(response);
  },

  // Retrieve the current administrator's feedback.
  async getMyFeedback(): Promise<AdminFeedback[]> {
    const response = await authenticatedFetch(
      `${API_BASE_URL}/complaint-updates/admin/me`
    );

    return handleResponse<AdminFeedback[]>(response);
  },

  // Submit feedback as the authenticated administrator.
  async createFeedback(
    data: CreateAdminFeedback
  ): Promise<AdminFeedback> {
    const response = await authenticatedFetch(
      `${API_BASE_URL}/complaint-updates`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    return handleResponse<AdminFeedback>(response);
  },
};