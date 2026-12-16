export const complaintStatuses = [
  "Submitted",
  "In Progress",
  "Resolved",
] as const;

export type ComplaintStatus =
  (typeof complaintStatuses)[number];

export interface Complaint {
  complaintId: number;
  userId: number;
  routeId: number;
  route: string;
  title: string;
  description?: string;
  status: string;
  archived: boolean;
  createdAt: string;
}

export interface CreateComplaint {
  userId: number;
  routeId: number;
  title: string;
  description?: string;
}

// An unfinished complaint saved by the user to continue editing later.
export interface ComplaintDraft {
  id: number;
  userId: number;
  routeId: number | null;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaveComplaintDraft {
  routeId: number | null;
  title: string;
  description: string;
}
