import { CalendarDays, GitBranch, Sigma } from "lucide-react";
import { getPriorityLabel } from "../constants";
import { formatShortDate } from "../utils/formatters";

function TaskCard({ onSelect, selected, task }) {
  return (
    <button
      className={`task-card ${selected ? "is-selected" : ""}`}
      type="button"
      onClick={() => onSelect(task.id)}
    >
      <div className="task-card__header">
        <span className="task-ticket">{task.ticketId}</span>
        <span className={`priority-chip priority-chip--${task.priority}`}>
          {getPriorityLabel(task.priority)}
        </span>
      </div>

      <h3>{task.title}</h3>
      <p className="task-card__summary">{task.description}</p>

      <div className="task-card__meta">
        <span>{task.assignee}</span>
        <span className="task-card__meta-inline">
          <Sigma size={14} />
          {task.storyPoints} pts
        </span>
      </div>

      <div className="task-card__meta">
        <span className="task-card__meta-inline">
          <GitBranch size={14} />
          {task.branch}
        </span>
        <span className="task-card__meta-inline">
          <CalendarDays size={14} />
          {formatShortDate(task.dueDate)}
        </span>
      </div>

      <div className="task-tags">
        {task.tags.map((tag) => (
          <span className="tag-chip" key={`${task.id}-${tag}`}>
            {tag}
          </span>
        ))}
      </div>
    </button>
  );
}

function TaskBoard({ columns, loading, onSelect, selectedTaskId }) {
  if (loading) {
    return <div className="board-state">Loading delivery board...</div>;
  }

  const hasTasks = columns.some((column) => column.tasks.length > 0);

  if (!hasTasks) {
    return <div className="board-state">No tickets match the current filters.</div>;
  }

  return (
    <div className="board-grid">
      {columns.map((column) => (
        <section className="board-column" key={column.value}>
          <header className="board-column__header">
            <div>
              <h3>{column.label}</h3>
              <span>{column.tasks.length} items</span>
            </div>
          </header>

          <div className="board-column__body">
            {column.tasks.length === 0 ? (
              <div className="board-column__empty">No work items</div>
            ) : (
              column.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  selected={task.id === selectedTaskId}
                  onSelect={onSelect}
                />
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

export default TaskBoard;
