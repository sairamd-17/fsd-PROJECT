import { Router } from 'express';
import multer from 'multer';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const DEMO_GAP_REPORT = {
  userSkills: [
    { skill: 'HTML/CSS', level: 75 }, { skill: 'JavaScript', level: 65 },
    { skill: 'React', level: 50 }, { skill: 'Node.js', level: 40 },
    { skill: 'SQL', level: 55 }, { skill: 'System Design', level: 20 },
    { skill: 'Testing', level: 15 }, { skill: 'DevOps', level: 10 },
  ],
  marketStandard: [
    { skill: 'HTML/CSS', level: 85 }, { skill: 'JavaScript', level: 90 },
    { skill: 'React', level: 85 }, { skill: 'Node.js', level: 80 },
    { skill: 'SQL', level: 75 }, { skill: 'System Design', level: 70 },
    { skill: 'Testing', level: 65 }, { skill: 'DevOps', level: 60 },
  ],
  gaps: [
    { skill: 'System Design', gap: 50, priority: 'HIGH' },
    { skill: 'DevOps', gap: 50, priority: 'HIGH' },
    { skill: 'Testing', gap: 50, priority: 'HIGH' },
    { skill: 'Node.js', gap: 40, priority: 'MEDIUM' },
    { skill: 'React', gap: 35, priority: 'MEDIUM' },
    { skill: 'JavaScript', gap: 25, priority: 'LOW' },
  ],
  summary: 'You have strong fundamentals in HTML/CSS and SQL. Focus on System Design, DevOps, and Testing to match top product company standards.',
};

// POST /api/resume/analyze — Upload PDF and analyze gaps
router.post('/analyze', upload.single('resume'), async (req, res) => {
  try {
    let resumeText = '';
    if (req.file) {
      const data = await pdf(req.file.buffer);
      resumeText = data.text;
    } else if (req.body.resumeText) {
      resumeText = req.body.resumeText;
    }

    const userId = req.body.userId;

    // Get completed roadmap nodes
    let completedSkills = [];
    try {
      const nodes = await req.prisma.roadmapNode.findMany({
        where: { userId, status: 'COMPLETE' },
      });
      completedSkills = nodes.map(n => n.title);
    } catch { /* continue */ }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here' && (resumeText || completedSkills.length > 0)) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `Analyze this resume and compare against top product company requirements.

Resume text: ${resumeText.slice(0, 3000) || 'Not provided'}
Completed skills from roadmap: ${completedSkills.join(', ') || 'None yet'}

Return a JSON object with:
1. "userSkills": array of {skill, level} where level is 0-100
2. "marketStandard": array of {skill, level} for top companies
3. "gaps": array of {skill, gap, priority} where priority is HIGH/MEDIUM/LOW
4. "summary": a 2-sentence summary

Use these 8 skills: HTML/CSS, JavaScript, React, Node.js, SQL, System Design, Testing, DevOps.
Return ONLY the JSON.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return res.json(parsed);
        }
      } catch (err) { console.error('AI resume error:', err.message); }
    }

    res.json(DEMO_GAP_REPORT);
  } catch (error) {
    console.error('Resume analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
});

export default router;
