import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Headphones, HeadphonesIcon } from 'lucide-react';

export default function FocusMode({ active, onClose, durationMinutes = 25 }) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lofiOn, setLofiOn] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!active) {
      setIsPlaying(false);
      setTimeLeft(durationMinutes * 60);
      if (audioRef.current) audioRef.current.pause();
    }
  }, [active, durationMinutes]);

  const [brainPower, setBrainPower] = useState(100);

  useEffect(() => {
    let interval;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
        // Decrease brain power slowly (100% -> 0% over 2 hours = 7200 seconds)
        setBrainPower(prev => Math.max(0, prev - (100 / 7200)));
      }, 1000);
    } else if (timeLeft === 0 && isPlaying) {
      setIsPlaying(false);
      alert('Focus session complete! Streak protected.');
      onClose(true);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft, onClose]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (lofiOn) {
      audioRef.current.pause();
      setLofiOn(false);
    } else {
      audioRef.current.play();
      setLofiOn(true);
    }
  };

  const handleAbort = () => {
    if (timeLeft > 0 && timeLeft < durationMinutes * 60) {
      const confirm = window.confirm("Exiting early means this session won't count towards your streak. Abort?");
      if (confirm) {
        setIsPlaying(false);
        onClose(false);
      }
    } else {
      onClose(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!active) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10, 10, 15, 0.95)', backdropFilter: 'blur(10px)',
          zIndex: 9999, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', color: 'white'
        }}
      >
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ textAlign: 'center', width: '100%', maxWidth: '400px' }}>
          <h2 style={{ fontSize: '1.5rem', color: '#888', marginBottom: '2rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Deep Work</h2>
          
          <div style={{ marginBottom: '2rem', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#888', marginBottom: '0.5rem' }}>
              <span>Brain Power</span>
              <span>{Math.round(brainPower)}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: '#334155', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ 
                height: '100%', 
                width: `${brainPower}%`, 
                background: brainPower < 20 ? '#ef4444' : brainPower < 50 ? '#f59e0b' : '#10b981',
                transition: 'width 1s linear, background 0.5s' 
              }} />
            </div>
            {brainPower < 20 && (
              <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                Cognitive overload detected. Consider taking a 15-minute break!
              </p>
            )}
          </div>

          <div style={{ fontSize: '7rem', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '-0.05em', lineHeight: 1, marginBottom: '3rem', color: isPlaying ? '#10b981' : '#f8fafc' }}>
            {formatTime(timeLeft)}
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            {!isPlaying && timeLeft > 0 ? (
              <button className="btn btn-primary" onClick={() => setIsPlaying(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 2rem', fontSize: '1.25rem' }}>
                <Play fill="currentColor" /> Start Focus
              </button>
            ) : (
              <button className="btn" onClick={handleAbort} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 2rem', fontSize: '1.25rem', background: '#ef4444', color: 'white', border: 'none' }}>
                <Square fill="currentColor" /> Abort
              </button>
            )}

            <button 
              onClick={toggleMusic}
              style={{
                width: '60px', height: '60px', borderRadius: '50%', border: `2px solid ${lofiOn ? '#8b5cf6' : '#334155'}`,
                background: lofiOn ? 'rgba(139, 92, 246, 0.2)' : 'transparent', color: lofiOn ? '#8b5cf6' : '#94a3b8',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              <HeadphonesIcon size={24} />
            </button>
          </div>
        </motion.div>

        {/* Lofi Track (using a free public lofi stream or a dummy audio source) */}
        <audio ref={audioRef} loop src="https://stream.zeno.fm/f3wvbbqmdg8uv" />
      </motion.div>
    </AnimatePresence>
  );
}
