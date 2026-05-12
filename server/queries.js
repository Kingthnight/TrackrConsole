import db from "./db.js";
import { PRIORITY_VALUES, STATUS_VALUES, TEAM_VALUES } from "./constants.js";

const sortMap = {
  updated_desc: "updated_at DESC",
  priority_desc:
    "CASE priority WHEN 'critical' THEN 4 WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END DESC, updated_at DESC",
  due_asc: "CASE WHEN due_date IS NULL THEN 1 ELSE 0 END ASC, due_date ASC",
  points_desc: "story_points DESC, updated_at DESC",
};

function formatValueLabel(value) {
  return value
    .split("_")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

function escapeLike(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}

function mapTaskRow(row) {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    assignee: row.assignee,
    team: row.team,
    storyPoints: Number(row.story_points),
    repo: row.repo,
    branch: row.branch,
    dueDate: row.due_date,
    tags: JSON.parse(row.tags),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapActivityRow(row) {
  return {
    id: row.id,
    actor: row.actor,
    message: row.message,
    createdAt: row.created_at,
  };
}

function getTaskRow(taskId) {
  return db
    .prepare(
      `
        SELECT
          id,
          ticket_id,
          title,
          description,
          status,
          priority,
          assignee,
          team,
          story_points,
          repo,
          branch,
          due_date,
          tags,
          created_at,
          updated_at
        FROM tasks
        WHERE id = ?
      `
    )
    .get(taskId);
}

export function listTasks(filters = {}) {
  const whereClauses = [];
  const params = {};

  if (filters.search) {
    whereClauses.push(
      "(ticket_id LIKE @search ESCAPE '\\' COLLATE NOCASE OR title LIKE @search ESCAPE '\\' COLLATE NOCASE OR description LIKE @search ESCAPE '\\' COLLATE NOCASE OR repo LIKE @search ESCAPE '\\' COLLATE NOCASE OR branch LIKE @search ESCAPE '\\' COLLATE NOCASE)"
    );
    params.search = `%${escapeLike(filters.search.trim())}%`;
  }

  if (STATUS_VALUES.includes(filters.status)) {
    whereClauses.push("status = @status");
    params.status = filters.status;
  }

  if (PRIORITY_VALUES.includes(filters.priority)) {
    whereClauses.push("priority = @priority");
    params.priority = filters.priority;
  }

  if (filters.assignee && filters.assignee !== "all") {
    whereClauses.push("assignee = @assignee");
    params.assignee = filters.assignee;
  }

  const orderBy = sortMap[filters.sort] ?? sortMap.updated_desc;
  const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `
        SELECT
          id,
          ticket_id,
          title,
          description,
          status,
          priority,
          assignee,
          team,
          story_points,
          repo,
          branch,
          due_date,
          tags,
          created_at,
          updated_at
        FROM tasks
        ${whereSql}
        ORDER BY ${orderBy}
      `
    )
    .all(params);

  return rows.map(mapTaskRow);
}

export function getSummary() {
  const row = db
    .prepare(
      `
        SELECT
          COUNT(*) AS total_tasks,
          COALESCE(SUM(CASE WHEN status != 'shipped' THEN story_points ELSE 0 END), 0) AS open_story_points,
          COALESCE(SUM(CASE WHEN status IN ('in_progress', 'review') THEN 1 ELSE 0 END), 0) AS in_flight,
          COALESCE(SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END), 0) AS blocked,
          COALESCE(SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END), 0) AS shipped,
          COALESCE(ROUND(AVG(CASE WHEN status = 'shipped' THEN julianday(updated_at) - julianday(created_at) END), 1), 0) AS average_cycle_days
        FROM tasks
      `
    )
    .get();

  return {
    totalTasks: Number(row.total_tasks),
    openStoryPoints: Number(row.open_story_points),
    inFlight: Number(row.in_flight),
    blocked: Number(row.blocked),
    shipped: Number(row.shipped),
    averageCycleDays: Number(row.average_cycle_days),
  };
}

export function getMetadata() {
  const assignees = db
    .prepare(
      `
        SELECT DISTINCT assignee
        FROM tasks
        ORDER BY assignee ASC
      `
    )
    .all()
    .map((row) => row.assignee);

  return {
    assignees,
    teams: TEAM_VALUES,
  };
}

export function getTaskById(taskId) {
  const row = getTaskRow(taskId);

  if (!row) {
    return null;
  }

  const activities = db
    .prepare(
      `
        SELECT id, actor, message, created_at
        FROM activities
        WHERE task_id = ?
        ORDER BY datetime(created_at) DESC
      `
    )
    .all(taskId)
    .map(mapActivityRow);

  return {
    ...mapTaskRow(row),
    activities,
  };
}

function buildUpdateMessage(previousTask, updatedTask) {
  const changes = [];

  if (previousTask.status !== updatedTask.status) {
    changes.push(
      `Status moved from ${formatValueLabel(previousTask.status)} to ${formatValueLabel(updatedTask.status)}.`
    );
  }

  if (previousTask.priority !== updatedTask.priority) {
    changes.push(
      `Priority changed from ${formatValueLabel(previousTask.priority)} to ${formatValueLabel(updatedTask.priority)}.`
    );
  }

  if (previousTask.assignee !== updatedTask.assignee) {
    changes.push(
      `Assignee changed from ${previousTask.assignee} to ${updatedTask.assignee}.`
    );
  }

  if (Number(previousTask.storyPoints) !== Number(updatedTask.storyPoints)) {
    changes.push(
      `Story points changed from ${previousTask.storyPoints} to ${updatedTask.storyPoints}.`
    );
  }

  if ((previousTask.dueDate ?? null) !== (updatedTask.dueDate ?? null)) {
    changes.push(
      `Due date updated to ${updatedTask.dueDate ?? "no due date"}.`
    );
  }

  return changes.length > 0 ? changes.join(" ") : "Task record refreshed.";
}

export function createTask(payload) {
  const transaction = db.transaction((input) => {
    const timestamp = new Date().toISOString();
    const result = db
      .prepare(
        `
          INSERT INTO tasks (
            ticket_id,
            title,
            description,
            status,
            priority,
            assignee,
            team,
            story_points,
            repo,
            branch,
            due_date,
            tags,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
      )
      .run(
        null,
        input.title,
        input.description,
        input.status,
        input.priority,
        input.assignee,
        input.team,
        input.storyPoints,
        input.repo,
        input.branch,
        input.dueDate ?? null,
        JSON.stringify(input.tags),
        timestamp,
        timestamp
      );

    const taskId = Number(result.lastInsertRowid);
    const ticketId = `TKR-${1000 + taskId}`;

    db.prepare("UPDATE tasks SET ticket_id = ? WHERE id = ?").run(ticketId, taskId);
    db.prepare(
      `
        INSERT INTO activities (task_id, actor, message, created_at)
        VALUES (?, ?, ?, ?)
      `
    ).run(
      taskId,
      "system",
      `Created ${ticketId} in ${input.repo} on ${input.branch}.`,
      timestamp
    );

    return taskId;
  });

  const taskId = transaction(payload);
  return getTaskById(taskId);
}

export function updateTask(taskId, payload) {
  const existingTask = getTaskById(taskId);

  if (!existingTask) {
    return null;
  }

  const nextTask = {
    ...existingTask,
    ...payload,
    dueDate: Object.prototype.hasOwnProperty.call(payload, "dueDate")
      ? payload.dueDate
      : existingTask.dueDate,
    storyPoints: Object.prototype.hasOwnProperty.call(payload, "storyPoints")
      ? Number(payload.storyPoints)
      : existingTask.storyPoints,
  };

  const timestamp = new Date().toISOString();
  const activityMessage = buildUpdateMessage(existingTask, nextTask);

  const transaction = db.transaction(() => {
    db.prepare(
      `
        UPDATE tasks
        SET
          status = ?,
          priority = ?,
          assignee = ?,
          story_points = ?,
          due_date = ?,
          updated_at = ?
        WHERE id = ?
      `
    ).run(
      nextTask.status,
      nextTask.priority,
      nextTask.assignee,
      nextTask.storyPoints,
      nextTask.dueDate,
      timestamp,
      taskId
    );

    db.prepare(
      `
        INSERT INTO activities (task_id, actor, message, created_at)
        VALUES (?, ?, ?, ?)
      `
    ).run(taskId, "system", activityMessage, timestamp);
  });

  transaction();
  return getTaskById(taskId);
}
