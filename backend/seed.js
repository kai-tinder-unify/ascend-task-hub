// Seeds the database with sample Ascend-style peer support tasks.
// Run with: npm run seed   (this clears existing tasks first)
const db = require('./db');

const sampleTasks = [
  {
    task_name: 'Proposal deck review',
    owner: 'Kai',
    supported_person: 'Priya',
    hours: 3.5,
    date_started: '2026-05-04',
    date_completed: '2026-05-06',
    status: 'Completed',
  },
  {
    task_name: 'SharePoint section draft',
    owner: 'Mitchell',
    supported_person: 'Devon',
    hours: 5,
    date_started: '2026-05-07',
    date_completed: '2026-05-12',
    status: 'Completed',
  },
  {
    task_name: 'Client onboarding checklist',
    owner: 'Justin',
    supported_person: 'Priya',
    hours: 2,
    date_started: '2026-05-11',
    date_completed: null,
    status: 'In Progress',
  },
  {
    task_name: 'Stakeholder interview notes synthesis',
    owner: 'Kai',
    supported_person: 'Amara',
    hours: 4.25,
    date_started: '2026-05-13',
    date_completed: '2026-05-15',
    status: 'Completed',
  },
  {
    task_name: 'Weekly status report template',
    owner: 'Mitchell',
    supported_person: 'Amara',
    hours: 1.5,
    date_started: '2026-05-18',
    date_completed: null,
    status: 'In Progress',
  },
  {
    task_name: 'Budget tracker reconciliation',
    owner: 'Justin',
    supported_person: 'Devon',
    hours: 6,
    date_started: '2026-05-19',
    date_completed: '2026-05-26',
    status: 'Completed',
  },
  {
    task_name: 'Kickoff workshop facilitation prep',
    owner: 'Kai',
    supported_person: 'Devon',
    hours: 3,
    date_started: '2026-05-27',
    date_completed: null,
    status: 'In Progress',
  },
];

// Reset the table so re-seeding is idempotent.
db.exec('DELETE FROM tasks;');
db.exec("DELETE FROM sqlite_sequence WHERE name = 'tasks';");

const insert = db.prepare(
  `INSERT INTO tasks (task_name, owner, supported_person, hours, date_started, date_completed, status)
   VALUES (@task_name, @owner, @supported_person, @hours, @date_started, @date_completed, @status)`
);

const insertMany = db.transaction((tasks) => {
  for (const task of tasks) insert.run(task);
});

insertMany(sampleTasks);

console.log(`Seeded ${sampleTasks.length} sample tasks into ascend.db`);
