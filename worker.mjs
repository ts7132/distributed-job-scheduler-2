import crypto from 'crypto';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:3000/api';
const WORKER_ID = `worker-${crypto.randomUUID().slice(0, 8)}`;
const HOSTNAME = process.env.HOSTNAME || 'local-worker';

console.log(`Starting worker: ${WORKER_ID} on ${HOSTNAME}`);

// Simulated job execution logic
async function executeJob(job) {
  return new Promise((resolve, reject) => {
    // Simulate some work taking 1-3 seconds
    const duration = Math.floor(Math.random() * 2000) + 1000;
    
    setTimeout(() => {
      // 10% chance to simulate a random failure
      if (Math.random() < 0.1) {
        return reject(new Error('Random network failure occurred during job processing.'));
      }
      
      resolve(`Successfully processed job ${job.id}. Payload: ${job.payload}`);
    }, duration);
  });
}

async function heartbeat() {
  try {
    await fetch(`${API_BASE}/workers/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workerId: WORKER_ID, hostname: HOSTNAME })
    });
  } catch (err) {
    console.error('Failed to send heartbeat:', err.message);
  }
}

async function poll() {
  try {
    // 1. Claim Jobs
    const claimRes = await fetch(`${API_BASE}/jobs/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workerId: WORKER_ID, maxJobs: 2 })
    });
    
    if (!claimRes.ok) throw new Error('Claim API error');
    
    const { jobs } = await claimRes.json();
    
    if (jobs && jobs.length > 0) {
      console.log(`[${new Date().toISOString()}] Claimed ${jobs.length} jobs.`);
      
      // 2. Execute Jobs concurrently
      await Promise.all(jobs.map(async (job) => {
        let success = true;
        let logs = '';
        let error = '';
        
        try {
          logs = await executeJob(job);
          console.log(`  ✓ Completed ${job.id}`);
        } catch (err) {
          success = false;
          error = err.message;
          console.log(`  ✗ Failed ${job.id}: ${error}`);
        }
        
        // 3. Mark as complete
        await fetch(`${API_BASE}/jobs/complete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId: job.id,
            workerId: WORKER_ID,
            success,
            error,
            logs
          })
        });
      }));
    }
  } catch (err) {
    console.error('Polling error:', err.message);
  }
  
  // Continue polling (using setTimeout to avoid call stack size exceeded)
  setTimeout(poll, 2000);
}

// Start processes
setInterval(heartbeat, 5000); // Heartbeat every 5s
heartbeat();
poll();
