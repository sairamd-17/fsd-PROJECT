import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from '@studio-freight/lenis';
import CustomCursor from './components/CustomCursor';
import TopNav from './components/TopNav';
import KanbanBoard from './components/KanbanBoard';
import Heatmap from './components/Heatmap';
import OnboardingWizard from './components/OnboardingWizard';
import AddTaskModal from './components/AddTaskModal';
import RoadmapView from './components/RoadmapView';
import ResumeAnalysis from './components/ResumeAnalysis';
import MockInterview from './components/MockInterview';
import DiscoverySprints from './components/DiscoverySprints';
import MarketPulse from './components/MarketPulse';
import PortfolioExport from './components/PortfolioExport';
import UniversityHub from './components/UniversityHub';
import FocusMode from './components/FocusMode';
import KineticText from './components/KineticText';
import PointCloudBackground from './components/PointCloudBackground';
import { Target } from 'lucide-react';
import AuthPage from './components/AuthPage';
import ProfilePage from './components/ProfilePage';
const API_URL = 'http://localhost:5000/api';

const DEMO_TASKS = [
  { id: '1', title: 'Master Data Structures', description: 'Arrays, Trees, Graphs, Hash Maps', status: 'TODO', priority: 'HIGH', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '2', title: 'System Design Fundamentals', description: 'Load balancers, caching, DB sharding', status: 'TODO', priority: 'MEDIUM', moved: true, scheduledDate: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '3', title: 'Build REST API Project', description: 'Express + Prisma + PostgreSQL', status: 'IN_PROGRESS', priority: 'HIGH', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '4', title: 'React Component Patterns', description: 'HOCs, render props, hooks', status: 'IN_PROGRESS', priority: 'MEDIUM', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '5', title: 'SQL Query Optimization', description: 'Indexing, joins, query plans', status: 'IN_REVIEW', priority: 'LOW', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '6', title: 'Git & Version Control', description: 'Branching, rebasing, CI/CD', status: 'COMPLETE', priority: 'MEDIUM', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '7', title: 'Deployment with Docker', description: 'Containerization basics', status: 'COMPLETE', priority: 'LOW', moved: false, scheduledDate: new Date().toISOString(), createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date(Date.now() - 172800000).toISOString() },
];

const contentVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('ee_token'));
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem('ee_onboarded') === 'true');
  const [userId, setUserId] = useState(() => localStorage.getItem('ee_userId'));
  const [activePage, setActivePage] = useState('dashboard');
  const [tasks, setTasks] = useState(DEMO_TASKS);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState('TODO');
  const [focusModeActive, setFocusModeActive] = useState(false);

  const fetchTasks = useCallback(async (uid) => {
    try {
      const res = await fetch(`${API_URL}/tasks/user/${uid}`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) setTasks(data);
      }
    } catch { /* Use demo tasks */ }
  }, []);

  useEffect(() => {
    if (userId) fetchTasks(userId);
  }, [userId, fetchTasks]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  const handleLogin = (user) => {
    setIsAuthenticated(true);
    setUserId(user.id);
    if (user.onboarded) {
      setOnboarded(true);
      localStorage.setItem('ee_onboarded', 'true');
    }
  };

  const handleOnboardingComplete = (uid) => {
    localStorage.setItem('ee_onboarded', 'true');
    if (uid) { localStorage.setItem('ee_userId', uid); setUserId(uid); }
    setOnboarded(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('ee_token');
    localStorage.removeItem('ee_userId');
    localStorage.removeItem('ee_onboarded');
    setIsAuthenticated(false);
    setOnboarded(false);
    setUserId(null);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'roadmap': return <motion.div key="roadmap" {...pageTransition}><RoadmapView userId={userId} /></motion.div>;
      case 'analytics': return <motion.div key="analytics" {...pageTransition}><ResumeAnalysis userId={userId} /></motion.div>;
      case 'ai': return <motion.div key="ai" {...pageTransition}><MockInterview userId={userId} /></motion.div>;
      case 'syllabus': return <motion.div key="syllabus" {...pageTransition}><DiscoverySprints userId={userId} onDomainChosen={() => {}} /></motion.div>;
      case 'schedule': return <motion.div key="schedule" {...pageTransition}><MarketPulse userId={userId} /></motion.div>;
      case 'hub': return <motion.div key="hub" {...pageTransition}><UniversityHub userId={userId} /></motion.div>;
      case 'settings': return <motion.div key="settings" {...pageTransition}><PortfolioExport userId={userId} /></motion.div>;
      case 'profile': return <motion.div key="profile" {...pageTransition}><ProfilePage userId={userId} onLogout={handleLogout} /></motion.div>;
      default: return (
        <motion.div key="dashboard" {...pageTransition}>
          <div className="page-header"><h1>Dashboard</h1><p>Track your progress and manage tasks efficiently.</p></div>
          <KanbanBoard tasks={tasks} onAddTask={(status) => { setModalStatus(status); setModalOpen(true); }} />
          <Heatmap tasks={tasks} userId={userId} />
        </motion.div>
      );
    }
  };

  return (
    <>
      <CustomCursor />
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <AuthPage key="auth" onLogin={handleLogin} />
        ) : !onboarded ? (
          <OnboardingWizard key="onboarding" onComplete={handleOnboardingComplete} userId={userId} />
        ) : (
          <motion.div key="app" className="app-layout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <PointCloudBackground />
            
            {/* The Obsidian Assembly - Coordinates */}
            <div className="obsidian-coord coord-tl">Lat: 12.8 / Long: 77.5</div>
            <div className="obsidian-coord coord-tr">V: 1.0.42</div>
            <div className="obsidian-coord coord-bl">SYNC: ACTIVE</div>
            <div className="obsidian-coord coord-br">SYS_ID: 9942</div>

            <TopNav activePage={activePage} onNavigate={setActivePage} />
            
            <motion.main className="main-canvas" variants={contentVariants} initial="hidden" animate="visible" style={{ opacity: focusModeActive ? 0.1 : 1, transition: 'opacity 0.5s' }}>
              <AnimatePresence mode="wait">{renderPage()}</AnimatePresence>
            </motion.main>

            {!focusModeActive && (
              <button 
                className="btn btn-primary"
                onClick={() => setFocusModeActive(true)}
                style={{ position: 'fixed', bottom: '2rem', right: '2rem', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 25px -5px rgba(36, 36, 36, 0.4)', zIndex: 50 }}
              >
                <Target size={20} /> Deep Focus
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <AddTaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        onTaskAdded={(task) => setTasks(prev => [task, ...prev])} userId={userId} initialStatus={modalStatus} />
      
      <FocusMode active={focusModeActive} onClose={() => setFocusModeActive(false)} durationMinutes={25} />
    </>
  );
}
