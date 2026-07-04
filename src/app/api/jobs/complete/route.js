import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { jobId, workerId, success, error, logs } = await request.json();

    if (!jobId || !workerId) {
      return NextResponse.json({ error: 'jobId and workerId are required' }, { status: 400 });
    }

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    let nextStatus = success ? 'COMPLETED' : 'FAILED';
    let newRetryCount = job.retryCount;

    if (!success && job.retryCount < job.maxRetries) {
      nextStatus = 'QUEUED'; // Re-queue the job
      newRetryCount += 1;
    } else if (!success && job.retryCount >= job.maxRetries) {
      nextStatus = 'DLQ'; // Dead Letter Queue
    }

    await prisma.$transaction(async (tx) => {
      // Update job status
      await tx.job.update({
        where: { id: jobId },
        data: {
          status: nextStatus,
          retryCount: newRetryCount
        }
      });

      // Update the execution record
      const execution = await tx.jobExecution.findFirst({
        where: { jobId, workerId, status: 'RUNNING' },
        orderBy: { startedAt: 'desc' }
      });

      if (execution) {
        await tx.jobExecution.update({
          where: { id: execution.id },
          data: {
            status: success ? 'COMPLETED' : 'FAILED',
            error: error || null,
            logs: logs || null,
            finishedAt: new Date()
          }
        });
      }
    });

    return NextResponse.json({ success: true, status: nextStatus });
  } catch (err) {
    console.error('Error completing job:', err);
    return NextResponse.json({ error: 'Failed to complete job' }, { status: 500 });
  }
}
