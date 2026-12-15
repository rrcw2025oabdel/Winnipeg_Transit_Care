
import { useAppSession } from "../../../hooks/useAppSession";
import { useAdminDashboard } from "../../../hooks/useAdminDashboard";

import AdminStatusForm from "../ViewMyComplaints/AdminStatusForm";

import "./AdminDashboard.css";

/**
 * Administrator-only complaint management page.
 *
 * Displays all complaints and personalized feedback
 * associated with the authenticated administrator.
 */
function AdminDashboard() {
  const { userId } = useAppSession();

  const {
    complaints,
    feedback,
    loading,
    submitting,
    error,
    refresh,
    submitFeedback,
  } = useAdminDashboard();

  const submittedCount = complaints.filter(
    (complaint) => complaint.status === "Submitted"
  ).length;

  const inProgressCount = complaints.filter(
    (complaint) => complaint.status === "In Progress"
  ).length;

  const resolvedCount = complaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  return (
    <section className="admin-dashboard">
      <div className="admin-dashboard-heading">
        <div>
          <h2>Administrator Dashboard</h2>

          <p>
            Manage customer complaints and review
            your submitted feedback.
          </p>

          <span className="admin-account-label">
            Administrator #{userId}
          </span>
        </div>

        <button
          className="admin-refresh-button"
          type="button"
          disabled={loading || submitting}
          onClick={() => void refresh()}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {loading && (
        <p role="status">
          Loading administrator dashboard...
        </p>
      )}

      <div className="admin-statistics">
        <div className="admin-stat-card">
          <span>Total Complaints</span>
          <strong>{complaints.length}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Submitted</span>
          <strong>{submittedCount}</strong>
        </div>

        <div className="admin-stat-card">
          <span>In Progress</span>
          <strong>{inProgressCount}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Resolved</span>
          <strong>{resolvedCount}</strong>
        </div>
      </div>

      <section className="admin-section">
        <h3>All Complaints</h3>

        {!loading && complaints.length === 0 && (
          <p>No complaints available.</p>
        )}

        {complaints.map((complaint) => (
          <article
            className="admin-complaint-card"
            key={complaint.complaintId}
          >
            <div className="admin-card-heading">
              <h4>
                #{complaint.complaintId}
                {" — "}
                {complaint.title}
              </h4>

              <span className="admin-status-label">
                {complaint.status}
              </span>
            </div>

            <p>
              <strong>Route:</strong> {complaint.route}
            </p>

            <p>
              <strong>Customer ID:</strong>{" "}
              {complaint.userId}
            </p>

            <p>{complaint.description}</p>

            {complaint.archived && (
              <span className="admin-archived-label">
                Archived
              </span>
            )}
          </article>
        ))}
      </section>

      <AdminStatusForm
        complaints={complaints}
        loading={loading}
        saving={submitting}
        onSubmit={submitFeedback}
      />

      <section className="admin-section">
        <h3>My Feedback History</h3>

        <p>
          Feedback submitted by your administrator
          account.
        </p>

        {!loading && feedback.length === 0 && (
          <p>
            You have not submitted any feedback yet.
          </p>
        )}

        {feedback.map((update) => (
          <article
            className="admin-feedback-card"
            key={update.id}
          >
            <div className="admin-card-heading">
              <h4>
                Complaint #{update.complaintId}
              </h4>

              <span className="admin-status-label">
                {update.status}
              </span>
            </div>

            <p>{update.adminNote}</p>

            <small>
              Submitted by you
              {" — "}
              {new Date(
                update.createdAt
              ).toLocaleString()}
            </small>
          </article>
        ))}
      </section>
    </section>
  );
}

export default AdminDashboard;

