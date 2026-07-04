'use client';
import useSWR from 'swr';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import {
  Activity, CheckCircle, XCircle, Clock, Server,
  TrendingUp, AlertTriangle, Layers
} from 'lucide-react';

const fetcher = (url) => fetch(url).then((res) => res.json());

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div style={{
      background: '#161e2e',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '10px',
      padding: '14px 18px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <p style={{ fontSize: '0.75rem', color: '#8899a6', marginBottom: '8px' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ fontSize: '0.85rem', color: entry.color, fontWeight: 600 }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { data, error, isLoading } = useSWR('/api/stats', fetcher, { refreshInterval: 2000 });
  const { data: recentJobs } = useSWR('/api/jobs?limit=5', fetcher, { refreshInterval: 3000 });
  const { data: queueData } = useSWR('/api/queues', fetcher, { refreshInterval: 5000 });

  if (isLoading) {
    return (
      <div className="page-wrapper">
        <div className="page-header">
          <div className="page-header-left">
            <h1 className="page-title">Dashboard</h1>
            <p className="page-description">Loading system metrics...</p>
          </div>
        </div>
        <div className="metrics-grid">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="metric-card">
              <div className="skeleton" style={{ width: '40px', height: '40px', marginBottom: '16px' }} />
              <div className="skeleton" style={{ width: '80px', height: '32px', marginBottom: '8px' }} />
              <div className="skeleton" style={{ width: '100px', height: '14px' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper">
        <div className="empty-state">
          <div className="empty-state-icon"><AlertTriangle size={28} /></div>
          <div className="empty-state-title">Connection Error</div>
          <div className="empty-state-text">Could not load dashboard data. Please check the API server.</div>
        </div>
      </div>
    );
  }

  const { metrics, chartData } = data;
  const successRate = metrics.totalJobs > 0
    ? ((metrics.completedJobs / metrics.totalJobs) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">Real-time overview of your distributed job scheduler</p>
        </div>
        <div className="page-header-actions">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={14} />
            Auto-refreshing every 2s
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap blue"><Layers size={20} /></div>
            <span className="metric-change positive">Live</span>
          </div>
          <div className="metric-value">{metrics.totalJobs.toLocaleString()}</div>
          <div className="metric-label">Total Jobs</div>
        </div>

        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap yellow"><Clock size={20} /></div>
          </div>
          <div className="metric-value">{metrics.queuedJobs.toLocaleString()}</div>
          <div className="metric-label">Queued</div>
        </div>

        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap green"><CheckCircle size={20} /></div>
          </div>
          <div className="metric-value">{metrics.completedJobs.toLocaleString()}</div>
          <div className="metric-label">Completed</div>
        </div>

        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap red"><XCircle size={20} /></div>
          </div>
          <div className="metric-value">{metrics.failedJobs.toLocaleString()}</div>
          <div className="metric-label">Failed / DLQ</div>
        </div>

        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap purple"><Server size={20} /></div>
          </div>
          <div className="metric-value">{metrics.activeWorkers}</div>
          <div className="metric-label">Active Workers</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Execution Throughput (24h)</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--success-400)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <TrendingUp size={14} /> {successRate}% success
            </span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis
                    dataKey="time"
                    stroke="transparent"
                    tick={{ fill: '#5c6f7e', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="transparent"
                    tick={{ fill: '#5c6f7e', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone" dataKey="completed" name="Completed"
                    stroke="#10b981" strokeWidth={2}
                    fill="url(#gradCompleted)"
                  />
                  <Area
                    type="monotone" dataKey="failed" name="Failed"
                    stroke="#ef4444" strokeWidth={2}
                    fill="url(#gradFailed)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Queue Distribution</span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              {queueData && queueData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={queueData.map(q => ({ name: q.name, jobs: q._count?.jobs || 0, priority: q.priority }))} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" stroke="transparent" tick={{ fill: '#5c6f7e', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis stroke="transparent" tick={{ fill: '#5c6f7e', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="jobs" name="Jobs" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: '40px' }}>
                  <div className="empty-state-text">Create queues to see distribution</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Jobs */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Jobs</span>
          <a href="/jobs" className="btn btn-ghost btn-sm">View All →</a>
        </div>
        <div className="card-body-flush">
          {recentJobs && recentJobs.jobs && recentJobs.jobs.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Queue</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Retries</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.jobs.map(job => (
                  <tr key={job.id}>
                    <td className="mono">{job.id.substring(0, 8)}</td>
                    <td className="table-cell-primary">{job.queue?.name || '—'}</td>
                    <td>
                      <span className={`status-badge ${job.status.toLowerCase()}`}>
                        <span className="status-dot"></span>
                        {job.status}
                      </span>
                    </td>
                    <td><span className="priority-badge">{job.priority}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{job.retryCount}/{job.maxRetries}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(job.createdAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state" style={{ padding: '40px' }}>
              <div className="empty-state-icon"><Activity size={24} /></div>
              <div className="empty-state-text">No jobs yet. Create a queue and enqueue jobs to get started.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
