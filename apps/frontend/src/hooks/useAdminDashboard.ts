import { useCallback, useEffect, useState } from "react";

import { adminService } from "../services/adminService";

import type {
  AdminComplaint,
  AdminFeedback,
  CreateAdminFeedback,
} from "../repositories/adminRepository";

export function useAdminDashboard() {
  const [complaints, setComplaints] =
    useState<AdminComplaint[]>([]);

  const [feedback, setFeedback] =
    useState<AdminFeedback[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [complaintData, feedbackData] =
        await Promise.all([
          adminService.getComplaints(),
          adminService.getMyFeedback(),
        ]);

      setComplaints(complaintData);
      setFeedback(feedbackData);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load administrator dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function submitFeedback(
    data: CreateAdminFeedback
  ) {
    setSubmitting(true);

    try {
      await adminService.createFeedback(data);
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return {
    complaints,
    feedback,
    loading,
    submitting,
    error,
    refresh,
    submitFeedback,
  };
}