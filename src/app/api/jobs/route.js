import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const queueId = searchParams.get('queueId');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const skip = parseInt(searchParams.get('skip') || '0', 10);

    let where = {};
    if (queueId) where.queueId = queueId;
    if (status) where.status = status;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        include: { queue: true }
      }),
      prisma.job.count({ where })
    ]);

    return NextResponse.json({ jobs, total, limit, skip });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { queueId, payload, priority, runAt, maxRetries } = body;

    if (!queueId || !payload) {
      return NextResponse.json({ error: 'queueId and payload are required' }, { status: 400 });
    }

    const job = await prisma.job.create({
      data: {
        queueId,
        payload: typeof payload === 'string' ? payload : JSON.stringify(payload),
        priority: priority || 0,
        runAt: runAt ? new Date(runAt) : null,
        maxRetries: maxRetries || 3,
        status: runAt ? 'SCHEDULED' : 'QUEUED'
      }
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error('Error enqueuing job:', error);
    return NextResponse.json({ error: 'Failed to enqueue job' }, { status: 500 });
  }
}
