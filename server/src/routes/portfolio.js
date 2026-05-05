import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

// GET /api/portfolio/:userId — Generate portfolio data
router.get('/:userId', async (req, res) => {
  try {
    let user = null, bossProjects = [], completedNodes = [];
    try {
      user = await req.prisma.user.findUnique({ where: { id: req.params.userId } });
      completedNodes = await req.prisma.roadmapNode.findMany({
        where: { userId: req.params.userId, status: 'COMPLETE' },
        orderBy: { orderIndex: 'asc' },
      });
      bossProjects = completedNodes.filter(n => n.isBossLevel && n.githubUrl);
    } catch { /* continue with demo */ }

    if (!user) {
      user = { name: 'Sairam', goal: 'React Developer', college: 'Engineering College' };
      bossProjects = [
        { title: 'Static Portfolio Website', githubUrl: 'https://github.com/sairam/portfolio', verifyResult: 'PASS' },
        { title: 'React Todo Application', githubUrl: 'https://github.com/sairam/react-todo', verifyResult: 'PASS' },
        { title: 'Full-Stack CRUD App', githubUrl: 'https://github.com/sairam/fullstack-crud', verifyResult: 'PASS' },
      ];
      completedNodes = Array.from({ length: 9 }, (_, i) => ({
        title: `Skill ${i + 1}`, difficultyLevel: i < 3 ? 'BEGINNER' : i < 7 ? 'INTERMEDIATE' : 'ADVANCED',
      }));
    }

    const totalNodes = completedNodes.length > 0 ? 12 : 12;
    const progress = Math.round((completedNodes.length / totalNodes) * 100);
    const skills = completedNodes.filter(n => !n.isBossLevel).map(n => n.title);

    res.json({
      name: user.name,
      goal: user.goal,
      college: user.college,
      progress,
      skills,
      projects: bossProjects.map(p => ({ title: p.title, url: p.githubUrl, verified: p.verifyResult === 'PASS' })),
      completedAt: progress === 100 ? new Date().toISOString() : null,
    });
  } catch (error) {
    console.error('Portfolio error:', error);
    res.status(500).json({ error: 'Failed to generate portfolio' });
  }
});

// POST /api/portfolio/chat/:userId
router.post('/chat/:userId', async (req, res) => {
  try {
    const { message } = req.body;
    let user = null, bossProjects = [];
    
    try {
      user = await req.prisma.user.findUnique({ where: { id: req.params.userId } });
      const completedNodes = await req.prisma.roadmapNode.findMany({
        where: { userId: req.params.userId, status: 'COMPLETE' },
      });
      bossProjects = completedNodes.filter(n => n.isBossLevel);
    } catch { 
      // demo fallback
      user = { name: 'Sairam', goal: 'React Developer' };
      bossProjects = [{ title: 'React Todo Application', description: 'Full CRUD Todo app' }];
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    const projectContext = bossProjects.map(n => 
      `- ${n.title.replace('🛡️ Boss: ', '')}: ${n.description}`
    ).join('\n');

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        
        const prompt = `You are an AI Agent representing ${user.name}, who is a ${user.goal || 'student'}.
A recruiter is chatting with you to learn about ${user.name}'s completed projects.
Here are the projects ${user.name} has completed:
${projectContext || "None yet."}

Recruiter says: "${message}"

Respond concisely and professionally on behalf of ${user.name} in the first person. If asked something not in the context, politely say you only have information about the verified projects above.`;

        const result = await model.generateContent(prompt);
        return res.json({ reply: result.response.text().trim() });
      } catch (err) { console.error('AI portfolio error:', err.message); }
    }

    res.json({ reply: `Hi! I'm the AI agent for ${user.name}. Based on my verified projects, I have worked on: \n${projectContext}` });
  } catch (error) {
    console.error('Portfolio chat error:', error);
    res.status(500).json({ error: 'Failed to process chat' });
  }
});

export default router;
