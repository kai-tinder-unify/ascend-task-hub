const path = require('path');
const Database = require('better-sqlite3');

// Single SQLite file stored alongside the backend code.
const db = new Database(path.join(__dirname, 'ascend.db'));

// Ensure the tasks table exists. Status is constrained to the two
// values the app understands; date_completed is nullable for in-progress work.
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    task_name         TEXT    NOT NULL,
    owner             TEXT    NOT NULL,
    supported_person  TEXT    NOT NULL,
    hours             REAL    NOT NULL DEFAULT 0,
    date_started      TEXT    NOT NULL,
    date_completed    TEXT,
    status            TEXT    NOT NULL CHECK (status IN ('In Progress', 'Completed'))
  );
`);

module.exports = db;
