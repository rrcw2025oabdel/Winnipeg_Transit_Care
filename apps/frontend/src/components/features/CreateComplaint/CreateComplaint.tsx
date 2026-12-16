import {
  useState,
  type FormEvent,
} from "react";

import type {
  Complaint,
  ComplaintDraft,
} from "../../../types/complaint";

import { useAppSession } from "../../../hooks/useAppSession";

import {
  useComplaints,
  useComplaintDrafts,
} from "../../../hooks/useComplaints";
import { useBusRoutes } from "../../../hooks/useBusRoutes";
import { useTransitMessage } from "../../../hooks/useTransitMessage";

import { complaintService } from "../../../services/complaintService";

/**
 * Hooks supply shared complaints, drafts, routes and banner text.
 *
 * complaintService owns business validation and commands,
 * including saving, submitting and discarding drafts.
 * Repositories own resource storage.
 *
 * Form fields, preview and feedback remain local UI state.
 * draftId is the saved draft currently being edited (null for a new complaint).
 */

function CreateComplaint() {
  const { userId: currentUserId } = useAppSession();

  const {
    complaints,
    loading: complaintsLoading,
    error: complaintsError,
  } = useComplaints(currentUserId);

  const {
    drafts,
    loading: draftsLoading,
    error: draftsError,
  } = useComplaintDrafts(currentUserId);

  const {
    routes,
    loading: routesLoading,
    error: routesError,
  } = useBusRoutes();


  const {
    transitMessage,
    setTransitMessage,
  } = useTransitMessage();

  const [selectedRouteId, setSelectedRouteId] =
    useState<number | null>(null);

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [draftId, setDraftId] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [latestComplaint, setLatestComplaint] =
    useState<Complaint | null>(null);

  const routeId = routes.some((r) => r.id === selectedRouteId)
    ? selectedRouteId!
    : undefined;

  const routeLabel = routes.find((r) => r.id === routeId);

  // Empties the form and stops editing any draft.
  function resetForm() {
    setTitle("");
    setDescription("");
    setSelectedRouteId(null);
    setDraftId(null);
  }

  // Loads a saved draft into the form to continue editing.
  function loadDraft(draft: ComplaintDraft) {
    setError("");
    setNotice("");
    setDraftId(draft.id);
    setSelectedRouteId(draft.routeId);
    setTitle(draft.title);
    setDescription(draft.description);
  }

  async function handleSaveDraft() {
    setError("");
    setNotice("");
    setSaving(true);

    try {
      const saved = await complaintService.saveDraft(
        {
          routeId: routeId ?? null,
          title,
          description,
        },
        draftId ?? undefined
      );

      setDraftId(saved.id);
      setNotice("Draft saved. You can continue editing it later.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to save draft."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDiscardDraft(id: number) {
    setError("");
    setNotice("");
    setSaving(true);

    try {
      await complaintService.discardDraft(id);

      if (id === draftId) {
        resetForm();
      }

      setNotice("Draft discarded.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to discard draft."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setNotice("");

    if (routeId === undefined) {
      setError("No route selected.");
      return;
    }

    setSaving(true);

    try {
      let created: Complaint;

      if (draftId !== null) {
        // Save the latest edits, then turn the draft into a complaint.
        await complaintService.saveDraft(
          { routeId, title, description },
          draftId
        );

        created = await complaintService.submitDraft(draftId);
      } else {
        created = await complaintService.create({
          userId: currentUserId,
          routeId,
          title,
          description,
        });
      }

      setLatestComplaint(created);

      resetForm();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to submit complaint."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!latestComplaint) return;

    setError("");
    setSaving(true);

    try {
      await complaintService
        .cancelByComplaintId(
          latestComplaint.complaintId,
          currentUserId
        );

      setLatestComplaint(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to cancel complaint."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="create-complaint">
      <h2>File a Complaint</h2>

      <p>
        {complaintsLoading
          ? "Loading your complaints..."
          : `Your complaints: ${complaints.length}`}
      </p>

      {(error || routesError || complaintsError) && (
        <p role="alert">
          {error || routesError || complaintsError}
        </p>
      )}

      {notice && <p role="status">{notice}</p>}

      <div className="complaint-drafts">
        <h3>My Drafts</h3>

        {draftsLoading && <p>Loading drafts...</p>}

        {draftsError && (
          <p role="alert">{draftsError}</p>
        )}

        {!draftsLoading &&
          !draftsError &&
          drafts.length === 0 && (
            <p>No saved drafts.</p>
          )}

        <ul>
          {drafts.map((draft) => (
            <li key={draft.id}>
              <strong>
                {draft.title || "(untitled)"}
              </strong>
              {" — last saved "}
              {new Date(draft.updatedAt).toLocaleString()}

              <button
                type="button"
                onClick={() => loadDraft(draft)}
                disabled={saving}
              >
                Continue Editing
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleDiscardDraft(draft.id);
                }}
                disabled={saving}
              >
                Discard
              </button>
            </li>
          ))}
        </ul>
      </div>

      {draftId !== null && (
        <p>
          You are editing a saved draft.{" "}
          <button
            type="button"
            onClick={resetForm}
            disabled={saving}
          >
            Start a New Complaint
          </button>
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="complaint-route">
            Bus Route
          </label>

          <select
            id="complaint-route"
            value={routeId ?? ""}
            onChange={(event) =>
              setSelectedRouteId(
                event.target.value === "" ? null : Number(event.target.value)
              )
            }
            disabled={routesLoading}
            required
          >
            <option value="">Select a route</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.routeNumber} - {r.routeName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="complaint-title">
            Title
          </label>

          <input
            id="complaint-title"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="complaint-description">
            Description
          </label>

          <textarea
            id="complaint-description"
            rows={5}
            value={description}
            onChange={(event) =>
              setDescription(
                event.target.value
              )
            }
            required
          />
        </div>

        <button
          type="button"
          onClick={() => {
            void handleSaveDraft();
          }}
          disabled={saving || routesLoading}
        >
          {saving ? "Saving..." : "Save Draft"}
        </button>

        <button
          type="submit"
          disabled={
            saving ||
            routesLoading ||
            routes.length === 0
          }
        >
          {saving
            ? "Saving..."
            : "Submit Complaint"}
        </button>
      </form>

      <div className="complaint-preview">
        <h3>Preview</h3>

        <p>
          <strong>Route:</strong>{" "}
          {routeLabel
            ? `${routeLabel.routeNumber} - ${routeLabel.routeName}`
            : "No route selected"}
        </p>

        <p>
          <strong>Title:</strong>{" "}
          {title || "(untitled)"}
        </p>

        <p>
          <strong>Description:</strong>{" "}
          {description ||
            "(no description yet)"}
        </p>
      </div>

      {latestComplaint && (
        <div className="latest-complaint">
          <h3>Latest Complaint Filed</h3>

          <p>
            {latestComplaint.title}
            {" — "}
            {latestComplaint.route}
          </p>

          <p>
            {latestComplaint.description}
          </p>

          <p>
            Status: {latestComplaint.status}
          </p>

          <button
            type="button"
            onClick={() => {
              void handleCancel();
            }}
            disabled={saving}
          >
            Cancel Complaint
          </button>
        </div>
      )}

      <p>{transitMessage}</p>

      <button
        type="button"
        onClick={() =>
          setTransitMessage(
            "Bus delayed due to a bug in production."
          )
        }
      >
        New Transit Message
      </button>
    </section>
  );
}

export default CreateComplaint;
