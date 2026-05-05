import { Router } from 'express';

const router = Router();

const MINI_SPRINTS = {
  webdev: {
    domain: 'Web Development',
    icon: '🌐',
    days: [
      { day: 1, title: 'Build a Responsive Landing Page', desc: 'Use HTML5 & CSS Grid to create a mobile-first landing page.' },
      { day: 2, title: 'Add JavaScript Interactivity', desc: 'Implement a dark mode toggle, form validation, and smooth scrolling.' },
      { day: 3, title: 'Deploy to Vercel', desc: 'Push to GitHub and deploy your site. Share the live URL.' },
    ],
  },
  ai: {
    domain: 'AI & Machine Learning',
    icon: '🤖',
    days: [
      { day: 1, title: 'Python Data Wrangling', desc: 'Use pandas to clean and explore a CSV dataset from Kaggle.' },
      { day: 2, title: 'Build a Simple Classifier', desc: 'Train a scikit-learn model to predict a binary outcome.' },
      { day: 3, title: 'Visualize Results', desc: 'Use matplotlib/seaborn to create a confusion matrix and feature importance chart.' },
    ],
  },
  cloud: {
    domain: 'Cloud & DevOps',
    icon: '☁️',
    days: [
      { day: 1, title: 'Containerize an App', desc: 'Write a Dockerfile for a simple Node.js API and run it locally.' },
      { day: 2, title: 'Set Up CI/CD', desc: 'Create a GitHub Actions workflow that builds and tests on every push.' },
      { day: 3, title: 'Deploy to Cloud', desc: 'Deploy your container to a free-tier cloud service (Railway/Render).' },
    ],
  },
};

// GET /api/discovery/sprints
router.get('/sprints', (req, res) => {
  res.json(MINI_SPRINTS);
});

// POST /api/discovery/choose — User selects their preferred domain
router.post('/choose', async (req, res) => {
  try {
    const { userId, domain } = req.body;
    if (userId) {
      try {
        await req.prisma.user.update({
          where: { id: userId },
          data: { goal: MINI_SPRINTS[domain]?.domain || domain },
        });
      } catch { /* non-critical */ }
    }
    res.json({ chosen: domain, message: `Great choice! Generating your ${MINI_SPRINTS[domain]?.domain || domain} roadmap...` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save choice' });
  }
});

export default router;
