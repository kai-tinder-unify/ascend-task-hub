import React, { useEffect, useRef, useState } from 'react';
import { getTasks, updateTask } from '../api';

const FILTERS = ['All', 'In Progress', 'Completed'];

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    getTasks(filter === 'All' ? undefined : filter)
      .then((data) => {
        setTasks(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  return (
    <section className="card">
      <div className="list-header">
        <h2>All Tasks</h2>
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={filter === f ? 'filter active' : 'filter'}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Owner</th>
              <th>Supporting</th>
              <th>Hours</th>
              <th>Started</th>
              <th>Completed</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <TaskRow key={t.id} task={t} onSaved={load} onError={setError} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function TaskRow({ task, onSaved, onError }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);
  const [saving, setSaving] = useState(false);
  const rowRef = useRef(null);

  // Resync the draft whenever the underlying task changes (e.g. after a reload).
  useEffect(() => {
    if (!editing) setDraft(task);
  }, [task, editing]);

  function startEdit() {
    setDraft(task);
    setEditing(true);
  }

  function setField(field) {
    return (e) => setDraft({ ...draft, [field]: e.target.value });
  }

  // Status is derived purely from whether a completion date is present.
  const draftStatus = draft.date_completed ? 'Completed' : 'In Progress';

  async function commit() {
    if (saving) return;

    const payload = {
      task_name: draft.task_name,
      owner: draft.owner,
      supported_person: draft.supported_person,
      hours: draft.hours === '' ? 0 : Number(draft.hours),
      date_started: draft.date_started,
      date_completed: draft.date_completed || null,
    };

    // Nothing changed — just leave edit mode without a network call.
    const unchanged =
      payload.task_name === task.task_name &&
      payload.owner === task.owner &&
      payload.supported_person === task.supported_person &&
      payload.hours === task.hours &&
      payload.date_started === task.date_started &&
      (payload.date_completed || null) === (task.date_completed || null);

    if (unchanged) {
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      await updateTask(task.id, payload);
      setEditing(false);
      onError('');
      onSaved();
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    setDraft(task);
    setEditing(false);
  }

  // Save when focus leaves the row entirely (clicking off).
  function handleBlur(e) {
    if (rowRef.current && !rowRef.current.contains(e.relatedTarget)) {
      commit();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
  }

  if (!editing) {
    return (
      <tr onDoubleClick={startEdit}>
        <td>{task.task_name}</td>
        <td>{task.owner}</td>
        <td>{task.supported_person}</td>
        <td>{task.hours}</td>
        <td>{task.date_started}</td>
        <td>{task.date_completed || '—'}</td>
        <td>
          <span className={task.status === 'Completed' ? 'badge done' : 'badge progress'}>
            {task.status}
          </span>
        </td>
        <td className="actions">
          <button className="link-btn" onClick={startEdit}>
            Edit
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr ref={rowRef} className="editing-row" onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <td>
        <input className="cell-input wide" value={draft.task_name} onChange={setField('task_name')} autoFocus />
      </td>
      <td>
        <input className="cell-input" value={draft.owner} onChange={setField('owner')} />
      </td>
      <td>
        <input
          className="cell-input"
          value={draft.supported_person}
          onChange={setField('supported_person')}
        />
      </td>
      <td>
        <input
          className="cell-input narrow"
          type="number"
          min="0"
          step="0.25"
          value={draft.hours}
          onChange={setField('hours')}
        />
      </td>
      <td>
        <input
          className="cell-input"
          type="date"
          value={draft.date_started}
          onChange={setField('date_started')}
        />
      </td>
      <td>
        <input
          className="cell-input"
          type="date"
          value={draft.date_completed || ''}
          onChange={setField('date_completed')}
        />
      </td>
      <td>
        <span className={draftStatus === 'Completed' ? 'badge done' : 'badge progress'}>
          {draftStatus}
        </span>
      </td>
      <td className="actions">
        <span className="edit-hint">{saving ? 'Saving…' : 'Enter to save · Esc to cancel'}</span>
      </td>
    </tr>
  );
}
