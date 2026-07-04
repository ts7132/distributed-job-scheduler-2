'use client';
import useSWR from 'swr';
import { Server, Activity, Clock, Cpu, Wifi, WifiOff } from 'lucide-react';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function WorkersPage() {
  const { data, error } = useSWR('/api/workers/heartbeat', fetcher, { refreshInterval: 3000 });

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Workers</h1>
          <p className="page-description">Monitor distributed worker nodes and their health status</p>
        </div>
      </div>

      {/* Worker Summary */}
      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap green"><Wifi size={20} /></div>
          </div>
          <div className="metric-value">{data?.workers?.length || 0}</div>
          <div className="metric-label">Online Workers</div>
        </div>
        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap yellow"><Cpu size={20} /></div>
          </div>
          <div className="metric-value">—</div>
          <div className="metric-label">Avg Load</div>
        </div>
        <div className="metric-card">
          <div className="metric-top-row">
            <div className="metric-icon-wrap red"><WifiOff size={20} /></div>
          </div>
          <div className="metric-value">0</div>
          <div className="metric-label">Offline Workers</div>
        </div>
      </div>

      {/* Worker Cards */}
      {!data ? (
        <div className="grid-2">
          {[1, 2].map(i => (
            <div key={i} className="card" style={{ padding: '24px' }}>
              <div className="skeleton" style={{ width: '50%', height: '20px', marginBottom: '12px' }} />
              <div className="skeleton" style={{ width: '80%', height: '14px', marginBottom: '20px' }} />
              <div className="skeleton" style={{ width: '100%', height: '60px' }} />
            </div>
          ))}
        </div>
      ) : data.workers.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Server size={28} /></div>
            <div className="empty-state-title">No active workers</div>
            <div className="empty-state-text">
              Start a worker by running <code style={{
                background: 'rgba(99,102,241,0.1)',
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '0.82rem',
                color: 'var(--accent-400)'
              }}>node worker.mjs</code> in your terminal.
            </div>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {data.workers.map(worker => {
            const lastHb = new Date(worker.lastHeartbeat);
            const msAgo = Date.now() - lastHb.getTime();
            const isActive = msAgo < 15000;

            return (
              <div key={worker.id} className={`card worker-card ${isActive ? 'online' : 'offline'}`}>
                <div style={{ padding: '24px' }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                      <div style={{
                        width: '48px', height: '48px',
                        borderRadius: 'var(--radius-md)',
                        background: isActive ? 'var(--success-bg)' : 'var(--danger-bg)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Server size={24} color={isActive ? 'var(--success-400)' : 'var(--danger-400)'} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>
                          {worker.hostname}
                        </h3>
                        <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {worker.id}
                        </p>
                      </div>
                    </div>
                    <span className={`status-badge ${isActive ? 'completed' : 'failed'}`}>
                      <span className="status-dot"></span>
                      {isActive ? 'Online' : 'Offline'}
                    </span>
                  </div>

                  {/* Stats */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    padding: '16px',
                    background: 'rgba(0,0,0,0.15)',
                    borderRadius: 'var(--radius-md)',
                  }}>
                    <div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Activity size={12} /> Status
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: isActive ? 'var(--success-400)' : 'var(--danger-400)' }}>
                        {worker.status}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> Last Heartbeat
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {Math.floor(msAgo / 1000)}s ago
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
