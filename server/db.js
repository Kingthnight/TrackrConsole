import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const dataDirectory = path.join(process.cwd(), "server", "data");
const databasePath = path.join(dataDirectory, "trackr.sqlite");

fs.mkdirSync(dataDirectory, { recursive: true });

const db = new Database(databasePath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id TEXT UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL,
    priority TEXT NOT NULL,
    assignee TEXT NOT NULL,
    team TEXT NOT NULL,
    story_points INTEGER NOT NULL DEFAULT 1,
    repo TEXT NOT NULL,
    branch TEXT NOT NULL,
    due_date TEXT,
    tags TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    actor TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
  );
`);

const insertTask = db.prepare(`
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
`);

const updateTicketId = db.prepare(`
  UPDATE tasks
  SET ticket_id = ?
  WHERE id = ?
`);

const insertActivity = db.prepare(`
  INSERT INTO activities (task_id, actor, message, created_at)
  VALUES (?, ?, ?, ?)
`);

function daysAgo(days, hour = 11) {
  const value = new Date();
  value.setDate(value.getDate() - days);
  value.setHours(hour, 0, 0, 0);
  return value.toISOString();
}

function daysFromNow(days, hour = 17) {
  const value = new Date();
  value.setDate(value.getDate() + days);
  value.setHours(hour, 0, 0, 0);
  return value.toISOString().slice(0, 10);
}

function seedDatabase() {
  const { total } = db.prepare("SELECT COUNT(*) AS total FROM tasks").get();

  if (total > 0) {
    return;
  }

  const seedTasks = [
    {
      title: "Persist board filters in URL state",
      description:
        "Keep search, priority, assignee, and status filters in the query string so a reviewer can share the current board view without losing state.",
      status: "backlog",
      priority: "medium",
      assignee: "Priya Singh",
      team: "Frontend Platform",
      storyPoints: 3,
      repo: "trackr-web",
      branch: "feature/url-filter-state",
      dueDate: daysFromNow(6),
      tags: ["react", "routing", "ux"],
      createdAt: daysAgo(7),
      updatedAt: daysAgo(1, 16),
      activities: [
        {
          actor: "planning",
          message: "Scope approved for the current sprint.",
          createdAt: daysAgo(7, 12),
        },
        {
          actor: "product",
          message: "Shared links are required for review handoff.",
          createdAt: daysAgo(2, 10),
        },
      ],
    },
    {
      title: "Virtualize release notes dataset",
      description:
        "Render the release notes table with windowing to keep input latency stable when the dataset exceeds ten thousand rows in staging.",
      status: "in_progress",
      priority: "high",
      assignee: "Arjun Mehta",
      team: "Core Experience",
      storyPoints: 8,
      repo: "trackr-web",
      branch: "perf/virtualized-release-table",
      dueDate: daysFromNow(4),
      tags: ["performance", "react", "profiling"],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(0, 14),
      activities: [
        {
          actor: "engineering",
          message: "Baseline profile captured with React DevTools.",
          createdAt: daysAgo(3, 11),
        },
        {
          actor: "qa",
          message: "Regression test added for keyboard navigation.",
          createdAt: daysAgo(0, 13),
        },
      ],
    },
    {
      title: "Share validation contracts between client and API",
      description:
        "Move task mutation validation into a reusable schema so the form and backend reject invalid payloads consistently before release.",
      status: "review",
      priority: "high",
      assignee: "Neha Kapoor",
      team: "Developer Infrastructure",
      storyPoints: 5,
      repo: "trackr-api",
      branch: "refactor/shared-zod-contracts",
      dueDate: daysFromNow(2),
      tags: ["zod", "api", "forms"],
      createdAt: daysAgo(8),
      updatedAt: daysAgo(0, 9),
      activities: [
        {
          actor: "engineering",
          message: "Schema package extracted from the API workspace.",
          createdAt: daysAgo(4, 16),
        },
        {
          actor: "review",
          message: "Awaiting final sign-off on nullable date handling.",
          createdAt: daysAgo(0, 9),
        },
      ],
    },
    {
      title: "Retry session refresh during 401 bursts",
      description:
        "Shield the dashboard from token-refresh storms by coalescing concurrent 401 retries behind a single session refresh promise.",
      status: "blocked",
      priority: "critical",
      assignee: "Riya Nair",
      team: "Frontend Platform",
      storyPoints: 8,
      repo: "trackr-web",
      branch: "fix/session-refresh-burst",
      dueDate: daysFromNow(1),
      tags: ["auth", "axios", "reliability"],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(0, 11),
      activities: [
        {
          actor: "incident",
          message: "Intermittent auth failures reproduced under burst traffic.",
          createdAt: daysAgo(1, 18),
        },
        {
          actor: "ops",
          message: "Blocked until gateway retry policy is confirmed.",
          createdAt: daysAgo(0, 11),
        },
      ],
    },
    {
      title: "Split analytics editor bundle",
      description:
        "Route-level lazy loading reduced the analytics editor boot cost so first interaction stays below the performance budget on mid-tier devices.",
      status: "shipped",
      priority: "medium",
      assignee: "Priya Singh",
      team: "Core Experience",
      storyPoints: 5,
      repo: "trackr-web",
      branch: "perf/editor-code-split",
      dueDate: daysFromNow(-2),
      tags: ["bundles", "vite", "react"],
      createdAt: daysAgo(15),
      updatedAt: daysAgo(3, 15),
      activities: [
        {
          actor: "engineering",
          message: "Chunk boundaries validated in production build.",
          createdAt: daysAgo(5, 14),
        },
        {
          actor: "release",
          message: "Deployed to production after acceptance validation.",
          createdAt: daysAgo(3, 15),
        },
      ],
    },
    {
      title: "Add audit timeline for workflow changes",
      description:
        "Every task mutation now records an event so the detail view can show who changed status, priority, or assignee during release execution.",
      status: "shipped",
      priority: "low",
      assignee: "Arjun Mehta",
      team: "Developer Infrastructure",
      storyPoints: 3,
      repo: "trackr-api",
      branch: "feature/audit-timeline",
      dueDate: daysFromNow(-6),
      tags: ["sqlite", "api", "history"],
      createdAt: daysAgo(18),
      updatedAt: daysAgo(7, 17),
      activities: [
        {
          actor: "engineering",
          message: "Activity table added to the schema.",
          createdAt: daysAgo(10, 10),
        },
        {
          actor: "release",
          message: "Timeline endpoint released with migration.",
          createdAt: daysAgo(7, 17),
        },
      ],
    },
  ];

  const seedTransaction = db.transaction((tasks) => {
    for (const task of tasks) {
      const result = insertTask.run(
        null,
        task.title,
        task.description,
        task.status,
        task.priority,
        task.assignee,
        task.team,
        task.storyPoints,
        task.repo,
        task.branch,
        task.dueDate,
        JSON.stringify(task.tags),
        task.createdAt,
        task.updatedAt
      );

      const taskId = Number(result.lastInsertRowid);
      const ticketId = `TKR-${1000 + taskId}`;

      updateTicketId.run(ticketId, taskId);

      for (const activity of task.activities) {
        insertActivity.run(
          taskId,
          activity.actor,
          activity.message,
          activity.createdAt
        );
      }
    }
  });

  seedTransaction(seedTasks);
}

seedDatabase();

export default db;
