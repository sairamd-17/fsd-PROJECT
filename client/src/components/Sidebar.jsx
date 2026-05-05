import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Map, TrendingUp, Compass, BarChart3, Sparkles, Settings, Award, Users } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: Map, label: 'Roadmap', id: 'roadmap' },
  { icon: TrendingUp, label: 'Market Pulse', id: 'schedule' },
  { icon: Compass, label: 'Discovery', id: 'syllabus' },
  { icon: BarChart3, label: 'Gap Analysis', id: 'analytics' },
  { icon: Sparkles, label: 'Mock Interview', id: 'ai' },
  { icon: Users, label: 'University Hub', id: 'hub' },
];

const sidebarVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

function MagneticIcon({ children }) {
  const ref = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 40) {
      const pull = Math.min(6, (40 - dist) / 40 * 6);
      ref.current.style.transform = `translate(${(dx / dist) * pull}px, ${(dy / dist) * pull}px)`;
    } else {
      ref.current.style.transform = 'translate(0, 0)';
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = 'translate(0, 0)';
  }, []);

  return (
    <div ref={ref} className="icon-wrapper" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
      style={{ transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
      {children}
    </div>
  );
}

export default function Sidebar({ activePage, onNavigate, userName }) {
  const initials = userName ? userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'SR';

  return (
    <motion.aside className="sidebar" variants={sidebarVariants} initial="hidden" animate="visible">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">EE</div>
        <span className="sidebar-logo-text">Execution Engine</span>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Workspace</div>
        {navItems.map((item) => (
          <button key={item.id}
            className={`sidebar-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}>
            <MagneticIcon><item.icon size={18} /></MagneticIcon>
            {item.label}
          </button>
        ))}

        <div className="sidebar-section-label">Career</div>
        <button className={`sidebar-item ${activePage === 'settings' ? 'active' : ''}`}
          onClick={() => onNavigate('settings')}>
          <MagneticIcon><Award size={18} /></MagneticIcon>
          Portfolio
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-avatar">
          <div className="sidebar-avatar-circle">{initials}</div>
          <div className="sidebar-avatar-info">
            <span className="sidebar-avatar-name">{userName || 'Sairam'}</span>
            <span className="sidebar-avatar-role">Student</span>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
