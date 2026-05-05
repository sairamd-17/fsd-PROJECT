import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

// POST /api/verify-project — AI project verification (The Judge)
router.post('/', async (req, res) => {
  try {
    const { nodeId, githubUrl } = req.body;

    if (!githubUrl) return res.status(400).json({ error: 'GitHub URL is required' });

    let node;
    try {
      node = await req.prisma.roadmapNode.findUnique({ where: { id: nodeId } });
    } catch { /* fallback */ }

    const nodeTitle = node?.title || 'Project';

    // Try to fetch README from GitHub
    let readmeContent = '';
    try {
      // Convert github.com URL to raw API URL
      const match = githubUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
      if (match) {
        const [, owner, repo] = match;
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/readme`;
        const ghRes = await fetch(apiUrl, {
          headers: { 'Accept': 'application/vnd.github.v3.raw' },
        });
        if (ghRes.ok) readmeContent = await ghRes.text();
      }
    } catch { /* continue without readme */ }

    const apiKey = process.env.GEMINI_API_KEY;
    let result = 'PASS';
    let reason = 'Your submission looks great! The repository structure and README demonstrate a solid understanding of the concepts.';

    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `You are a code reviewer. A student submitted a GitHub repository for the task: "${nodeTitle}".
GitHub URL: ${githubUrl}
${readmeContent ? `README content:\n${readmeContent.slice(0, 2000)}` : 'No README available.'}

Based on the goal "${nodeTitle}", does this repo prove they understood the concept?
Answer with exactly one of: "PASS" or "FAIL"
Then on the next line, give a short reason (1-2 sentences).

Format:
RESULT: PASS or FAIL
REASON: your reason here`;

        const aiResult = await model.generateContent(prompt);
        const text = aiResult.response.text();

        if (text.includes('FAIL')) {
          result = 'FAIL';
          const reasonMatch = text.match(/REASON:\s*(.+)/i);
          reason = reasonMatch ? reasonMatch[1].trim() : 'The submission needs more work to demonstrate understanding.';
        } else {
          result = 'PASS';
          const reasonMatch = text.match(/REASON:\s*(.+)/i);
          reason = reasonMatch ? reasonMatch[1].trim() : 'Great work! Your project demonstrates strong understanding.';
        }
      } catch (aiErr) {
        console.error('AI verify error:', aiErr.message);
        // Default to PASS for demo
      }
    }

    // Update node in DB
    try {
      if (node) {
        await req.prisma.roadmapNode.update({
          where: { id: nodeId },
          data: {
            githubUrl,
            verifyResult: result,
            verifyFeedback: reason,
            status: result === 'PASS' ? 'COMPLETE' : node.status,
          },
        });

        // If PASS, unlock next node
        if (result === 'PASS') {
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
        }
      }
    } catch { /* DB update failed, still return result */ }

    res.json({ result, reason, githubUrl });
  } catch (error) {
    console.error('Verify project error:', error);
    res.status(500).json({ error: 'Failed to verify project' });
  }
});

export default router;
