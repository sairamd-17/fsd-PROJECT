import { Router } from 'express';

const router = Router();

import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Create user & onboard (Sairam Career Engine Specs)
router.post('/onboard', async (req, res) => {
  try {
    const { name, role, college, placementDate, dailyHours, syllabusText, goal } = req.body;
    
    // 1. Create User
    const user = await req.prisma.user.create({
      data: {
        name,
        role: role || 'student',
        college,
        goal,
        placementDate: placementDate ? new Date(placementDate) : null,
        dailyHours: dailyHours || 4,
        onboarded: true,
      },
    });

    // 2. Parse Syllabus with Gemini
    let extractedSkills = [];
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `Extract exactly 10 key technical skills or topics from this university syllabus. Return them as a flat JSON array of strings. Do not use markdown. Syllabus: ${syllabusText || goal}`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      extractedSkills = JSON.parse(text.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e) {
      console.error('Gemini parsing failed:', e);
      extractedSkills = [goal, 'Data Structures', 'Algorithms']; // fallback
    }

    // 3. Save to Syllabus DB
    await req.prisma.syllabus.create({
      data: {
        rawText: syllabusText || '',
        keywords: extractedSkills,
        userId: user.id
      }
    });

    // We will generate the 15-node roadmap in the background or separately 
    // but typically it's done immediately via a separate function.
    res.status(201).json({ user, skills: extractedSkills });
  } catch (error) {
    console.error('Error in /onboard:', error);
    res.status(500).json({ error: 'Failed to onboard user' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.params.id },
      include: { syllabi: true, tasks: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { name, role, college, placementDate, dailyHours, onboarded } = req.body;
    const user = await req.prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(role && { role }),
        ...(college && { college }),
        ...(placementDate && { placementDate: new Date(placementDate) }),
        ...(dailyHours && { dailyHours }),
        ...(onboarded !== undefined && { onboarded }),
      },
    });
    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await req.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;
