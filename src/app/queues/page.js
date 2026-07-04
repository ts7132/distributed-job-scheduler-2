'use client';
import useSWR from 'swr';
import { useState } from 'react';
import { Plus, Pause, Play, Trash2, MoreVertical, ListTodo } from 'lucide-react';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function QueuesPage() {
  const { data: queues, error, mutate } = useSWR('/api/queues', fetcher, { refreshInterval: 5000 });
  const [showModal, setShowModal] = useState(false);
  const [newQueue, setNewQueue] = useState({ name: '', priority: 0, concurrencyLimit: 5 });

  const handleCreate = async (e) => {
    e.preventDefault();
    await fetch('/api/queues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newQueue, projectId: 'demo-project-id' })
    });
    setShowModal(false);
    setNewQueue({ name: '', priority: 0, concurrencyLimit: 5 });
    mutate();
  };

  const handleEnqueueJob = async (queueId) => {
    const taskTypes = ['email.send', 'report.generate', 'image.resize', 'data.sync', 'notification.push'];
    const task = taskTypes[Math.floor(Math.random() * taskTypes.length)];
    await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        queueId,
        payload: JSON.stringify({ task, userId: `user-${Math.floor(Math.random() * 1000)}`, timestamp: Date.now() }),
        priority: Math.floor(Math.random() * 5),
      })
    });
    mutate();
  };

  const handleTogglePause = async (queueId, isPaused) => {
    await fetch(`/api/queues/${queueId}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPaused: !isPaused })
    });
    mutate();
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Queues</h1>
          <p className="page-description">Configure and manage your job queues</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Queue
          </button>
        </div>
      </div>

      {/* Queue Cards Grid */}
      {!queues ? (
        <div className="grid-3">
          {[1,2,3].map(i => (
            <div key={i} className="card" style={{ padding: '24px' }}>
              <div className="skeleton" style={{ width: '60%', height: '20px', marginBottom: '16px' }} />
              <div className="skeleton" style={{ width: '40%', height: '14px', marginBottom: '24px' }} />
              <div className="skeleton" style={{ width: '100%', height: '40px' }} />
            </div>
          ))}
        </div>
      ) : queues.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><ListTodo size={28} /></div>
            <div className="empty-state-title">No queues yet</div>
            <div className="empty-state-text">Create your first queue to start scheduling jobs.</div>
            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowModal(true)}>
              <Plus size={16} /> Create Queue
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {queues.map(queue => (
            <div key={queue.id} className="card" style={{ padding: '0' }}>
              <div style={{ padding: '22px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{queue.name}</h3>
                  <span className={`status-badge ${queue.isPaused ? 'failed' : 'completed'}`}>
                    <span className="status-dot"></span>
                    {queue.isPaused ? 'Paused' : 'Active'}
                  </span>
                </div>
                <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{queue.id.substring(0, 16)}...</p>
              </div>

              <div style={{ padding: '18px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Jobs</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{queue._count?.jobs || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Priority</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{queue.priority}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Concurrency</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{queue.concurrencyLimit}</div>
                </div>
              </div>

              <div style={{ padding: '14px 24px 18px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleEnqueueJob(queue.id)}>
                  <Plus size={14} /> Add Job
                </button>
                <button className="btn btn-secondary btn-sm btn-icon" onClick={() => handleTogglePause(queue.id, queue.isPaused)}>
                  {queue.isPaused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Queue Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Queue</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="form-group">
                  <label className="form-label">Queue Name</label>
                  <input
                    className="form-input"
                    required
                    placeholder="e.g. email-notifications"
                    value={newQueue.name}
                    onChange={e => setNewQueue({ ...newQueue, name: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <input
                      className="form-input"
                      type="number"
                      value={newQueue.priority}
                      onChange={e => setNewQueue({ ...newQueue, priority: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Concurrency Limit</label>
                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      value={newQueue.concurrencyLimit}
                      onChange={e => setNewQueue({ ...newQueue, concurrencyLimit: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Queue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
