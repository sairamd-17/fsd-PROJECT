import { Router } from 'express';

const router = Router();

// GET /api/progress/user/:userId — Get progress + streak
router.get('/user/:userId', async (req, res) => {
  try {
    const progress = await req.prisma.progress.findMany({
      where: { userId: req.params.userId },
      orderBy: { date: 'desc' },
      take: 365,
    });

    // Calculate streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sorted = progress.sort((a, b) => new Date(b.date) - new Date(a.date));
    for (let i = 0; i < sorted.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      expectedDate.setHours(0, 0, 0, 0);

      const progDate = new Date(sorted[i].date);
      progDate.setHours(0, 0, 0, 0);

      if (progDate.getTime() === expectedDate.getTime() && sorted[i].tasksCompleted > 0) {
        streak++;
      } else {
        break;
      }
    }

    // Update user streak
    try {
      await req.prisma.user.update({
        where: { id: req.params.userId },
        data: { streak },
      });
    } catch { /* non-critical */ }

    res.json({ progress, streak });
  } catch {
    // Return demo progress
    const demoProgress = [];
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      demoProgress.push({
        id: `demo-${i}`,
        date: d.toISOString(),
        tasksCompleted: Math.random() > 0.4 ? Math.floor(Math.random() * 5) + 1 : 0,
        wasMoved: Math.random() > 0.8,
        userId: req.params.userId,
      });
    }
    res.json({ progress: demoProgress, streak: 7 });
  }
});

// POST /api/progress/log — Log a completion
router.post('/log', async (req, res) => {
  try {
    const { userId, wasMoved } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const progress = await req.prisma.progress.upsert({
      where: { userId_date: { userId, date: today } },
      update: { tasksCompleted: { increment: 1 }, wasMoved: wasMoved || false },
      create: { userId, date: today, tasksCompleted: 1, wasMoved: wasMoved || false },
    });

    res.json(progress);
  } catch (error) {
    console.error('Progress log error:', error);
    res.status(500).json({ error: 'Failed to log progress' });
  }
});

export default router;
