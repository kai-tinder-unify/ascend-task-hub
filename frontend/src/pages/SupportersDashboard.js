import React, { useEffect, useState } from 'react';
import { getSupporters } from '../api';

export default function SupportersDashboard() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSupporters()
      .then((data) => {
        setRows(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="card">
      <h2>Supporters Dashboard</h2>
      <p className="subtitle">Task owners — how much peer support they've taken on.</p>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : rows.length === 0 ? (
        <p>No data yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Supporter</th>
              <th>Tasks taken on</th>
              <th>Total hours invested</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.owner}>
                <td>{r.owner}</td>
                <td>{r.task_count}</td>
                <td>{r.total_hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
