export const STATUS_OPTIONS = [
  { value: "backlog", label: "Backlog" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "In Review" },
  { value: "blocked", label: "Blocked" },
  { value: "shipped", label: "Shipped" },
];

export const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const SORT_OPTIONS = [
  { value: "updated_desc", label: "Last Updated" },
  { value: "priority_desc", label: "Priority" },
  { value: "due_asc", label: "Due Date" },
  { value: "points_desc", label: "Story Points" },
];

export const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  priority: "all",
  assignee: "all",
  sort: "updated_desc",
};

export const EMPTY_TASK_FORM = {
  title: "",
  description: "",
  status: "backlog",
  priority: "medium",
  assignee: "Priya Singh",
  team: "Frontend Platform",
  storyPoints: 3,
  dueDate: "",
  repo: "trackr-web",
  branch: "feature/",
  tags: "react, dashboard",
};

export function getPriorityLabel(value) {
  return (
    PRIORITY_OPTIONS.find((option) => option.value === value)?.label ?? value
  );
}
