import { useMemo, useReducer } from "react";
import { PlusCircle } from "lucide-react";
import {
  EMPTY_TASK_FORM,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
} from "../constants";

function formReducer(state, action) {
  switch (action.type) {
    case "field":
      return {
        ...state,
        [action.field]: action.value,
      };
    case "reset":
      return EMPTY_TASK_FORM;
    default:
      return state;
  }
}

function TaskForm({ assignees, onCreateTask, pending, teams }) {
  const [formState, dispatch] = useReducer(formReducer, EMPTY_TASK_FORM);

  const canSubmit = useMemo(() => {
    return (
      formState.title.trim().length >= 6 &&
      formState.description.trim().length >= 20 &&
      formState.repo.trim().length > 0 &&
      formState.branch.trim().length > 0
    );
  }, [formState]);

  const handleChange = (field) => (event) => {
    dispatch({
      type: "field",
      field,
      value: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit || pending) {
      return;
    }

    try {
      await onCreateTask({
        ...formState,
        storyPoints: Number(formState.storyPoints),
        tags: formState.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });

      dispatch({ type: "reset" });
    } catch {
      return;
    }
  };

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-kicker">Create Ticket</span>
          <h2>New Delivery Item</h2>
        </div>
      </div>

      <form className="task-create-form" onSubmit={handleSubmit}>
        <label className="span-2">
          Title
          <input
            type="text"
            value={formState.title}
            onChange={handleChange("title")}
            placeholder="Implement optimistic board mutation cache"
          />
        </label>

        <label className="span-2">
          Description
          <textarea
            rows="4"
            value={formState.description}
            onChange={handleChange("description")}
            placeholder="Capture the scope, failure mode, and acceptance criteria."
          />
        </label>

        <label>
          Team
          <select value={formState.team} onChange={handleChange("team")}>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </label>

        <label>
          Assignee
          <select value={formState.assignee} onChange={handleChange("assignee")}>
            {assignees.map((assignee) => (
              <option key={assignee} value={assignee}>
                {assignee}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select value={formState.status} onChange={handleChange("status")}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select value={formState.priority} onChange={handleChange("priority")}>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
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
            value={formState.storyPoints}
            onChange={handleChange("storyPoints")}
          />
        </label>

        <label>
          Due Date
          <input
            type="date"
            value={formState.dueDate}
            onChange={handleChange("dueDate")}
          />
        </label>

        <label>
          Repo
          <input
            type="text"
            value={formState.repo}
            onChange={handleChange("repo")}
            placeholder="trackr-web"
          />
        </label>

        <label>
          Branch
          <input
            type="text"
            value={formState.branch}
            onChange={handleChange("branch")}
            placeholder="feature/board-cache"
          />
        </label>

        <label className="span-2">
          Tags
          <input
            type="text"
            value={formState.tags}
            onChange={handleChange("tags")}
            placeholder="react, api, performance"
          />
        </label>

        <button className="icon-button primary span-2" type="submit">
          <PlusCircle size={16} />
          {pending ? "Creating..." : "Create Ticket"}
        </button>
      </form>
    </section>
  );
}

export default TaskForm;
