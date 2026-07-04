import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { workerId, maxJobs } = await request.json();
    const limit = maxJobs || 1;

    if (!workerId) {
      return NextResponse.json({ error: 'workerId is required' }, { status: 400 });
    }

    // Step 1: Find available jobs
    const availableJobs = await prisma.job.findMany({
      where: {
        status: { in: ['QUEUED'] }, // Also check SCHEDULED if runAt <= now in a real system
        queue: { isPaused: false }
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' }
      ],
      take: limit
    });

    if (availableJobs.length === 0) {
      return NextResponse.json({ jobs: [] });
    }

    // Step 2: Atomically claim them
    const jobIds = availableJobs.map(j => j.id);
    
    // In SQLite, we use a simple transaction. In Postgres, we'd use SELECT FOR UPDATE SKIP LOCKED
    await prisma.$transaction(async (tx) => {
      await tx.job.updateMany({
        where: { id: { in: jobIds }, status: 'QUEUED' },
        data: { status: 'CLAIMED' }
      });
      
      // Create execution logs
      const executions = jobIds.map(jobId => ({
        jobId,
        workerId,
        status: 'RUNNING'
      }));
      
      await tx.jobExecution.createMany({
        data: executions
      });
    });

    // Update job status to running in memory before returning to worker
    const claimedJobs = await prisma.job.findMany({
      where: { id: { in: jobIds } }
    });

    return NextResponse.json({ jobs: claimedJobs });
  } catch (error) {
    console.error('Error claiming jobs:', error);
    return NextResponse.json({ error: 'Failed to claim jobs' }, { status: 500 });
  }
}
