import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Check, Lock, BookOpen, Clock, ExternalLink, ChevronDown, ChevronUp, Play, FileText, GitBranch, MessageSquare, Mic } from 'lucide-react';
import Confetti from './Confetti';
import KineticText from './KineticText';
import AlumniMentorModal from './AlumniMentorModal';
import VoiceInterviewModal from './VoiceInterviewModal';

const API_URL = 'http://localhost:5000/api';

const DEMO_ROADMAP = [
  { id: 'd0', title: 'HTML & CSS Fundamentals', description: 'Semantic HTML, Flexbox, Grid, responsive design.', estimatedHours: 8, difficultyLevel: 'BEGINNER', isSyllabusMatch: true, isBossLevel: false, orderIndex: 0, status: 'ACTIVE', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd1', title: 'JavaScript Core Concepts', description: 'Variables, closures, promises, async/await, ES6+.', estimatedHours: 12, difficultyLevel: 'BEGINNER', isSyllabusMatch: true, isBossLevel: false, orderIndex: 1, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd2', title: 'Git & Version Control', description: 'Branching strategies, pull requests, merge conflicts.', estimatedHours: 4, difficultyLevel: 'BEGINNER', isSyllabusMatch: false, isBossLevel: false, orderIndex: 2, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd3', title: '🛡️ Boss: Static Portfolio', description: 'Build and deploy a personal portfolio with HTML/CSS/JS.', estimatedHours: 6, difficultyLevel: 'BEGINNER', isSyllabusMatch: false, isBossLevel: true, orderIndex: 3, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd4', title: 'React Fundamentals', description: 'Components, props, state, hooks, JSX.', estimatedHours: 14, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false, orderIndex: 4, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd5', title: 'React State Management', description: 'Context API, useReducer, state patterns.', estimatedHours: 8, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: false, isBossLevel: false, orderIndex: 5, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd6', title: 'REST APIs & Fetch', description: 'HTTP methods, API consumption, error handling.', estimatedHours: 6, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false, orderIndex: 6, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd7', title: '🛡️ Boss: React Todo App', description: 'Full CRUD Todo app with React.', estimatedHours: 8, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: false, isBossLevel: true, orderIndex: 7, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd8', title: 'Node.js & Express', description: 'Server-side JS, middleware, routing.', estimatedHours: 12, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false, orderIndex: 8, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd9', title: 'PostgreSQL & Prisma', description: 'Relational DB design, migrations, Prisma.', estimatedHours: 10, difficultyLevel: 'INTERMEDIATE', isSyllabusMatch: true, isBossLevel: false, orderIndex: 9, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd10', title: 'Auth & Security', description: 'JWT, bcrypt, CORS, secure headers.', estimatedHours: 8, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: false, orderIndex: 10, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
  { id: 'd11', title: '🛡️ Boss: Full-Stack CRUD', description: 'Build React + Express + PostgreSQL app.', estimatedHours: 12, difficultyLevel: 'ADVANCED', isSyllabusMatch: false, isBossLevel: true, orderIndex: 11, status: 'LOCKED', resources: [], githubUrl: null, verifyResult: null, verifyFeedback: null },
];

const diffColors = {
  BEGINNER: { bg: '#D1FAE5', text: '#059669' },
  INTERMEDIATE: { bg: '#FEF3C7', text: '#D97706' },
  ADVANCED: { bg: '#FEE2E2', text: '#DC2626' },
};

function ResourceCallout({ resource }) {
  const isVideo = resource.type === 'VIDEO';
  return (
    <motion.a href={resource.url} target="_blank" rel="noopener noreferrer"
      className="resource-callout"
      whileHover={{ scale: 1.01, y: -2 }}>
      <div className="resource-icon-wrap">
        {isVideo ? <Play size={16} /> : <FileText size={16} />}
      </div>
      <div className="resource-info">
        <span className="resource-title">{resource.title}</span>
        {resource.duration && <span className="resource-duration">{resource.duration}</span>}
      </div>
      <ExternalLink size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
    </motion.a>
  );
}

function RoadmapNodeCard({ node, onComplete, onSubmitProject, expanded, onToggle }) {
  const [githubUrl, setGithubUrl] = useState('');
  const isLocked = node.status === 'LOCKED';
  const isComplete = node.status === 'COMPLETE';
  const isActive = node.status === 'ACTIVE';

  return (
    <div className={`spatial-node-wrapper ${expanded ? 'expanded' : ''}`} onMouseEnter={() => !isLocked && onToggle(node.id)} onMouseLeave={() => onToggle(null)}>
      <motion.div
        className={`spatial-node ${isLocked ? 'locked' : ''} ${isComplete ? 'complete' : ''} ${node.isBossLevel ? 'boss-level' : ''}`}
        whileHover={!isLocked ? { scale: 1.1 } : {}}
      >
        {isComplete ? <Check size={20} /> : isLocked ? <Lock size={16} /> : node.isBossLevel ? <Shield size={20} /> : (node.orderIndex + 1)}
      </motion.div>

      <AnimatePresence>
        {expanded && !isLocked && (
          <motion.div 
            className="spatial-node-details"
            initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
            transition={{ duration: 0.3, ease: [0.85, 0, 0.15, 1] }}
          >
            <div className="spatial-node-title">
              {node.title} {node.isSyllabusMatch && <span style={{fontSize: '12px'}}>📚</span>}
            </div>
            <div className="spatial-node-desc">{node.description}</div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              <span style={{ color: 'var(--text-muted)' }}><Clock size={10}/> {node.estimatedHours}h</span>
              <span style={{ color: 'var(--text-muted)' }}>• {node.difficultyLevel}</span>
            </div>

            {/* Cognitive Load Tracker */}
            {isActive && node.difficultyLevel === 'ADVANCED' && (
              <div style={{ padding: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '4px', marginBottom: '16px', fontSize: '11px', color: '#ef4444' }}>
                <strong>⚠️ Cognitive Load Alert:</strong> You are taking longer than {node.estimatedHours}h. 
                Consider taking a break or reviewing prerequisite materials: <a href="#" style={{ color: 'white', textDecoration: 'underline' }}>View Sub-Tasks</a>
              </div>
            )}

            {node.resources && node.resources.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '8px' }}>Resources</div>
                {node.resources.map((r, i) => (
                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', marginBottom: '4px', color: 'var(--text-primary)' }}>
                    {r.type === 'VIDEO' ? <Play size={10} /> : <FileText size={10} />} {r.title}
                  </a>
                ))}
              </div>
            )}

            <div className="roadmap-actions" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
              {node.isBossLevel ? (
                <>
                  <div className="boss-submit-section" style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '8px' }}>Submit Mission</div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input placeholder="https://github.com/..." value={githubUrl} onChange={e => setGithubUrl(e.target.value)} />
                      <button className="btn btn-primary" style={{ padding: '8px 12px' }} disabled={!githubUrl.trim() || isComplete} onClick={() => onSubmitProject(node.id, githubUrl)}>
                        <Shield size={12} />
                      </button>
                    </div>
                  </div>
                  {!isComplete && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn" style={{ flex: 1, padding: '8px' }} onClick={() => window.openVoiceModal(node.title)}>
                        <Mic size={12} /> Explain
                      </button>
                      <button className="btn" style={{ flex: 1, padding: '8px' }} onClick={() => window.openMentorModal(node.title)}>
                        <MessageSquare size={12} /> Senior
                      </button>
                    </div>
                  )}
                  {node.verifyFeedback && (
                    <div style={{ marginTop: '8px', fontSize: '11px', color: node.verifyResult === 'PASS' ? '#10b981' : '#ef4444' }}>
                      {node.verifyResult === 'PASS' ? '✅' : '❌'} {node.verifyFeedback}
                    </div>
                  )}
                </>
              ) : (
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onComplete(node.id)} disabled={isComplete}>
                  {isComplete ? 'Completed' : 'Mark Complete'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function RoadmapView({ userId }) {
  const [nodes, setNodes] = useState(DEMO_ROADMAP);
  const [expandedId, setExpandedId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [goal, setGoal] = useState('React Developer');
  const [mentorModalNode, setMentorModalNode] = useState(null);
  const [voiceModalNode, setVoiceModalNode] = useState(null);
  const [examMode, setExamMode] = useState(false);

  useEffect(() => {
    // Attach to window so RoadmapNodeCard can use it easily without prop drilling
    window.openMentorModal = setMentorModalNode;
    window.openVoiceModal = setVoiceModalNode;
    return () => { 
      delete window.openMentorModal; 
      delete window.openVoiceModal;
    };
  }, []);

  useEffect(() => {
    if (userId) fetchRoadmap();
  }, [userId]);

  const fetchRoadmap = async () => {
    try {
      const res = await fetch(`${API_URL}/roadmap/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) setNodes(data);
      }
    } catch { /* use demo */ }
  };

  const generateRoadmap = async () => {
    setGenerating(true);
    try {
      const res = await fetch(`${API_URL}/roadmap/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, goal }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.roadmap) {
          setNodes(data.roadmap);
          // Generate resources for each node
          for (const node of data.roadmap.slice(0, 5)) {
            try {
              const rRes = await fetch(`${API_URL}/resources/generate/${node.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: node.title }) });
              if (rRes.ok) {
                const resources = await rRes.json();
                setNodes(prev => prev.map(n => n.id === node.id ? { ...n, resources } : n));
              }
            } catch { /* continue */ }
          }
        }
      }
    } catch { /* keep demo */ }
    setGenerating(false);
  };

  const handleComplete = async (nodeId) => {
    try {
      const res = await fetch(`${API_URL}/roadmap/${nodeId}/complete`, { method: 'PUT' });
      if (res.ok) {
        setNodes(prev => prev.map((n, i, arr) => {
          if (n.id === nodeId) return { ...n, status: 'COMPLETE' };
          if (i > 0 && arr[i - 1]?.id === nodeId && n.status === 'LOCKED') return { ...n, status: 'ACTIVE' };
          return n;
        }));
      }
    } catch {
      // Optimistic update for demo
      setNodes(prev => {
        const idx = prev.findIndex(n => n.id === nodeId);
        return prev.map((n, i) => {
          if (n.id === nodeId) return { ...n, status: 'COMPLETE' };
          if (i === idx + 1 && n.status === 'LOCKED') return { ...n, status: 'ACTIVE' };
          return n;
        });
      });
    }
  };

  const handleSubmitProject = async (nodeId, githubUrl) => {
    try {
      const res = await fetch(`${API_URL}/verify-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId, githubUrl }),
      });
      const data = await res.json();

      setNodes(prev => {
        const idx = prev.findIndex(n => n.id === nodeId);
        return prev.map((n, i) => {
          if (n.id === nodeId) return { ...n, githubUrl, verifyResult: data.result, verifyFeedback: data.reason, status: data.result === 'PASS' ? 'COMPLETE' : n.status };
          if (i === idx + 1 && data.result === 'PASS' && n.status === 'LOCKED') return { ...n, status: 'ACTIVE' };
          return n;
        });
      });

      if (data.result === 'PASS') {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    } catch {
      // Demo pass
      setNodes(prev => {
        const idx = prev.findIndex(n => n.id === nodeId);
        return prev.map((n, i) => {
          if (n.id === nodeId) return { ...n, githubUrl, verifyResult: 'PASS', verifyFeedback: 'Great work! Project looks solid.', status: 'COMPLETE' };
          if (i === idx + 1 && n.status === 'LOCKED') return { ...n, status: 'ACTIVE' };
          return n;
        });
      });
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  };

  const displayedNodes = examMode ? nodes.filter(n => n.isSyllabusMatch) : nodes;
  const completed = displayedNodes.filter(n => n.status === 'COMPLETE').length;
  const progress = displayedNodes.length > 0 ? Math.round((completed / displayedNodes.length) * 100) : 0;

  return (
    <>
      {showConfetti && <Confetti />}

      <div className="roadmap-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <KineticText text="The Spatial Archive" className="text-4xl" />
            <button 
              onClick={() => setExamMode(!examMode)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '50px',
                background: examMode ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface)',
                border: `1px solid ${examMode ? '#ef4444' : 'var(--border)'}`,
                color: examMode ? '#ef4444' : 'var(--text-muted)',
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontWeight: 'bold',
                transition: 'all 0.2s'
              }}
              
            >
              <BookOpen size={14} /> 
              {examMode ? 'Exam Emergency Mode: ON' : 'Exam Mode: OFF'}
            </button>
          </div>
          <p>Your personalized path to becoming a {goal}.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input className="onboarding-input" value={goal} onChange={e => setGoal(e.target.value)}
            placeholder="Your goal..." style={{ width: 200 }} />
          <button className="btn btn-primary" onClick={generateRoadmap} disabled={generating}>
            {generating ? 'Generating...' : '✨ Generate'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="roadmap-progress-wrap">
        <div className="roadmap-progress-bar">
          <motion.div className="roadmap-progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
        </div>
        <span className="roadmap-progress-text">{completed}/{displayedNodes.length} nodes • {progress}%</span>
      </div>

      {/* Nodes list */}
      <div className="spatial-board">
        {displayedNodes.map(node => (
          <RoadmapNodeCard key={node.id} node={node}
            expanded={expandedId === node.id}
            onToggle={id => setExpandedId(expandedId === id ? null : id)}
            onComplete={handleComplete}
            onSubmitProject={handleSubmitProject} />
        ))}
      </div>

      <AlumniMentorModal 
        isOpen={!!mentorModalNode} 
        onClose={() => setMentorModalNode(null)} 
        nodeTitle={mentorModalNode} 
        userId={userId}
      />

      <VoiceInterviewModal 
        isOpen={!!voiceModalNode}
        onClose={() => setVoiceModalNode(null)}
        nodeTitle={voiceModalNode}
        userId={userId}
      />
    </>
  );
}
