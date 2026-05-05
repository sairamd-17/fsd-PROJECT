import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';

function MagneticButton({ children, onClick, active }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 };
  const tx = useSpring(x, springConfig);
  const ty = useSpring(y, springConfig);

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    x.set((clientX - centerX) * 0.2);
    y.set((clientY - centerY) * 0.2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      className={`nav-pill ${active ? 'active' : ''}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: tx, y: ty }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.button>
  );
}

export default function TopNav({ activePage, onNavigate }) {
  const tabs = [
    { id: 'dashboard', label: '01 PLACES' },
    { id: 'roadmap', label: '02 OBJECTS' },
    { id: 'ai', label: '03 INTERVIEW' },
    { id: 'analytics', label: '04 ANALYTICS' },
    { id: 'profile', label: '05 PROFILE' }
  ];

  return (
    <div className="top-nav-capsule">
      {tabs.map((tab) => (
        <MagneticButton 
          key={tab.id}
          active={activePage === tab.id}
          onClick={() => onNavigate(tab.id)}
        >
          {tab.label}
        </MagneticButton>
      ))}
    </div>
  );
}
