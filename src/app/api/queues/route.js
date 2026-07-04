import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    
    let where = {};
    if (projectId) where.projectId = projectId;

    const queues = await prisma.queue.findMany({
      where,
      include: {
        _count: {
          select: { jobs: true }
        }
      },
      orderBy: { priority: 'desc' }
    });

    return NextResponse.json(queues);
  } catch (error) {
    console.error('Error fetching queues:', error);
    return NextResponse.json({ error: 'Failed to fetch queues' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, projectId, priority, concurrencyLimit } = body;

    if (!name || !projectId) {
      return NextResponse.json({ error: 'Name and projectId are required' }, { status: 400 });
    }

    const queue = await prisma.queue.create({
      data: {
        name,
        projectId,
        priority: priority || 0,
        concurrencyLimit: concurrencyLimit || 5
      }
    });

    return NextResponse.json(queue, { status: 201 });
  } catch (error) {
    console.error('Error creating queue:', error);
    return NextResponse.json({ error: 'Failed to create queue' }, { status: 500 });
  }
}
