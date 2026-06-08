const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/tasks            -> all tasks (newest first)
// GET /api/tasks?status=... -> tasks filtered by status
router.get('/', (req, res) => {
  const { status } = req.query;
  let rows;
  if (status === 'In Progress' || status === 'Completed') {
    rows = db
      .prepare('SELECT * FROM tasks WHERE status = ? ORDER BY date_started DESC, id DESC')
      .all(status);
  } else {
    rows = db.prepare('SELECT * FROM tasks ORDER BY date_started DESC, id DESC').all();
  }
  res.json(rows);
});

// POST /api/tasks -> create a new task
router.post('/', (req, res) => {
  const { task_name, owner, supported_person, hours, date_started, date_completed } = req.body;

  // Basic validation of the required fields.
  if (!task_name || !owner || !supported_person || !date_started) {
    return res.status(400).json({
      error: 'task_name, owner, supported_person and date_started are required.',
    });
  }

  // Status is derived: a task is Completed once it has a completion date.
  const completed = date_completed || null;
  const status = completed ? 'Completed' : 'In Progress';

  const result = db
    .prepare(
      `INSERT INTO tasks (task_name, owner, supported_person, hours, date_started, date_completed, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      task_name,
      owner,
      supported_person,
      Number(hours) || 0,
      date_started,
      completed,
      status
    );

  const created = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

// PUT /api/tasks/:id -> update an existing task (hours, status, dates, etc.)
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  // Fall back to the existing value for any field the client omits.
  const task_name = req.body.task_name ?? existing.task_name;
  const owner = req.body.owner ?? existing.owner;
  const supported_person = req.body.supported_person ?? existing.supported_person;
  const hours = req.body.hours ?? existing.hours;
  const date_started = req.body.date_started ?? existing.date_started;

  // date_completed may be explicitly cleared (sent as null), so check for the
  // key rather than using ?? which would treat null as "omitted".
  const date_completed =
    'date_completed' in req.body ? req.body.date_completed || null : existing.date_completed;

  // Status is derived from whether a completion date is present.
  const status = date_completed ? 'Completed' : 'In Progress';

  db.prepare(
    `UPDATE tasks
     SET task_name = ?, owner = ?, supported_person = ?, hours = ?,
         date_started = ?, date_completed = ?, status = ?
     WHERE id = ?`
  ).run(
    task_name,
    owner,
    supported_person,
    Number(hours) || 0,
    date_started,
    date_completed,
    status,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// GET /api/tasks/dashboards/supporters
// One row per owner: how many tasks they've taken on and total hours invested.
router.get('/dashboards/supporters', (req, res) => {
  const rows = db
    .prepare(
      `SELECT owner,
              COUNT(*)            AS task_count,
              COALESCE(SUM(hours), 0) AS total_hours
       FROM tasks
       GROUP BY owner
       ORDER BY total_hours DESC, task_count DESC`
    )
    .all();
  res.json(rows);
});

// GET /api/tasks/dashboards/supported
// One row per supported person: how many tasks were completed on their behalf.
router.get('/dashboards/supported', (req, res) => {
  const rows = db
    .prepare(
      `SELECT supported_person,
              COUNT(*) AS total_tasks,
              SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks
       FROM tasks
       GROUP BY supported_person
       ORDER BY completed_tasks DESC, total_tasks DESC`
    )
    .all();
  res.json(rows);
});

module.exports = router;
