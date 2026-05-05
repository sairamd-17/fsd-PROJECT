import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Check } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const SPRINTS = {
  webdev: {
    domain: 'Web Development', icon: '🌐', color: '#6366F1',
    days: [
      { day: 1, title: 'Build a Responsive Landing Page', desc: 'Use HTML5 & CSS Grid to create a mobile-first landing page.' },
      { day: 2, title: 'Add JavaScript Interactivity', desc: 'Dark mode toggle, form validation, smooth scrolling.' },
      { day: 3, title: 'Deploy to Vercel', desc: 'Push to GitHub and deploy your site live.' },
    ],
  },
  ai: {
    domain: 'AI & Machine Learning', icon: '🤖', color: '#10B981',
    days: [
      { day: 1, title: 'Python Data Wrangling', desc: 'Use pandas to clean and explore a CSV dataset.' },
      { day: 2, title: 'Build a Simple Classifier', desc: 'Train a scikit-learn model for binary prediction.' },
      { day: 3, title: 'Visualize Results', desc: 'Create confusion matrix and feature importance charts.' },
    ],
  },
  cloud: {
    domain: 'Cloud & DevOps', icon: '☁️', color: '#F59E0B',
    days: [
      { day: 1, title: 'Containerize an App', desc: 'Write a Dockerfile for a Node.js API.' },
      { day: 2, title: 'Set Up CI/CD', desc: 'Create GitHub Actions workflow for build and test.' },
      { day: 3, title: 'Deploy to Cloud', desc: 'Deploy container to Railway or Render.' },
    ],
  },
};

export default function DiscoverySprints({ userId, onDomainChosen }) {
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const chooseDomain = async (key) => {
    try {
      await fetch(`${API_URL}/discovery/choose`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, domain: key }),
      });
    } catch { /* continue */ }
    setSelectedDomain(key);
    if (onDomainChosen) onDomainChosen(SPRINTS[key].domain);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Domain Discovery</h1>
        <p>Not sure which path to take? Try a 3-day mini-sprint in each domain.</p>
      </div>

      <div className="discovery-grid">
        {Object.entries(SPRINTS).map(([key, sprint], idx) => (
          <motion.div key={key} className={`discovery-card ${selectedDomain === key ? 'selected' : ''}`}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            style={{ '--card-accent': sprint.color }}>
            <div className="discovery-card-header">
              <span className="discovery-icon">{sprint.icon}</span>
              <h3>{sprint.domain}</h3>
            </div>

            <div className="discovery-days">
              {sprint.days.map(day => (
                <div key={day.day} className="discovery-day-item">
                  <div className="day-number">Day {day.day}</div>
                  <div className="day-content">
                    <strong>{day.title}</strong>
                    <span>{day.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            <button className={`btn ${selectedDomain === key ? 'btn-complete' : 'btn-primary'}`}
              onClick={() => chooseDomain(key)}
              style={{ width: '100%', marginTop: 12, background: selectedDomain === key ? '#10B981' : sprint.color }}>
              {selectedDomain === key ? <><Check size={14} /> Selected!</> : <>Choose this path <ArrowRight size={14} /></>}
            </button>
          </motion.div>
        ))}
      </div>

      {selectedDomain && (
        <motion.div className="discovery-chosen-msg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Zap size={16} style={{ color: 'var(--accent)' }} />
          <span>Great choice! Head to the <strong>Roadmap</strong> page to generate your full {SPRINTS[selectedDomain].domain} roadmap.</span>
        </motion.div>
      )}
    </div>
  );
}
