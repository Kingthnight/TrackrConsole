import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
});

export async function fetchBoardPayload(filters) {
  const [tasksResponse, summaryResponse, metadataResponse, healthResponse] =
    await Promise.all([
      api.get("/tasks", { params: filters }),
      api.get("/summary"),
      api.get("/metadata"),
      api.get("/health"),
    ]);

  return {
    tasks: tasksResponse.data.tasks,
    summary: summaryResponse.data,
    metadata: metadataResponse.data,
    health: healthResponse.data,
  };
}

export async function fetchTaskDetail(taskId) {
  const { data } = await api.get(`/tasks/${taskId}`);
  return data;
}

export async function createTaskRequest(payload) {
  const { data } = await api.post("/tasks", payload);
  return data;
}

export async function updateTaskRequest(taskId, payload) {
  const { data } = await api.patch(`/tasks/${taskId}`, payload);
  return data;
}
