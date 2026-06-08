import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTask } from '../api';

const emptyForm = {
  task_name: '',
  owner: '',
  supported_person: '',
  hours: '',
  date_started: '',
  date_completed: '',
};

export default function TaskForm() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await createTask({
        ...form,
        hours: form.hours === '' ? 0 : Number(form.hours),
        // Status is derived server-side: a completion date means Completed.
        date_completed: form.date_completed || null,
      });
      navigate('/tasks');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <section className="card">
      <h2>Log a New Task</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Task name
          <input type="text" value={form.task_name} onChange={update('task_name')} required />
        </label>

        <label>
          Task owner (doing the work)
          <input type="text" value={form.owner} onChange={update('owner')} required />
        </label>

        <label>
          Person being supported
          <input
            type="text"
            value={form.supported_person}
            onChange={update('supported_person')}
            required
          />
        </label>

        <label>
          Hours invested
          <input
            type="number"
            min="0"
            step="0.25"
            value={form.hours}
            onChange={update('hours')}
          />
        </label>

        <label>
          Date started
          <input type="date" value={form.date_started} onChange={update('date_started')} required />
        </label>

        <label>
          Date completed <span className="hint">(leave blank if still in progress)</span>
          <input type="date" value={form.date_completed} onChange={update('date_completed')} />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Add Task'}
        </button>
      </form>
    </section>
  );
}
