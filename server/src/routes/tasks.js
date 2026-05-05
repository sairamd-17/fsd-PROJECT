import { Router } from 'express';
import { rescheduleOverdueTasks } from '../scheduler.js';

const router = Router();

// Get all tasks for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const tasks = await req.prisma.task.findMany({
      where: { userId: req.params.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create task
router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, scheduledDate, userId } = req.body;
    const task = await req.prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
        userId,
      },
    });
    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, scheduledDate, moved } = req.body;
    const task = await req.prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(scheduledDate && { scheduledDate: new Date(scheduledDate) }),
        ...(moved !== undefined && { moved }),
      },
    });
    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    await req.prisma.task.delete({ where: { id: req.params.id } });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// Trigger manual reschedule
router.post('/reschedule', async (req, res) => {
  try {
    const updated = await rescheduleOverdueTasks(req.prisma);
    res.json({ message: `Rescheduled ${updated.length} tasks`, tasks: updated });
  } catch (error) {
    console.error('Error rescheduling:', error);
    res.status(500).json({ error: 'Failed to reschedule tasks' });
  }
});

export default router;
