import { Router } from 'express';
import Groq from 'groq-sdk';

const router = Router();

// Demo roadmap for when AI/DB is unavailable
const DEMO_ROADMAP = [
  { title: 'HTML & CSS Fundamentals', description: 'Semantic HTML, Flexbox, Grid, responsive design principles.', estimatedHours: 8, difficultyLevel: 'BEGINNER', isSyllabusMatch: true, isBossLevel: false },
  { title: 'JavaScript Core Concepts', description: 'Variables, closures, promises, async/await, ES6+ features.', estimatedHours: 12, difficultyLevel: 'BEGINNER', isSyllabusMatch: true, isBossLevel: false },
  { title: 'Git & Version Control', description: 'Branching strategies, pull requests, merge conflicts.', estimatedHours: 4, difficultyLevel: 'BEGINNER', isSyllabusMatch: false, isBossLevel: false },
  { title: '🛡️ Boss: Static Portfolio Website', description: 'Build and deploy a personal portfolio site using HTML, CSS and JS.', estimatedHours: 6, difficultyLevel: 'BEGINNER', isSyllabusMatch: false, isBossLevel: true },
  { title: 'React Fundamentals', description: 'Components, props, state, hooks, JSX and virtual DOM.', estimatedHours: 14, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false },
  { title: 'React State Management', description: 'Context API, useReducer, and state patterns.', estimatedHours: 8, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: false, isBossLevel: false },
  { title: 'REST APIs & Fetch', description: 'HTTP methods, API consumption, error handling.', estimatedHours: 6, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false },
  { title: '🛡️ Boss: React Todo Application', description: 'Full CRUD Todo app with React, local storage, and deployed.', estimatedHours: 8, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: false, isBossLevel: true },
  { title: 'Node.js & Express', description: 'Server-side JS, middleware, routing, MVC pattern.', estimatedHours: 12, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false },
  { title: 'PostgreSQL & Prisma ORM', description: 'Relational DB design, migrations, queries, Prisma client.', estimatedHours: 10, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false },
  { title: 'Authentication & Security', description: 'JWT, bcrypt, CORS, CSRF, secure headers.', estimatedHours: 8, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: false },
  { title: '🛡️ Boss: Full-Stack CRUD App', description: 'Build a full-stack app with React + Express + PostgreSQL.', estimatedHours: 12, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: true },
  { title: 'Testing & CI/CD', description: 'Jest, React Testing Library, GitHub Actions pipelines.', estimatedHours: 8, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: false },
  { title: 'System Design Basics', description: 'Scalability, caching, load balancing, DB sharding.', estimatedHours: 10, difficultyLevel: 'ADVANCED', isSyllabusMatch: true, isBossLevel: false },
  { title: '🛡️ Boss: Capstone Project', description: 'Design and ship a production-quality app end-to-end.', estimatedHours: 20, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: true },
];

