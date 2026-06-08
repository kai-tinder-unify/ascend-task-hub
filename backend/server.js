const express = require('express');
const cors = require('cors');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// All task-related endpoints live under /api/tasks.
app.use('/api/tasks', tasksRouter);

// Simple health check.
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Ascend Task Hub backend running on http://localhost:${PORT}`);
});
