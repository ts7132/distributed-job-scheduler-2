'use client';
import { Settings as SettingsIcon, Shield, Bell, Database, Info } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Settings</h1>
          <p className="page-description">Configure system parameters and access controls</p>
        </div>
      </div>

      {/* General Settings */}
      <div className="settings-section">
        <h2 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SettingsIcon size={18} /> General
        </h2>
        <div className="card">
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '2px' }}>Default Retry Strategy</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Configure the default retry policy for new jobs</div>
              </div>
              <select className="form-select" style={{ width: '200px' }} defaultValue="exponential">
                <option value="fixed">Fixed Delay</option>
                <option value="linear">Linear Backoff</option>
                <option value="exponential">Exponential Backoff</option>
              </select>
            </div>
            <div style={{ borderTop: '1px solid var(--border-subtle)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '2px' }}>Max Retries (Default)</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Number of retry attempts before sending to DLQ</div>
              </div>
              <input className="form-input" type="number" defaultValue={3} style={{ width: '100px' }} />
            </div>
            <div style={{ borderTop: '1px solid var(--border-subtle)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '2px' }}>Worker Heartbeat Interval</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>How often workers should send heartbeat signals</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input className="form-input" type="number" defaultValue={5} style={{ width: '80px' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>seconds</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Access Control */}
      <div className="settings-section">
        <h2 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Shield size={18} /> Role-Based Access Control
        </h2>
        <div className="card">
          <div style={{ padding: '24px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Create Queues</th>
                  <th>Manage Jobs</th>
                  <th>View Logs</th>
                  <th>Admin Panel</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="table-cell-primary">Admin</td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                </tr>
                <tr>
                  <td className="table-cell-primary">User</td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge failed"><span className="status-dot"></span>No</span></td>
                </tr>
                <tr>
                  <td className="table-cell-primary">Viewer</td>
                  <td><span className="status-badge failed"><span className="status-dot"></span>No</span></td>
                  <td><span className="status-badge failed"><span className="status-dot"></span>No</span></td>
                  <td><span className="status-badge completed"><span className="status-dot"></span>Yes</span></td>
                  <td><span className="status-badge failed"><span className="status-dot"></span>No</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* System Info */}
      <div className="settings-section">
        <h2 className="settings-section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info size={18} /> System Information
        </h2>
        <div className="card">
          <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px' }}>Framework</div>
              <div style={{ fontWeight: 600 }}>Next.js (App Router)</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px' }}>Database</div>
              <div style={{ fontWeight: 600 }}>SQLite via Prisma ORM</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px' }}>Real-time Updates</div>
              <div style={{ fontWeight: 600 }}>SWR Polling (2s interval)</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: '4px' }}>Worker Protocol</div>
              <div style={{ fontWeight: 600 }}>HTTP Polling + Heartbeat</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
