import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

const DEMO_QUESTIONS = [
  { id: 1, question: 'Explain the difference between `let`, `const`, and `var` in JavaScript. When would you use each?', topic: 'JavaScript' },
  { id: 2, question: 'What is the Virtual DOM in React, and how does it improve performance?', topic: 'React' },
  { id: 3, question: 'Describe how you would design a REST API for a social media feed. What endpoints would you create?', topic: 'System Design' },
  { id: 4, question: 'What are database indexes, and how do they affect query performance? Give an example.', topic: 'SQL' },
  { id: 5, question: 'Explain the concept of middleware in Express.js. How would you implement authentication middleware?', topic: 'Node.js' },
];

// POST /api/interview/start — Generate interview questions
router.post('/start', async (req, res) => {
  try {
    const { userId, domain } = req.body;
    const topicArea = domain || 'Full-Stack Development';

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `Generate 5 technical interview questions for a "${topicArea}" role. Mix easy and hard questions.
Return JSON array with: {"id": number, "question": string, "topic": string}. Return ONLY the JSON.`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const match = text.match(/\[[\s\S]*\]/);
        if (match) return res.json({ questions: JSON.parse(match[0]) });
      } catch (err) { console.error('AI interview error:', err.message); }
    }
    res.json({ questions: DEMO_QUESTIONS });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

// POST /api/interview/evaluate — Evaluate an answer
router.post('/evaluate', async (req, res) => {
  try {
    const { question, answer, topic } = req.body;
    if (!answer?.trim()) return res.json({ accuracy: 0, confidence: 0, feedback: 'No answer provided.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `Evaluate this interview answer.
Question: "${question}"
Answer: "${answer}"

Rate on two dimensions (0-100):
1. Accuracy: How correct is the answer?
2. Confidence: How clearly and thoroughly is it explained?

Return JSON: {"accuracy": number, "confidence": number, "feedback": "1-2 sentence feedback"}. Return ONLY JSON.`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const match = text.match(/\{[\s\S]*\}/);
        if (match) return res.json(JSON.parse(match[0]));
      } catch (err) { console.error('AI eval error:', err.message); }
    }

    // Demo scoring based on answer length
    const len = answer.trim().length;
    const accuracy = Math.min(95, 30 + Math.floor(len / 3));
    const confidence = Math.min(90, 25 + Math.floor(len / 4));
    res.json({ accuracy, confidence, feedback: len > 100 ? 'Good depth of explanation!' : 'Try to elaborate more with examples.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

// POST /api/interview/evaluate-voice — Analyze verbal explanation
router.post('/evaluate-voice', async (req, res) => {
  try {
    const { transcript, project } = req.body;
    if (!transcript?.trim()) return res.json({ clarity: 0, accuracy: 0, feedback: 'No speech detected.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `Evaluate this verbal explanation of the project "${project}".
Transcript: "${transcript}"

Rate on two dimensions (0-100):
1. Clarity: Is the communication clear and professional? Does it avoid filler words (um, like, thing)?
2. Technical Accuracy: Are technical terms used correctly?

Return JSON: {"clarity": number, "accuracy": number, "feedback": "2-3 sentences of actionable feedback on their verbal communication of technical concepts"}. Return ONLY JSON.`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const match = text.match(/\{[\s\S]*\}/);
        if (match) return res.json(JSON.parse(match[0]));
      } catch (err) { console.error('AI voice eval error:', err.message); }
    }

    // Demo scoring
    const len = transcript.trim().length;
    res.json({ 
      clarity: Math.min(95, 40 + Math.floor(len / 4)), 
      accuracy: Math.min(90, 50 + Math.floor(len / 5)), 
      feedback: len > 50 ? "Good explanation, but try to use more precise terminology instead of generic words." : "Explanation was too brief. Try elaborating on your architecture choices." 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate voice' });
  }
});

// POST /api/interview/mentor — Chat with AI Alumni (Sairam Engine Logic)
router.post('/mentor', async (req, res) => {
  try {
    const { message, context, history, userId } = req.body;
    
    // Fetch pending tasks to enforce Sairam Logic
    let pendingNodes = '';
    if (userId) {
      try {
        const nodes = await req.prisma.roadmapNode.findMany({
          where: { userId, status: { in: ['ACTIVE', 'LOCKED'] } },
          orderBy: { orderIndex: 'asc' },
          take: 1
        });
        if (nodes.length > 0) pendingNodes = nodes[0].title;
      } catch (err) { console.error('Failed to fetch user pending tasks:', err); }
    }
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        
        // Format history for context
        const formattedHistory = history.map(m => `${m.role === 'user' ? 'Student' : 'Alumni'}: ${m.content}`).join('\n');
        
        const prompt = `You are a strict, high-end Career Intelligence Engine acting as a mentor.
User's current progress: Pending tasks in "${pendingNodes || context}".

Rules:
1. If the student sends a generic greeting (like "hi", "hello", "hey") or idles with empty/vague text, you MUST reply EXACTLY with:
"Sairam, focus. You have pending tasks in ${pendingNodes || context}. Finish your execution."
2. Otherwise, reply directly to the student in a highly technical and encouraging way about "${context}". Give them inside tips. Be concise.

Conversation history:
${formattedHistory}

Student says: "${message}"`;
        
        const result = await model.generateContent(prompt);
        return res.json({ reply: result.response.text().trim() });
      } catch (err) { console.error('AI mentor error:', err.message); }
    }

    // Fallback logic
    if (message.toLowerCase().trim() === 'hi' || message.trim().length < 4) {
      return res.json({ reply: `Sairam, focus. You have pending tasks in ${pendingNodes || context}. Finish your execution.` });
    }
    res.json({ reply: `That's an interesting question about ${context}. Usually, interviewers love to see how you handle edge cases and scalable architecture. Focus on that!` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to chat with mentor' });
  }
});

export default router;
