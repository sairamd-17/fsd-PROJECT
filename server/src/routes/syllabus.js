import { Router } from 'express';
import Groq from 'groq-sdk';

const router = Router();

// POST /api/syllabus/parse - Parse syllabus using Gemini AI
router.post('/parse', async (req, res) => {
  try {
    const { text, userId } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Syllabus text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your-gemini-api-key-here') {
      // Fallback: return mock data when no API key is configured
      const mockSkills = [
        "Data Structures & Algorithms",
        "System Design",
        "Database Management",
        "API Development",
        "Cloud Computing (AWS/GCP)",
        "Version Control (Git)",
        "Testing & QA",
        "CI/CD Pipelines",
        "Agile Methodology",
        "Problem Solving & Critical Thinking"
      ];

      // Save syllabus with mock data
      const syllabus = await req.prisma.syllabus.create({
        data: {
          rawText: text,
          keywords: mockSkills,
          userId,
        },
      });

      return res.json({
        skills: mockSkills,
        syllabus,
        note: 'Using mock data. Set GEMINI_API_KEY for real AI parsing.',
      });
    }

    // Use Groq AI
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const prompt = `Analyze this college syllabus text. Extract the 10 most valuable professional skills for a software engineer. Return as a JSON array of strings only, no other text.

Syllabus:
${text}`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant',
    });
    
    const responseText = chatCompletion.choices[0]?.message?.content || '[]';

    // Parse AI response
    let skills;
    try {
      // Try to extract JSON array from the response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        skills = JSON.parse(jsonMatch[0]);
      } else {
        skills = JSON.parse(responseText);
      }
    } catch {
      skills = responseText
        .split('\n')
        .filter(line => line.trim())
        .map(line => line.replace(/^[\d\-\.\*]+\s*/, '').trim())
        .filter(Boolean)
        .slice(0, 10);
    }

    // Save syllabus to database
    const syllabus = await req.prisma.syllabus.create({
      data: {
        rawText: text,
        keywords: skills,
        userId,
      },
    });

    res.json({ skills, syllabus });
  } catch (error) {
    console.error('Error parsing syllabus:', error);
    res.status(500).json({ error: 'Failed to parse syllabus' });
  }
});

// Get syllabi for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const syllabi = await req.prisma.syllabus.findMany({
      where: { userId: req.params.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(syllabi);
  } catch (error) {
    console.error('Error fetching syllabi:', error);
    res.status(500).json({ error: 'Failed to fetch syllabi' });
  }
});

export default router;
