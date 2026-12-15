
import {
  useState,
  type FormEvent,
} from "react";

import { complaintStatuses } from "../../../types/complaint";

import type {
  AdminComplaint,
  CreateAdminFeedback,
} from "../../../repositories/adminRepository";

interface AdminStatusFormProps {
  complaints: AdminComplaint[];
  loading: boolean;
  saving: boolean;
  onSubmit: (data: CreateAdminFeedback) => Promise<void>;
}

/**
 * Allows administrators to update any complaint
 * and submit feedback using their authenticated session.
 */
function AdminStatusForm({
  complaints,
  loading,
  saving,
  onSubmit,
}: AdminStatusFormProps) {
  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      await onSubmit({
        complaintId: Number(selectedId),
        status,
        adminNote: note,
      });

      setSuccess(
        "Complaint status updated successfully."
      );

      setSelectedId("");
      setStatus("");
      setNote("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update complaint."
      );
    }
  }

  return (
    <div className="admin-status-form">
      <h3>Update Complaint Status</h3>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="admin-success" role="status">
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="admin-complaint">
            Complaint
          </label>

          <select
            id="admin-complaint"
            value={selectedId}
            required
            disabled={saving || loading}
            onChange={(event) =>
              setSelectedId(event.target.value)
            }
          >
            <option value="">
              Select a complaint
            </option>

            {complaints.map((complaint) => (
              <option
                key={complaint.complaintId}
                value={complaint.complaintId}
              >
                #{complaint.complaintId}
                {" — "}
                {complaint.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-status">
            New Status
          </label>

          <select
            id="admin-status"
            value={status}
            required
            disabled={saving || loading}
            onChange={(event) =>
              setStatus(event.target.value)
            }
          >
            <option value="">
              Select a status
            </option>

            {complaintStatuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-note">
            Administrator Feedback
          </label>

          <textarea
            id="admin-note"
            value={note}
            required
            minLength={5}
            rows={4}
            disabled={saving || loading}
            placeholder="Enter feedback for the customer..."
            onChange={(event) =>
              setNote(event.target.value)
            }
          />
        </div>

        <button
          type="submit"
          disabled={
            saving ||
            loading ||
            complaints.length === 0
          }
        >
          {saving ? "Saving..." : "Update Status"}
        </button>
      </form>
    </div>
  );
}

export default AdminStatusForm;
