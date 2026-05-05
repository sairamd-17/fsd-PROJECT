import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, Award, ChevronRight, RotateCcw } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const DEMO_QS = [
  { id: 1, question: 'Explain the difference between let, const, and var in JavaScript.', topic: 'JavaScript' },
  { id: 2, question: 'What is the Virtual DOM in React?', topic: 'React' },
  { id: 3, question: 'Design a REST API for a social media feed.', topic: 'System Design' },
  { id: 4, question: 'What are database indexes and how do they work?', topic: 'SQL' },
  { id: 5, question: 'Explain Express.js middleware and authentication.', topic: 'Node.js' },
];

export default function MockInterview({ userId }) {
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState(DEMO_QS);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState('');
  const [messages, setMessages] = useState([]);
  const [scores, setScores] = useState([]);
  const [evaluating, setEvaluating] = useState(false);
  const [finished, setFinished] = useState(false);

  const startInterview = async () => {
    try {
      const res = await fetch(`${API_URL}/interview/start`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, domain: 'Full-Stack Development' }),
      });
      if (res.ok) { const data = await res.json(); if (data.questions?.length) setQuestions(data.questions); }
    } catch { /* use demo */ }
    setStarted(true);
    setMessages([{ type: 'bot', text: `Let's begin! I'll ask you 5 technical questions. Take your time. 🎯` },
      { type: 'bot', text: questions[0]?.question || DEMO_QS[0].question, topic: questions[0]?.topic || 'JavaScript' }]);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setEvaluating(true);
    const q = questions[currentQ];
    setMessages(prev => [...prev, { type: 'user', text: answer }]);

    let evaluation;
    try {
      const res = await fetch(`${API_URL}/interview/evaluate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q.question, answer, topic: q.topic }),
      });
      if (res.ok) evaluation = await res.json();
    } catch { /* fallback */ }

    if (!evaluation) {
      const len = answer.trim().length;
      evaluation = { accuracy: Math.min(90, 30 + len / 3), confidence: Math.min(85, 25 + len / 4),
        feedback: len > 80 ? 'Good depth!' : 'Try to elaborate more.' };
    }

    setScores(prev => [...prev, evaluation]);
    setMessages(prev => [...prev, {
      type: 'bot',
      text: `**Accuracy:** ${Math.round(evaluation.accuracy)}/100 • **Confidence:** ${Math.round(evaluation.confidence)}/100\n${evaluation.feedback}`,
      isScore: true,
    }]);

    setAnswer('');
    const next = currentQ + 1;
    if (next < questions.length) {
      setCurrentQ(next);
      setTimeout(() => {
        setMessages(prev => [...prev, { type: 'bot', text: questions[next].question, topic: questions[next].topic }]);
      }, 800);
    } else {
      setFinished(true);
    }
    setEvaluating(false);
  };

  const totalScore = scores.length > 0
    ? Math.round(scores.reduce((s, e) => s + (e.accuracy + e.confidence) / 2, 0) / scores.length)
    : 0;

  const restart = () => {
    setStarted(false); setCurrentQ(0); setAnswer(''); setMessages([]); setScores([]); setFinished(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Mock Interview</h1>
        <p>Test your technical depth and communication skills.</p>
      </div>

      {!started ? (
        <motion.div className="interview-start-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="interview-start-icon"><MessageCircle size={32} /></div>
          <h2>Ready for a challenge?</h2>
          <p>5 technical questions based on your roadmap. AI will evaluate your accuracy and confidence.</p>
          <button className="btn btn-primary" onClick={startInterview} style={{ marginTop: 20 }}>
            Start Interview <ChevronRight size={16} />
          </button>
        </motion.div>
      ) : (
        <div className="interview-chat-container">
          <div className="chat-messages">
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div key={i} className={`chat-bubble ${msg.type}`}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}>
                  {msg.topic && <span className="chat-topic-tag">{msg.topic}</span>}
                  <div className={msg.isScore ? 'chat-score-text' : ''}>{msg.text}</div>
                </motion.div>
              ))}
            </AnimatePresence>

            {finished && (
              <motion.div className="interview-result" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <div className={`score-circle ${totalScore >= 80 ? 'score-pass' : 'score-fail'}`}>
                  <motion.span className="score-value" initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, delay: 0.3 }}>{totalScore}</motion.span>
                  <span className="score-label">/ 100</span>
                </div>
                <h3>Placement Readiness Score</h3>
                {totalScore >= 80 && (
                  <motion.div className="ready-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}>
                    <Award size={16} /> Ready for Interview
                  </motion.div>
                )}
                <button className="btn btn-secondary" onClick={restart} style={{ marginTop: 16 }}>
                  <RotateCcw size={14} /> Try Again
                </button>
              </motion.div>
            )}
          </div>

          {!finished && (
            <div className="chat-input-bar">
              <textarea className="chat-input" rows="2" placeholder="Type your answer..."
                value={answer} onChange={e => setAnswer(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitAnswer(); } }} />
              <button className="btn btn-primary chat-send" onClick={submitAnswer} disabled={evaluating || !answer.trim()}>
                <Send size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
