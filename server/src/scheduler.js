import cron from 'node-cron';

/**
 * The "Strict" Scheduler
 * Runs every day at midnight to reschedule overdue tasks.
 * Logic: Find all tasks where status === 'TODO' and scheduled_date < TODAY.
 * Action: Update scheduled_date to TODAY and mark as "moved".
 */
export function startScheduler(prisma) {
  // Run at midnight every day
  cron.schedule('0 0 * * *', async () => {
    console.log('⏰ Running Strict Scheduler...');
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const overdueTasks = await prisma.task.findMany({
        where: {
          status: { in: ['TODO', 'IN_PROGRESS'] },
          scheduledDate: { lt: today },
        },
      });

      if (overdueTasks.length === 0) {
        console.log('✅ No overdue tasks found.');
        return;
      }

      const now = new Date();
      for (const task of overdueTasks) {
        await prisma.task.update({
          where: { id: task.id },
          data: {
            scheduledDate: now,
            moved: true,
          },
        });
      }

      console.log(`⏳ Moved ${overdueTasks.length} overdue task(s) to today.`);
    } catch (error) {
      console.error('❌ Scheduler error:', error);
    }
  });

  console.log('📅 Strict Scheduler initialized (runs daily at midnight).');
}

/**
 * Manual trigger for rescheduling overdue tasks (for API usage).
 */
export async function rescheduleOverdueTasks(prisma) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = await prisma.task.findMany({
    where: {
      status: { in: ['TODO', 'IN_PROGRESS'] },
      scheduledDate: { lt: today },
    },
  });

  const now = new Date();
  const updated = [];

  for (const task of overdueTasks) {
    const updatedTask = await prisma.task.update({
      where: { id: task.id },
      data: {
        scheduledDate: now,
        moved: true,
      },
    });
    updated.push(updatedTask);
  }

  return updated;
}
