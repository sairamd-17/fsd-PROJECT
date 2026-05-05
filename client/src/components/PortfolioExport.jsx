import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, GitBranch, Check, Share2, Download, MessageCircle } from 'lucide-react';
import Confetti from './Confetti';
import ChatPortfolio from './ChatPortfolio';

const API_URL = 'http://localhost:5000/api';

const DEMO_PORTFOLIO = {
  name: 'Sairam', goal: 'React Developer', college: 'Engineering College', progress: 75,
  skills: ['HTML & CSS', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Git'],
  projects: [
    { title: 'Static Portfolio Website', url: 'https://github.com/sairam/portfolio', verified: true },
    { title: 'React Todo Application', url: 'https://github.com/sairam/react-todo', verified: true },
    { title: 'Full-Stack CRUD App', url: 'https://github.com/sairam/fullstack-crud', verified: true },
  ],
};

export default function PortfolioExport({ userId }) {
  const [portfolio, setPortfolio] = useState(DEMO_PORTFOLIO);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    fetchPortfolio();
  }, [userId]);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch(`${API_URL}/portfolio/${userId || 'demo'}`);
      if (res.ok) {
        const data = await res.json();
        setPortfolio(data);
        if (data.progress === 100) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 5000); }
      }
    } catch { /* use demo */ }
  };

  const portfolioUrl = `engine.dev/${portfolio.name?.toLowerCase().replace(/\s+/g, '')}`;

  const copyLink = () => {
    navigator.clipboard.writeText(`https://${portfolioUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (showChat) {
    return <ChatPortfolio userId={userId} onBack={() => setShowChat(false)} />;
  }

  return (
    <div>
      {showConfetti && <Confetti />}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Portfolio Export</h1>
          <p>Your verified projects, ready to share with recruiters.</p>
        </div>
        <button className="btn btn-secondary" onClick={() => setShowChat(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageCircle size={16} /> Chat with AI Agent
        </button>
      </div>

      {/* Portfolio Preview Card */}
      <motion.div className="portfolio-preview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="portfolio-preview-header">
          <div className="portfolio-avatar">
            {portfolio.name?.charAt(0) || 'S'}
          </div>
          <div>
            <h2>{portfolio.name}</h2>
            <p className="portfolio-goal">{portfolio.goal} • {portfolio.college}</p>
          </div>
          <div className="portfolio-progress-ring">
            <svg width="56" height="56" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="var(--border-strong)" strokeWidth="3" />
              <motion.circle cx="28" cy="28" r="24" fill="none" stroke="var(--accent)" strokeWidth="3"
                strokeLinecap="round" strokeDasharray={150.8}
                initial={{ strokeDashoffset: 150.8 }}
                animate={{ strokeDashoffset: 150.8 - (150.8 * portfolio.progress / 100) }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                transform="rotate(-90 28 28)" />
            </svg>
            <span className="progress-ring-text">{portfolio.progress}%</span>
          </div>
        </div>

        {/* Skills */}
        <div className="portfolio-section">
          <h3>Skills Acquired</h3>
          <div className="portfolio-skills">
            {portfolio.skills?.map((s, i) => (
              <motion.span key={i} className="portfolio-skill-tag"
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05, type: 'spring' }}>
                {s}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div className="portfolio-section">
          <h3>Verified Projects</h3>
          <div className="portfolio-projects">
            {portfolio.projects?.map((p, i) => (
              <motion.a key={i} href={p.url} target="_blank" rel="noopener noreferrer"
                className="portfolio-project-card"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}>
                <GitBranch size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span className="project-name">{p.title}</span>
                {p.verified && <span className="verified-badge"><Check size={10} /> Verified</span>}
                <ExternalLink size={14} style={{ color: 'var(--text-muted)', marginLeft: 'auto' }} />
              </motion.a>
            ))}
          </div>
        </div>

        {/* Share Actions */}
        <div className="portfolio-actions">
          <div className="portfolio-url-bar">
            <span className="url-prefix">🔗</span>
            <span className="url-text">{portfolioUrl}</span>
            <button className="btn btn-primary" onClick={copyLink} style={{ padding: '6px 16px', fontSize: 12 }}>
              {copied ? <><Check size={12} /> Copied!</> : <><Share2 size={12} /> Copy Link</>}
            </button>
          </div>
        </div>

        {portfolio.progress === 100 && (
          <motion.div className="portfolio-complete-banner"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Award size={20} />
            <span>🎉 100% Complete! Your portfolio is live and ready for recruiters.</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
