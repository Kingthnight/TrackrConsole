import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTaskRequest,
  fetchBoardPayload,
  fetchTaskDetail,
  updateTaskRequest,
} from "../api/client";
import { DEFAULT_FILTERS } from "../constants";

const EMPTY_SUMMARY = {
  totalTasks: 0,
  openStoryPoints: 0,
  inFlight: 0,
  blocked: 0,
  shipped: 0,
  averageCycleDays: 0,
};

const EMPTY_METADATA = {
  assignees: [],
  teams: [],
};

const EMPTY_HEALTH = {
  status: "offline",
  database: "unavailable",
};

function getErrorMessage(error) {
  return (
    error.response?.data?.error ||
    error.message ||
    "The request could not be completed."
  );
}

export function useTrackrData() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [metadata, setMetadata] = useState(EMPTY_METADATA);
  const [health, setHealth] = useState(EMPTY_HEALTH);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [boardRefreshing, setBoardRefreshing] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [createPending, setCreatePending] = useState(false);
  const [updatePending, setUpdatePending] = useState(false);
  const [error, setError] = useState("");

  const hasLoadedRef = useRef(false);
  const selectedTaskIdRef = useRef(selectedTaskId);

  useEffect(() => {
    selectedTaskIdRef.current = selectedTaskId;
  }, [selectedTaskId]);

  const refreshBoard = useCallback(
    async (preferredTaskId) => {
      if (hasLoadedRef.current) {
        setBoardRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const payload = await fetchBoardPayload(filters);

        setTasks(payload.tasks);
        setSummary(payload.summary);
        setMetadata(payload.metadata);
        setHealth(payload.health);

        const currentSelection = selectedTaskIdRef.current;
        const nextSelectedTaskId = payload.tasks.some(
          (task) => task.id === preferredTaskId
        )
          ? preferredTaskId
          : payload.tasks.some((task) => task.id === currentSelection)
            ? currentSelection
            : payload.tasks[0]?.id ?? null;

        setSelectedTaskId(nextSelectedTaskId);
        if (!nextSelectedTaskId) {
          setSelectedTask(null);
        }
        hasLoadedRef.current = true;
      } catch (loadError) {
        setError(getErrorMessage(loadError));
        setHealth(EMPTY_HEALTH);
      } finally {
        setLoading(false);
        setBoardRefreshing(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    Promise.resolve().then(() => {
      void refreshBoard();
    });
  }, [refreshBoard]);

  useEffect(() => {
    if (!selectedTaskId) {
      return;
    }

    let cancelled = false;

    async function loadTaskDetail() {
      setDetailLoading(true);
      setError("");

      try {
        const task = await fetchTaskDetail(selectedTaskId);

        if (!cancelled) {
          setSelectedTask(task);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(getErrorMessage(loadError));
        }
      } finally {
        if (!cancelled) {
          setDetailLoading(false);
        }
      }
    }

    Promise.resolve().then(() => {
      void loadTaskDetail();
    });

    return () => {
      cancelled = true;
    };
  }, [selectedTaskId]);

  const setFilter = useCallback((field, value) => {
    setFilters((current) => ({
      ...current,
      [field]: value,
    }));
  }, []);

  const selectTask = useCallback((taskId) => {
    setSelectedTaskId(taskId);
  }, []);

  const createTask = useCallback(
    async (payload) => {
      setCreatePending(true);
      setError("");

      try {
        const task = await createTaskRequest(payload);
        await refreshBoard(task.id);
      } catch (createError) {
        setError(getErrorMessage(createError));
        throw createError;
      } finally {
        setCreatePending(false);
      }
    },
    [refreshBoard]
  );

  const updateTask = useCallback(
    async (taskId, payload) => {
      setUpdatePending(true);
      setError("");

      try {
        const task = await updateTaskRequest(taskId, payload);
        await refreshBoard(task.id);
      } catch (updateError) {
        setError(getErrorMessage(updateError));
        throw updateError;
      } finally {
        setUpdatePending(false);
      }
    },
    [refreshBoard]
  );

  return {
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
  };
}
