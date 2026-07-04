import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { jobId } = await request.json();

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.status !== 'FAILED' && job.status !== 'DLQ') {
      return NextResponse.json({ error: 'Only FAILED or DLQ jobs can be retried' }, { status: 400 });
    }

    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'QUEUED',
        retryCount: 0,
      }
    });

    return NextResponse.json({ success: true, message: 'Job re-queued for retry' });
  } catch (error) {
    console.error('Error retrying job:', error);
    return NextResponse.json({ error: 'Failed to retry job' }, { status: 500 });
  }
}
