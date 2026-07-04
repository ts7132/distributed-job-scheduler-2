'use client';
import useSWR from 'swr';
import { useState } from 'react';
import { RefreshCw, Search, Filter, Activity, ChevronDown, RotateCcw } from 'lucide-react';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function JobExplorer() {
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const limit = 15;

  const url = `/api/jobs?limit=${limit}&skip=${page * limit}${filter ? `&status=${filter}` : ''}`;
  const { data, error, mutate } = useSWR(url, fetcher, { refreshInterval: 3000 });

  const handleRetry = async (jobId) => {
    await fetch('/api/jobs/retry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId })
    });
    mutate();
  };

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Job Explorer</h1>
          <p className="page-description">
            Inspect, filter, and manage all jobs across your queues
            {data && <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>({data.total} total)</span>}
          </p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => mutate()}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Filter size={16} color="var(--text-muted)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Status:</span>
          {['', 'QUEUED', 'CLAIMED', 'RUNNING', 'COMPLETED', 'FAILED', 'DLQ'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => { setFilter(s); setPage(0); }}
              style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Table */}
      <div className="card">
        <div className="card-body-flush">
          {error ? (
            <div className="empty-state">
              <div className="empty-state-title">Failed to load jobs</div>
            </div>
          ) : !data ? (
            <div style={{ padding: '24px' }}>
              {[1,2,3,4,5].map(i => (
                <div key={i} className="skeleton" style={{ width: '100%', height: '48px', marginBottom: '8px' }} />
              ))}
            </div>
          ) : data.jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Search size={24} /></div>
              <div className="empty-state-title">No jobs found</div>
              <div className="empty-state-text">
                {filter ? `No jobs with status "${filter}".` : 'Enqueue jobs from the Queues page to see them here.'}
              </div>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Queue</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Retries</th>
                  <th>Scheduled</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.jobs.map(job => {
                  let payload = {};
                  try { payload = JSON.parse(job.payload); } catch {}
                  return (
                    <tr key={job.id}>
                      <td>
                        <div className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {job.id.substring(0, 8)}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {payload.task || 'custom'}
                        </div>
                      </td>
                      <td className="table-cell-primary">{job.queue?.name || '—'}</td>
                      <td>
                        <span className={`status-badge ${job.status.toLowerCase()}`}>
                          <span className="status-dot"></span>
                          {job.status}
                        </span>
                      </td>
                      <td><span className="priority-badge">{job.priority}</span></td>
                      <td>
                        <span style={{ color: job.retryCount > 0 ? 'var(--warning-400)' : 'var(--text-muted)' }}>
                          {job.retryCount}/{job.maxRetries}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {job.runAt ? new Date(job.runAt).toLocaleString() : '—'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(job.createdAt).toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {(job.status === 'FAILED' || job.status === 'DLQ') && (
                          <button className="btn btn-ghost btn-sm" onClick={() => handleRetry(job.id)}>
                            <RotateCcw size={14} /> Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {data && data.total > limit && (
          <div style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing {page * limit + 1}–{Math.min((page + 1) * limit, data.total)} of {data.total}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                ← Prev
              </button>
              <button className="btn btn-secondary btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
