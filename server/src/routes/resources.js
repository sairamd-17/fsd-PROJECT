import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

// Demo resources for a given topic
function getDemoResources(title) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return [
    { title: `${title} - Full Course`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' tutorial')}`, thumbnail: `https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg`, duration: '2:30:00', type: 'VIDEO' },
    { title: `${title} Documentation`, url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(title)}`, thumbnail: null, duration: null, type: 'DOCS' },
  ];
}

// POST /api/resources/generate/:nodeId — Generate resources for a roadmap node
router.post('/generate/:nodeId', async (req, res) => {
  try {
    const { nodeId } = req.params;

    let node;
    try {
      node = await req.prisma.roadmapNode.findUnique({ where: { id: nodeId } });
    } catch { /* DB might not exist */ }

    const nodeName = node?.title || req.body.title || 'Web Development';

    const apiKey = process.env.GEMINI_API_KEY;
    let resourcesData;

    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `Find the 3 best learning resources for the topic: "${nodeName}".
Return a JSON array where each item has:
- "title": descriptive title
- "url": real URL (YouTube video or documentation page)
- "thumbnail": YouTube thumbnail URL or null
- "duration": estimated time like "1:30:00" or null for docs
- "type": "VIDEO" or "DOCS"

Prefer popular, highly-rated tutorials. Return ONLY the JSON array.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) resourcesData = JSON.parse(jsonMatch[0]);
      } catch (aiErr) {
        console.error('AI resource error:', aiErr.message);
      }
    }

    if (!resourcesData) resourcesData = getDemoResources(nodeName);

    // Save to DB
    const saved = [];
    for (const r of resourcesData) {
      try {
        const resource = await req.prisma.resource.create({
          data: {
            title: r.title,
            url: r.url,
            thumbnail: r.thumbnail || null,
            duration: r.duration || null,
            type: r.type || 'VIDEO',
            nodeId,
          },
        });
        saved.push(resource);
      } catch {
        saved.push({ id: `demo-${Date.now()}-${Math.random()}`, ...r, nodeId });
      }
    }

    res.json(saved);
  } catch (error) {
    console.error('Resource generate error:', error);
    res.status(500).json({ error: 'Failed to generate resources' });
  }
});

// GET /api/resources/node/:nodeId
router.get('/node/:nodeId', async (req, res) => {
  try {
    const resources = await req.prisma.resource.findMany({
      where: { nodeId: req.params.nodeId },
    });
    res.json(resources);
  } catch {
    res.json([]);
  }
});

export default router;
