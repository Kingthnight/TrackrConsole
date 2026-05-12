import { useMemo, useState } from "react";
import {
  CalendarDays,
  FolderGit2,
  Save,
  Sigma,
  UserRound,
} from "lucide-react";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../constants";
import { formatDateTime, formatShortDate } from "../utils/formatters";

function buildDraft(task) {
  return {
    assignee: task.assignee,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    priority: task.priority,
    status: task.status,
    storyPoints: task.storyPoints,
  };
}

function TaskDetailEditor({ assignees, onSave, saving, task }) {
  const [draft, setDraft] = useState(() => buildDraft(task));
  const hasChanges = useMemo(() => {
    return (
      draft.assignee !== task.assignee ||
      draft.dueDate !== (task.dueDate ? task.dueDate.slice(0, 10) : "") ||
      draft.priority !== task.priority ||
      Number(draft.storyPoints) !== Number(task.storyPoints) ||
      draft.status !== task.status
    );
  }, [draft, task]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!hasChanges || saving) {
      return;
    }

    await onSave(task.id, {
      assignee: draft.assignee,
      dueDate: draft.dueDate || null,
      priority: draft.priority,
      status: draft.status,
      storyPoints: Number(draft.storyPoints),
    });
  };

  return (
    <section className="panel detail-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-kicker">{task.ticketId}</span>
          <h2>{task.title}</h2>
        </div>
      </div>

      <p className="detail-description">{task.description}</p>

      <div className="detail-summary-grid">
        <div className="summary-pill">
          <UserRound size={15} />
          {task.assignee}
        </div>
        <div className="summary-pill">
          <Sigma size={15} />
          {task.storyPoints} story points
        </div>
        <div className="summary-pill">
          <FolderGit2 size={15} />
          {task.repo}
        </div>
        <div className="summary-pill">
          <CalendarDays size={15} />
          {formatShortDate(task.dueDate)}
        </div>
      </div>

      <div className="detail-meta-grid">
        <div>
          <span>Branch</span>
          <strong>{task.branch}</strong>
        </div>
        <div>
          <span>Team</span>
          <strong>{task.team}</strong>
        </div>
        <div>
          <span>Created</span>
          <strong>{formatDateTime(task.createdAt)}</strong>
        </div>
        <div>
          <span>Updated</span>
          <strong>{formatDateTime(task.updatedAt)}</strong>
        </div>
      </div>

      <form className="task-edit-form" onSubmit={handleSubmit}>
        <label>
          Status
          <select
            value={draft.status}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                status: event.target.value,
              }))
            }
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select
            value={draft.priority}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                priority: event.target.value,
              }))
            }
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Assignee
          <select
            value={draft.assignee}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                assignee: event.target.value,
              }))
            }
          >
            {assignees.map((assignee) => (
              <option key={assignee} value={assignee}>
                {assignee}
              </option>
            ))}
          </select>
        </label>

        <label>
          Story Points
          <input
            min="1"
            max="13"
            step="1"
            type="number"
            value={draft.storyPoints}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                storyPoints: event.target.value,
              }))
            }
          />
        </label>

        <label>
          Due Date
          <input
            type="date"
            value={draft.dueDate}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                dueDate: event.target.value,
              }))
            }
          />
        </label>

        <button className="icon-button primary" type="submit" disabled={!hasChanges}>
          <Save size={16} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <div className="activity-feed">
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">Activity</span>
            <h3>Timeline</h3>
          </div>
        </div>

        {task.activities.map((activity) => (
          <div className="activity-row" key={activity.id}>
            <div className="activity-row__meta">
              <strong>{activity.actor}</strong>
              <span>{formatDateTime(activity.createdAt)}</span>
            </div>
            <p>{activity.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function TaskDetail({ assignees, loading, onSave, saving, task }) {

  if (!task && loading) {
    return <section className="panel panel-state">Loading task detail...</section>;
  }

  if (!task) {
    return <section className="panel panel-state">Select a ticket to inspect it.</section>;
  }

  return (
    <TaskDetailEditor
      key={task.id}
      assignees={assignees}
      onSave={onSave}
      saving={saving}
      task={task}
    />
  );
}

export default TaskDetail;
