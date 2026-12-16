import { useCallback } from "react";

import { complaintService } from "../services/complaintService";

import { useAsyncList } from "./useAsyncList";

// useComplaints hook
export function useComplaints(
  userId: number
) {
  const load = useCallback(
    () =>
      complaintService.getForUser(
        userId
      ),
    [userId]
  );

  const {
    records,
    loading,
    error,
  } = useAsyncList(
    load,
    complaintService.subscribe
  );

  return {
    complaints: records,
    loading,
    error,
  };
}

// useComplaintDrafts hook
// Loads the signed-in user's saved drafts. The userId is only used to
// reload the drafts when a different user signs in.
export function useComplaintDrafts(
  userId: number
) {
  const load = useCallback(
    () => {
      void userId;
      return complaintService.getDrafts();
    },
    [userId]
  );

  const {
    records,
    loading,
    error,
  } = useAsyncList(
    load,
    complaintService.subscribe
  );

  return {
    drafts: records,
    loading,
    error,
  };
}
