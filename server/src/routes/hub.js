import { Router } from 'express';

const router = Router();

// GET /api/hub/leaderboard?college=XYZ
router.get('/leaderboard', async (req, res) => {
  try {
    const { college } = req.query;
    let whereClause = {};
    if (college && college !== 'undefined') {
      whereClause.college = { equals: college, mode: 'insensitive' };
    }
    const topUsers = await req.prisma.user.findMany({
      where: whereClause,
      orderBy: { streak: 'desc' },
      take: 10,
      select: {
        id: true,
        name: true,
        college: true,
        streak: true,
        goal: true,
      }
    });
    res.json(topUsers);
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// GET /api/hub/feed?college=XYZ
router.get('/feed', async (req, res) => {
  try {
    const { college } = req.query;
    let userWhere = {};
    if (college && college !== 'undefined') {
      userWhere.college = { equals: college, mode: 'insensitive' };
    }
    const activities = await req.prisma.activity.findMany({
      where: {
        user: userWhere
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        user: { select: { name: true, college: true } }
      }
    });
    res.json(activities);
  } catch (error) {
    console.error('Feed error:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

export default router;
