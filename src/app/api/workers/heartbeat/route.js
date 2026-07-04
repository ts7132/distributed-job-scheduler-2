import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { workerId, hostname } = await request.json();

    if (!workerId || !hostname) {
      return NextResponse.json({ error: 'workerId and hostname are required' }, { status: 400 });
    }

    const worker = await prisma.worker.upsert({
      where: { id: workerId },
      update: {
        lastHeartbeat: new Date(),
        status: 'ONLINE'
      },
      create: {
        id: workerId,
        hostname,
        status: 'ONLINE'
      }
    });

    return NextResponse.json({ success: true, worker });
  } catch (error) {
    console.error('Error worker heartbeat:', error);
    return NextResponse.json({ error: 'Failed to process heartbeat' }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Return all online workers (heartbeat within last 5 minutes)
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const workers = await prisma.worker.findMany({
      where: {
        lastHeartbeat: { gte: fiveMinsAgo }
      },
      orderBy: { lastHeartbeat: 'desc' }
    });

    return NextResponse.json({ workers });
  } catch (error) {
    console.error('Error fetching workers:', error);
    return NextResponse.json({ error: 'Failed to fetch workers' }, { status: 500 });
  }
}
