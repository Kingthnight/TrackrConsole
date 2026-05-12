# Trackr Engineering Console

A full-stack React dashboard for tracking engineering delivery work. The app shows a kanban-style board, live delivery metrics, server-side filtering/sorting, ticket detail editing, ticket creation, and an audit timeline.

## Features

- Dashboard metrics for visible tickets, in-flight work, blockers, shipped work, and average cycle time
- Search, status, priority, assignee, and sorting filters
- Task detail panel with editable status, priority, assignee, points, and due date
- Create-ticket form with client-side submit guarding and server-side validation
- SQLite persistence with seeded demo data
- Activity timeline recorded when tickets are created or updated
- Environment-based API URL configuration

## Project Structure

```text
src/
  api/            Axios client and API calls
  components/     Reusable UI components
  hooks/          Custom React data hook
  utils/          Formatting helpers
server/
  db.js           SQLite setup and seed data
  index.js        Express routes and middleware
  queries.js      Database query layer
  validation.js   Zod schemas
```

## Setup

```bash
npm install
cp .env.example .env
```

## Run Locally

Start the backend:

```bash
npm run server
```

Backend runs at `http://localhost:4000`.

Open a second terminal and start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Quality Checks

```bash
npm run lint
npm run build
```

## Notes

The local SQLite database is created under `server/data/` and is intentionally ignored by Git. Local environment files such as `.env` are also ignored; use `.env.example` as the committed template.
