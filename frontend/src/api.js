// Thin wrapper around fetch for the backend API.
// Requests use relative URLs so the dev-server proxy forwards them to :3001.

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getTasks(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return fetch(`/api/tasks${query}`).then(handle);
}

export function createTask(task) {
  return fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  }).then(handle);
}

export function updateTask(id, task) {
  return fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  }).then(handle);
}

export function getSupporters() {
  return fetch('/api/tasks/dashboards/supporters').then(handle);
}

export function getSupported() {
  return fetch('/api/tasks/dashboards/supported').then(handle);
}
