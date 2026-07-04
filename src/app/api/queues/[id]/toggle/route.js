import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const { isPaused } = await request.json();

    const queue = await prisma.queue.update({
      where: { id },
      data: { isPaused }
    });

    return NextResponse.json(queue);
  } catch (error) {
    console.error('Error toggling queue:', error);
    return NextResponse.json({ error: 'Failed to toggle queue' }, { status: 500 });
  }
}
