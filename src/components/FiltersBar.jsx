import { RefreshCw, Search } from "lucide-react";
import {
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from "../constants";

function FiltersBar({
  assignees,
  filters,
  onFilterChange,
  onRefresh,
  refreshing,
}) {
  return (
    <section className="filters-bar" aria-label="Board filters">
      <label className="search-field">
        <Search size={16} />
        <input
          type="search"
          value={filters.search}
          placeholder="Search ticket, repo, branch, or description"
          onChange={(event) => onFilterChange("search", event.target.value)}
        />
      </label>

      <div className="filters-grid">
        <select
          value={filters.status}
          onChange={(event) => onFilterChange("status", event.target.value)}
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(event) => onFilterChange("priority", event.target.value)}
        >
          <option value="all">All priorities</option>
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={filters.assignee}
          onChange={(event) => onFilterChange("assignee", event.target.value)}
        >
          <option value="all">All assignees</option>
          {assignees.map((assignee) => (
            <option key={assignee} value={assignee}>
              {assignee}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(event) => onFilterChange("sort", event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button className="icon-button" type="button" onClick={() => onRefresh()}>
        <RefreshCw size={16} className={refreshing ? "spin" : ""} />
        Refresh
      </button>
    </section>
  );
}

export default FiltersBar;
