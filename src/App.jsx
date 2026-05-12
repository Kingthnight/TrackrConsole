import { useMemo } from "react";
import { Database, Server, Workflow } from "lucide-react";
import FiltersBar from "./components/FiltersBar";
import MetricStrip from "./components/MetricStrip";
import TaskBoard from "./components/TaskBoard";
import TaskDetail from "./components/TaskDetail";
import TaskForm from "./components/TaskForm";
import { STATUS_OPTIONS } from "./constants";
import { useTrackrData } from "./hooks/useTrackrData";
import "./App.css";

function App() {
  const {
    boardRefreshing,
    createPending,
    detailLoading,
    error,
    filters,
    health,
    loading,
    metadata,
    refreshBoard,
    selectTask,
    selectedTask,
    selectedTaskId,
    setFilter,
    summary,
    tasks,
    updatePending,
    createTask,
    updateTask,
  } = useTrackrData();

  const columns = useMemo(() => {
    return STATUS_OPTIONS.map((status) => ({
      ...status,
      tasks: tasks.filter((task) => task.status === status.value),
    }));
  }, [tasks]);

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div>
          <span className="eyebrow">React + Express + SQLite</span>
          <h1>Trackr Engineering Console</h1>
          <p>Operational view across the delivery pipeline.</p>
        </div>

        <div className="runtime-badges">
          <span
            className={`runtime-badge ${
              health.status === "ok" ? "is-healthy" : "is-unhealthy"
            }`}
          >
            <Server size={14} />
            API {health.status}
          </span>
          <span className="runtime-badge">
            <Database size={14} />
            {health.database}
          </span>
          <span className="runtime-badge">
            <Workflow size={14} />
            {summary.totalTasks} tracked
          </span>
        </div>
      </header>

      <MetricStrip summary={summary} visibleCount={tasks.length} />

      <FiltersBar
        assignees={metadata.assignees}
        filters={filters}
        onFilterChange={setFilter}
        onRefresh={refreshBoard}
        refreshing={boardRefreshing}
      />

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="workspace-grid">
        <section className="workspace-main">
          <div className="section-heading">
            <div>
              <span className="panel-kicker">Board</span>
              <h2>Delivery Flow</h2>
            </div>
            <span className="section-caption">
              {boardRefreshing ? "Syncing latest data" : `${tasks.length} tickets in view`}
            </span>
          </div>

          <TaskBoard
            columns={columns}
            loading={loading}
            onSelect={selectTask}
            selectedTaskId={selectedTaskId}
          />
        </section>

        <aside className="workspace-side">
          <TaskDetail
            assignees={metadata.assignees}
            loading={detailLoading}
            onSave={updateTask}
            saving={updatePending}
            task={selectedTask}
          />

          <TaskForm
            assignees={metadata.assignees}
            onCreateTask={createTask}
            pending={createPending}
            teams={metadata.teams}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
