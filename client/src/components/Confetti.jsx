import { useEffect, useState } from 'react';

// High-end confetti celebration animation
export default function Confetti() {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const colors = ['#6366F1', '#818CF8', '#A5B4FC', '#4338CA', '#F59E0B', '#10B981', '#EC4899'];
    const newParticles = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 8,
      rotation: Math.random() * 360,
      delay: Math.random() * 0.8,
      duration: 2 + Math.random() * 2,
      drift: (Math.random() - 0.5) * 40,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998, overflow: 'hidden' }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.x}%`,
          top: `${p.y}%`,
          width: p.shape === 'rect' ? p.size : p.size,
          height: p.shape === 'rect' ? p.size * 0.6 : p.size,
          borderRadius: p.shape === 'circle' ? '50%' : '2px',
          background: p.color,
          transform: `rotate(${p.rotation}deg)`,
          animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards`,
          opacity: 0.9,
        }} />
      ))}
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg) translateX(var(--drift, 20px)); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
