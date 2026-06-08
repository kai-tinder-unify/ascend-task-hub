# Ascend Task Hub

A simple internal tool for tracking peer support tasks within a consulting onboarding program.
Team members log the tasks they take on for one another, and two dashboards roll the data up by
**supporter** (who did the work) and by **supported person** (who it was for).

## Features

- **Task Entry Form** — log a new task with owner, supported person, hours, dates, and status.
- **Task List** — a table of every task, filterable by status (All / In Progress / Completed).
- **Supporters Dashboard** — per task owner: how many tasks they've taken on and total hours invested.
- **Supported People Dashboard** — per supported person: how many tasks were completed on their behalf.

## Tech stack

- **Backend:** Node.js + Express, SQLite (via `better-sqlite3`) — runs on **port 3001**
- **Frontend:** React (Create React App) + React Router — runs on **port 3000**, proxied to the backend

## Project structure

```
ascend-task-hub/
├── backend/
│   ├── server.js            # Express app + route wiring
│   ├── db.js                # SQLite connection + schema
│   ├── seed.js              # Inserts sample Ascend tasks
│   └── routes/tasks.js      # CRUD + dashboard endpoints
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js           # Router + navigation
        ├── api.js           # fetch helpers
        ├── styles.css
        └── pages/           # TaskForm, TaskList, SupportersDashboard, SupportedDashboard
```

## Prerequisites

- Node.js 18 or newer (which includes npm)

## Setup & running

Run the backend and frontend in **two separate terminals**.

> **Windows PowerShell note:** PowerShell 5.1 does not support `&&` to chain commands.
> Run each line separately (as shown below), or join them with `;` instead of `&&`.

### 1. Backend (port 3001)

```bash
cd backend
npm install
npm run seed     # creates ascend.db and loads 7 sample tasks (run once)
npm start
```

The API is now available at <http://localhost:3001/api/tasks>.

> `npm run seed` is optional but recommended for a first run. It resets the tasks table and
> reloads the sample data, so you can re-run it any time you want a clean slate.

### 2. Frontend (port 3000)

```bash
cd frontend
npm install
npm start
```

This opens <http://localhost:3000>. The frontend's `package.json` sets `"proxy": "http://localhost:3001"`,
so all `/api/...` requests are forwarded to the backend automatically — no CORS setup needed in the browser.

## API reference

| Method | Endpoint                              | Description                                        |
| ------ | ------------------------------------- | -------------------------------------------------- |
| GET    | `/api/tasks`                          | List all tasks (optional `?status=` filter)        |
| POST   | `/api/tasks`                          | Create a task                                      |
| GET    | `/api/tasks/dashboards/supporters`    | Tasks taken on + total hours, grouped by owner     |
| GET    | `/api/tasks/dashboards/supported`     | Tasks completed/total, grouped by supported person |
| GET    | `/api/health`                         | Health check                                       |

### Task fields

| Field              | Type    | Notes                                   |
| ------------------ | ------- | --------------------------------------- |
| `task_name`        | string  | required                                |
| `owner`            | string  | required — the person doing the work    |
| `supported_person` | string  | required — who the task is for          |
| `hours`            | number  | hours invested                          |
| `date_started`     | string  | required — `YYYY-MM-DD`                 |
| `date_completed`   | string  | optional — `null` while in progress     |
| `status`           | string  | `In Progress` or `Completed`            |

## Notes

- The SQLite database lives at `backend/ascend.db` and is created automatically on first run.
- To wipe and reseed, just run `npm run seed` again from the `backend` folder.
