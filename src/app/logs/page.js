'use client';
import useSWR from 'swr';
import { FileText, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function LogsPage() {
  const { data, error } = useSWR('/api/logs', fetcher, { refreshInterval: 3000 });

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Execution Logs</h1>
          <p className="page-description">Detailed execution history, retry attempts, and error traces</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body-flush">
          {error ? (
            <div className="empty-state">
              <div className="empty-state-title">Could not load logs</div>
            </div>
          ) : !data ? (
            <div style={{ padding: '24px' }}>
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton" style={{ width: '100%', height: '52px', marginBottom: '8px' }} />
              ))}
            </div>
          ) : data.logs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FileText size={24} /></div>
              <div className="empty-state-title">No execution logs yet</div>
              <div className="empty-state-text">Logs appear here as workers claim and process jobs.</div>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Execution ID</th>
                  <th>Job ID</th>
                  <th>Worker</th>
                  <th>Status</th>
                  <th>Started</th>
                  <th>Finished</th>
                  <th>Error</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map(log => (
                  <tr key={log.id}>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {log.id.substring(0, 8)}
                    </td>
                    <td className="mono" style={{ color: 'var(--text-secondary)' }}>
                      {log.jobId.substring(0, 8)}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {log.workerId ? log.workerId.substring(0, 12) : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${log.status.toLowerCase()}`}>
                        <span className="status-dot"></span>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(log.startedAt).toLocaleString()}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {log.finishedAt ? new Date(log.finishedAt).toLocaleString() : '—'}
                    </td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem', color: log.error ? 'var(--danger-400)' : 'var(--text-muted)' }}>
                      {log.error || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
