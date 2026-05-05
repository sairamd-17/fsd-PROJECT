import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Briefcase, ArrowRight, ArrowLeft, Rocket } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
};

const transition = { duration: 0.4, ease: [0.16, 1, 0.3, 1] };

function RocketAnimation() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="rocketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="flameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>
      {/* Rocket body */}
      <motion.g animate={{ rotate: [0, 5, -5, 3, 0], y: [0, -8, -3, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 60px' }}>
        {/* Body */}
        <path d="M60 15 L75 50 L75 80 L60 90 L45 80 L45 50 Z" fill="url(#rocketGrad)" />
        {/* Nose */}
        <ellipse cx="60" cy="20" rx="8" ry="12" fill="url(#rocketGrad)" />
        {/* Window */}
        <circle cx="60" cy="45" r="7" fill="#E0E7FF" stroke="#4338CA" strokeWidth="1.5" />
        <circle cx="60" cy="45" r="4" fill="#C7D2FE" />
        {/* Fins */}
        <path d="M45 70 L32 88 L45 80 Z" fill="#818CF8" />
        <path d="M75 70 L88 88 L75 80 Z" fill="#818CF8" />
        {/* Flame */}
        <motion.path d="M52 90 L60 115 L68 90" fill="url(#flameGrad)"
          animate={{ d: ['M52 90 L60 115 L68 90', 'M52 90 L60 108 L68 90', 'M52 90 L60 118 L68 90'] }}
          transition={{ duration: 0.4, repeat: Infinity, ease: 'easeInOut' }} />
      </motion.g>
      {/* Particles */}
      {[...Array(6)].map((_, i) => (
        <motion.circle key={i} cx={50 + Math.random() * 20} cy={95} r={1.5}
          fill="#F59E0B" opacity={0.6}
          animate={{ cy: [95, 120 + Math.random() * 20], opacity: [0.6, 0], x: [(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 30] }}
          transition={{ duration: 0.8 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </svg>
  );
}

export default function OnboardingWizard({ onComplete, userId }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [formData, setFormData] = useState({
    role: '', placementDate: '', dailyHours: 4, syllabusText: '',
  });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const next = () => { setDirection(1); setStep(s => s + 1); };
  const prev = () => { setDirection(-1); setStep(s => s - 1); };

  const handleFinish = async () => {
    setDirection(1);
    setStep(3);
    setLoading(true);

    const steps = [
      'Updating your profile...',
      'Analyzing your syllabus...',
      'Building task engine...',
      'Launching! 🚀',
    ];

    try {
      setProgress(15);
      // Update user instead of creating
      await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: formData.role,
          placementDate: formData.placementDate || null,
          dailyHours: parseInt(formData.dailyHours) || 4,
          onboarded: true
        }),
      });
      setProgress(40);

      // Parse syllabus if provided
      if (formData.syllabusText.trim()) {
        setProgress(55);
        await fetch(`${API_URL}/syllabus/parse`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: formData.syllabusText, userId }),
        });
        setProgress(75);
      }

      // Create sample tasks
      const sampleTasks = [
        { title: 'Complete Data Structures Module', status: 'TODO', priority: 'HIGH' },
        { title: 'Practice System Design', status: 'TODO', priority: 'MEDIUM' },
        { title: 'Build REST API Project', status: 'IN_PROGRESS', priority: 'HIGH' },
        { title: 'Review SQL Queries', status: 'IN_REVIEW', priority: 'LOW' },
        { title: 'Setup Git Workflow', status: 'COMPLETE', priority: 'MEDIUM' },
      ];

      for (const task of sampleTasks) {
        await fetch(`${API_URL}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...task, userId, scheduledDate: new Date().toISOString() }),
        });
      }
      setProgress(100);
    } catch (err) {
      console.error('Onboarding error:', err);
      // Continue with mock data on error
      setProgress(100);
    }

    setTimeout(() => {
      onComplete(userId);
    }, 1200);
  };

  return (
    <motion.div className="onboarding-overlay"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="onboarding-container">
        <div className="onboarding-progress">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`onboarding-progress-dot ${i <= step ? 'active' : ''}`} />
          ))}
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          {step === 0 && (
            <motion.div key="step0" className="onboarding-step"
              variants={slideVariants} initial="enter" animate="center" exit="exit"
              custom={direction} transition={transition}>
              <h2>Welcome, Sairam.</h2>
              <p>What's your current path?</p>
              <div className="onboarding-options">
                <button className={`onboarding-option ${formData.role === 'student' ? 'selected' : ''}`}
                  onClick={() => setFormData(d => ({ ...d, role: 'student' }))}>
                  <GraduationCap size={28} className="option-icon" />
                  Student
                </button>
                <button className={`onboarding-option ${formData.role === 'professional' ? 'selected' : ''}`}
                  onClick={() => setFormData(d => ({ ...d, role: 'professional' }))}>
                  <Briefcase size={28} className="option-icon" />
                  Professional
                </button>
              </div>
              <div className="onboarding-actions">
                <button className="btn btn-primary" onClick={next} disabled={!formData.role}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step1" className="onboarding-step"
              variants={slideVariants} initial="enter" animate="center" exit="exit"
              custom={direction} transition={transition}>
              <h2>The Goal.</h2>
              <p>Set your placement date and daily hour limit.</p>
              <div style={{ maxWidth: 360, margin: '0 auto' }}>
                <div className="onboarding-input-group">
                  <label className="onboarding-label">Target Placement Date</label>
                  <input type="date" className="onboarding-input"
                    value={formData.placementDate}
                    onChange={e => setFormData(d => ({ ...d, placementDate: e.target.value }))} />
                </div>
                <div className="onboarding-input-group">
                  <label className="onboarding-label">Daily Study Hours</label>
                  <input type="number" className="onboarding-input" min="1" max="16"
                    value={formData.dailyHours}
                    onChange={e => setFormData(d => ({ ...d, dailyHours: e.target.value }))} />
                </div>
              </div>
              <div className="onboarding-actions">
                <button className="btn btn-secondary" onClick={prev}><ArrowLeft size={16} /> Back</button>
                <button className="btn btn-primary" onClick={next}>Continue <ArrowRight size={16} /></button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" className="onboarding-step"
              variants={slideVariants} initial="enter" animate="center" exit="exit"
              custom={direction} transition={transition}>
              <h2>The Bridge.</h2>
              <p>Paste your syllabus below for AI-powered skill extraction.</p>
              <div style={{ maxWidth: 440, margin: '0 auto' }}>
                <textarea className="onboarding-textarea" rows="6"
                  placeholder="Paste your college syllabus here..."
                  value={formData.syllabusText}
                  onChange={e => setFormData(d => ({ ...d, syllabusText: e.target.value }))} />
              </div>
              <div className="onboarding-actions">
                <button className="btn btn-secondary" onClick={prev}><ArrowLeft size={16} /> Back</button>
                <button className="btn btn-primary" onClick={handleFinish}>
                  Build my Engine <Rocket size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" className="onboarding-step"
              variants={slideVariants} initial="enter" animate="center" exit="exit"
              custom={direction} transition={transition}>
              <div className="loading-container">
                <div className="loading-rocket"><RocketAnimation /></div>
                <h2>Building your Engine...</h2>
                <div className="loading-progress-bar">
                  <motion.div className="loading-progress-fill"
                    animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                </div>
                <p className="loading-text">
                  {progress < 30 ? 'Creating your profile...' :
                   progress < 60 ? 'Analyzing your syllabus...' :
                   progress < 90 ? 'Building task engine...' : 'Launching! 🚀'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
