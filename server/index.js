import cors from "cors";
import express from "express";
import {
  createTask,
  getMetadata,
  getSummary,
  getTaskById,
  listTasks,
  updateTask,
} from "./queries.js";
import { createTaskSchema, updateTaskSchema } from "./validation.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

function parseBody(schema, payload) {
  const result = schema.safeParse(payload);

  if (!result.success) {
    const error = new Error(result.error.issues.map((issue) => issue.message).join(" "));
    error.status = 400;
    throw error;
  }

  return result.data;
}

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database: "sqlite",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/summary", (_request, response) => {
  response.json(getSummary());
});

app.get("/api/metadata", (_request, response) => {
  response.json(getMetadata());
});

app.get("/api/tasks", (request, response) => {
  response.json({
    tasks: listTasks(request.query),
  });
});

app.get("/api/tasks/:id", (request, response) => {
  const task = getTaskById(Number(request.params.id));

  if (!task) {
    response.status(404).json({ error: "Task not found." });
    return;
  }

  response.json(task);
});

app.post("/api/tasks", (request, response) => {
  const payload = parseBody(createTaskSchema, request.body);
  const task = createTask(payload);
  response.status(201).json(task);
});

app.patch("/api/tasks/:id", (request, response) => {
  const payload = parseBody(updateTaskSchema, request.body);
  const task = updateTask(Number(request.params.id), payload);

  if (!task) {
    response.status(404).json({ error: "Task not found." });
    return;
  }

  response.json(task);
});

app.use((error, _request, response, _next) => {
  void _next;
  const status = error.status || 500;

  response.status(status).json({
    error: status >= 500 ? "Internal server error." : error.message,
  });
});

app.listen(port, () => {
  console.log(`Trackr API listening on http://localhost:${port}`);
});
