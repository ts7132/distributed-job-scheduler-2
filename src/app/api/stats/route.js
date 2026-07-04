import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalJobs,
      completedJobs,
      failedJobs,
      queuedJobs,
      activeWorkers
    ] = await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: { status: 'COMPLETED' } }),
      prisma.job.count({ where: { status: { in: ['FAILED', 'DLQ'] } } }),
      prisma.job.count({ where: { status: 'QUEUED' } }),
      prisma.worker.count({ 
        where: { 
          lastHeartbeat: { gte: new Date(Date.now() - 5 * 60 * 1000) } 
        } 
      })
    ]);

    // Calculate throughput for the last 24 hours
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentExecutions = await prisma.jobExecution.findMany({
      where: {
        startedAt: { gte: yesterday }
      },
      select: {
        startedAt: true,
        status: true
      }
    });

    // Group executions by hour for chart
    const throughputMap = {};
    for (let i = 0; i < 24; i++) {
      const h = new Date(Date.now() - i * 60 * 60 * 1000).getHours();
      throughputMap[`${h}:00`] = { time: `${h}:00`, completed: 0, failed: 0 };
    }

    recentExecutions.forEach(ex => {
      const h = ex.startedAt.getHours();
      const key = `${h}:00`;
      if (throughputMap[key]) {
        if (ex.status === 'COMPLETED') throughputMap[key].completed++;
        else if (ex.status === 'FAILED') throughputMap[key].failed++;
      }
    });

    const chartData = Object.values(throughputMap).reverse();

    return NextResponse.json({
      metrics: {
        totalJobs,
        completedJobs,
        failedJobs,
        queuedJobs,
        activeWorkers
      },
      chartData
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
