import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

const DEMO_MARKET = {
  domain: 'Full-Stack Developer',
  location: 'Bangalore',
  salaryRange: { min: 6, max: 18, currency: '₹', unit: 'LPA' },
  trending: true,
  jobOpenings: 12400,
  growthRate: '+23%',
  topCompanies: ['Google', 'Microsoft', 'Flipkart', 'Razorpay', 'Swiggy'],
  demandLevel: 'HIGH',
  skills: [
    { name: 'React', demand: 92 }, { name: 'Node.js', demand: 88 },
    { name: 'TypeScript', demand: 85 }, { name: 'PostgreSQL', demand: 78 },
    { name: 'AWS', demand: 75 }, { name: 'Docker', demand: 72 },
  ],
};

// POST /api/market/pulse
router.post('/pulse', async (req, res) => {
  try {
    const { domain, location } = req.body;
    const searchDomain = domain || 'Full-Stack Developer';
    const searchLocation = location || 'Bangalore';

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `Provide market data for a "Junior ${searchDomain}" role in ${searchLocation}, India.
Return JSON: {"domain","location","salaryRange":{"min":number,"max":number,"currency":"₹","unit":"LPA"},"trending":bool,"jobOpenings":number,"growthRate":"string","topCompanies":[5 strings],"demandLevel":"HIGH|MEDIUM|LOW","skills":[{"name","demand":0-100}] (6 skills)}.
Use realistic 2026 data. Return ONLY JSON.`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const match = text.match(/\{[\s\S]*\}/);
        if (match) return res.json(JSON.parse(match[0]));
      } catch (err) { console.error('AI market error:', err.message); }
    }
    res.json({ ...DEMO_MARKET, domain: searchDomain, location: searchLocation });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch market data' });
  }
});

// POST /api/market/sync
router.post('/sync', async (req, res) => {
  try {
    const { userId, domain } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    const searchDomain = domain || 'Full-Stack Developer';
    let trendingTech = 'Hono'; // Fallback
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `What is the hottest new trending library/framework for a ${searchDomain} in 2026? Reply with ONLY the name (e.g., "Bun", "Hono", "Qwik").`;
        const result = await model.generateContent(prompt);
        trendingTech = result.response.text().trim();
      } catch (err) { console.error('AI trending tech error:', err.message); }
    }

    // Check if it's already in the user's roadmap
    const existingNode = await req.prisma.roadmapNode.findFirst({
      where: { userId, title: { contains: trendingTech, mode: 'insensitive' } }
    });

    if (!existingNode) {
      // Get the highest order index to append
      const lastNode = await req.prisma.roadmapNode.findFirst({
        where: { userId },
        orderBy: { orderIndex: 'desc' }
      });
      const nextIndex = lastNode ? lastNode.orderIndex + 1 : 0;

      const bonusNode = await req.prisma.roadmapNode.create({
        data: {
          userId,
          title: `Bonus: Learn ${trendingTech}`,
          description: `Market trend alert! ${trendingTech} is currently highly demanded for ${searchDomain}s.`,
          estimatedHours: 10,
          difficultyLevel: 'INTERMEDIATE',
          isSyllabusMatch: false,
          isBossLevel: false,
          status: 'LOCKED',
          orderIndex: nextIndex
        }
      });
      
      return res.json({ status: 'updated', trendingTech, node: bonusNode });
    }

    res.json({ status: 'up_to_date', trendingTech });
  } catch (error) {
    console.error('Market sync error:', error);
    res.status(500).json({ error: 'Failed to sync market trends' });
  }
});

export default router;