// POST /api/roadmap/generate — Generate roadmap from goal + syllabus
router.post('/generate', async (req, res) => {
  try {
    const { userId, goal } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const userGoal = goal || 'React Developer';

    // Update user goal
    try {
      await req.prisma.user.update({ where: { id: userId }, data: { goal: userGoal } });
    } catch { /* non-critical */ }

    // Get syllabus keywords
    let syllabusKeywords = [];
    try {
      const syllabi = await req.prisma.syllabus.findMany({ where: { userId } });
      syllabusKeywords = syllabi.flatMap(s => Array.isArray(s.keywords) ? s.keywords : []);
    } catch { /* continue with empty */ }

    const apiKey = process.env.GEMINI_API_KEY;
    let roadmapData;

    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

        const prompt = `Create a learning roadmap for someone who wants to become a "${userGoal}".
Their college syllabus covers: ${syllabusKeywords.length > 0 ? syllabusKeywords.join(', ') : 'general computer science'}.

Generate exactly 15 nodes as a JSON array. Every 4th node (index 3, 7, 11, 14) must be a "Boss Level" project node.

Each node must have:
- "title": string
- "description": string (1-2 sentences)
- "estimatedHours": number
- "difficultyLevel": "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
- "isSyllabusMatch": boolean (true if the topic matches syllabus keywords)
- "isBossLevel": boolean (true for every 4th node)

Boss Level nodes should have project titles starting with "🛡️ Boss:" and require building something.

Return ONLY the JSON array, no markdown, no explanation.`;

        const chatCompletion = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.1-8b-instant',
        });
        
        const text = chatCompletion.choices[0]?.message?.content || '[]';
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          roadmapData = JSON.parse(jsonMatch[0]);
        }
      } catch (aiErr) {
        console.error('AI roadmap error, using demo:', aiErr.message);
      }
    }

    if (!roadmapData) roadmapData = DEMO_ROADMAP;

    // Clear existing roadmap for user
    try {
      await req.prisma.roadmapNode.deleteMany({ where: { userId } });
    } catch { /* table might not exist yet */ }

    // Save nodes to DB
    const savedNodes = [];
    for (let i = 0; i < roadmapData.length; i++) {
      const node = roadmapData[i];
      try {
        const saved = await req.prisma.roadmapNode.create({
          data: {
            title: node.title,
            description: node.description,
            estimatedHours: node.estimatedHours || 6,
            difficultyLevel: node.difficultyLevel || 'INTERMEDIATE',
            isSyllabusMatch: node.isSyllabusMatch || false,
            isBossLevel: node.isBossLevel || false,
            orderIndex: i,
            status: i === 0 ? 'ACTIVE' : 'LOCKED',
            userId,
          },
        });
        savedNodes.push(saved);
      } catch {
        // If DB fails, return in-memory nodes
        savedNodes.push({
          id: `demo-${i}`,
          ...node,
          orderIndex: i,
          status: i === 0 ? 'ACTIVE' : 'LOCKED',
          userId,
          resources: [],
          githubUrl: null,
          verifyResult: null,
          verifyFeedback: null,
        });
      }
    }

    if (req.redis && req.redis.isOpen) {
      await req.redis.del(`roadmap:${userId}`);
    }

    res.json({ roadmap: savedNodes });
  } catch (error) {
    console.error('Roadmap generate error:', error);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

// GET /api/roadmap/user/:userId — Get user's roadmap
router.get('/user/:userId', async (req, res) => {
  const cacheKey = `roadmap:${req.params.userId}`;
  try {
    if (req.redis && req.redis.isOpen) {
      const cached = await req.redis.get(cacheKey);
      if (cached) return res.json(JSON.parse(cached));
    }

    const nodes = await req.prisma.roadmapNode.findMany({
      where: { userId: req.params.userId },
      include: { resources: true },
      orderBy: { orderIndex: 'asc' },
    });

    if (req.redis && req.redis.isOpen) {
      await req.redis.set(cacheKey, JSON.stringify(nodes), { EX: 3600 }); // Cache for 1 hour
    }

    res.json(nodes);
  } catch {
    // Return demo if DB unavailable
    res.json(DEMO_ROADMAP.map((n, i) => ({
      id: `demo-${i}`, ...n, orderIndex: i,
      status: i === 0 ? 'ACTIVE' : 'LOCKED',
      resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null,
    })));
  }
});

// PUT /api/roadmap/:id/complete — Mark node as complete (non-boss only)
router.put('/:id/complete', async (req, res) => {
  try {
    const node = await req.prisma.roadmapNode.findUnique({ where: { id: req.params.id } });
    if (!node) return res.status(404).json({ error: 'Node not found' });
    if (node.isBossLevel) return res.status(400).json({ error: 'Boss levels require project submission' });

    const updated = await req.prisma.roadmapNode.update({
      where: { id: req.params.id },
      data: { status: 'COMPLETE' },
    });

    // Unlock next node
    const nextNode = await req.prisma.roadmapNode.findFirst({
      where: { userId: node.userId, orderIndex: node.orderIndex + 1 },
    });
    if (nextNode) {
      await req.prisma.roadmapNode.update({
        where: { id: nextNode.id },
        data: { status: 'ACTIVE' },
      });
    }

    // Log progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    try {
      await req.prisma.progress.upsert({
        where: { userId_date: { userId: node.userId, date: today } },
        update: { tasksCompleted: { increment: 1 } },
        create: { userId: node.userId, date: today, tasksCompleted: 1 },
      });
    } catch { /* non-critical */ }

    if (req.redis && req.redis.isOpen) {
      await req.redis.del(`roadmap:${node.userId}`);
    }

    res.json(updated);
  } catch (error) {
    console.error('Error completing node:', error);
    res.status(500).json({ error: 'Failed to complete node' });
  }
});

export default router;
