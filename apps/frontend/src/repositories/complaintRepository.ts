import type {
  Complaint,
  CreateComplaint,
  ComplaintDraft,
  SaveComplaintDraft,
} from "../types/complaint";
import { authenticatedFetch } from "../config/session";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api/v1/complaints`;
const DRAFTS_URL = `${BASE_URL}/drafts`;

const listeners = new Set<() => void>();
function notifyChanges() {
  listeners.forEach((listener) => listener());
}

async function readError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return new Error(body?.errors?.join(" ") || body?.message || fallback);
}

export const complaintRepository = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },

  async getForUser(userId: number): Promise<Complaint[]> {
    const response = await authenticatedFetch(`${BASE_URL}?userId=${userId}`);
    if (!response.ok) throw await readError(response, "Failed to retrieve complaints.");
    return response.json();
  },

  async create(input: CreateComplaint): Promise<Complaint> {
    const response = await authenticatedFetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw await readError(response, "Failed to create complaint.");
    const complaint: Complaint = await response.json();
    notifyChanges();
    return complaint;
  },

  async setArchived(complaintId: number, userId: number, archived: boolean): Promise<Complaint> {
    const response = await authenticatedFetch(`${BASE_URL}/${complaintId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, archived }),
    });
    if (!response.ok) throw await readError(response, "Failed to update complaint.");
    const complaint: Complaint = await response.json();
    notifyChanges();
    return complaint;
  },

  async delete(complaintId: number, userId: number): Promise<void> {
    const response = await authenticatedFetch(`${BASE_URL}/${complaintId}?userId=${userId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw await readError(response, "Failed to cancel complaint.");
    notifyChanges(); // 204: no body
  },

  // Drafts: unfinished complaints saved to continue editing later.

  // Retrieving the signed-in user's drafts.
  async getDrafts(): Promise<ComplaintDraft[]> {
    const response = await authenticatedFetch(DRAFTS_URL);
    if (!response.ok) throw await readError(response, "Failed to retrieve drafts.");
    return response.json();
  },

  // Saving a new draft.
  async createDraft(input: SaveComplaintDraft): Promise<ComplaintDraft> {
    const response = await authenticatedFetch(DRAFTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw await readError(response, "Failed to save draft.");
    const draft: ComplaintDraft = await response.json();
    notifyChanges();
    return draft;
  },

  // Saving changes to an existing draft.
  async updateDraft(draftId: number, input: SaveComplaintDraft): Promise<ComplaintDraft> {
    const response = await authenticatedFetch(`${DRAFTS_URL}/${draftId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw await readError(response, "Failed to save draft.");
    const draft: ComplaintDraft = await response.json();
    notifyChanges();
    return draft;
  },

  // Submitting a draft as a complaint.
  async submitDraft(draftId: number): Promise<Complaint> {
    const response = await authenticatedFetch(`${DRAFTS_URL}/${draftId}/submit`, {
      method: "POST",
    });
    if (!response.ok) throw await readError(response, "Failed to submit draft.");
    const complaint: Complaint = await response.json();
    notifyChanges();
    return complaint;
  },

  // Discarding a draft.
  async deleteDraft(draftId: number): Promise<void> {
    const response = await authenticatedFetch(`${DRAFTS_URL}/${draftId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw await readError(response, "Failed to discard draft.");
    notifyChanges(); // 204: no body
  },
};
