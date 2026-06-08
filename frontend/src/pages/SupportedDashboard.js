import React, { useEffect, useState } from 'react';
import { getSupported } from '../api';

export default function SupportedDashboard() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSupported()
      .then((data) => {
        setRows(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="card">
      <h2>Supported People Dashboard</h2>
      <p className="subtitle">Each person who has had peer support tasks done for them.</p>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : rows.length === 0 ? (
        <p>No data yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Supported person</th>
              <th>Tasks completed for them</th>
              <th>Total tasks (incl. in progress)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.supported_person}>
                <td>{r.supported_person}</td>
                <td>{r.completed_tasks}</td>
                <td>{r.total_tasks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
