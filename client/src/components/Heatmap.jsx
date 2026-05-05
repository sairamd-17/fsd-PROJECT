import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = 'http://localhost:5000/api';
const WEEKS = 26;
const DAYS_PER_WEEK = 7;

function getHeatColor(count, wasMoved) {
  if (count === 0) return 'var(--heat-0)';
  if (wasMoved) {
    // Amber scale for rolled-over tasks
    if (count === 1) return '#FEF3C7';
    if (count === 2) return '#FDE68A';
    if (count >= 3) return '#F59E0B';
    return '#FEF3C7';
  }
  // Indigo scale for on-time completions
  if (count === 1) return 'var(--heat-1)';
  if (count === 2) return 'var(--heat-2)';
  if (count === 3) return 'var(--heat-3)';
  if (count === 4) return 'var(--heat-4)';
  if (count === 5) return 'var(--heat-5)';
  if (count >= 6) return 'var(--heat-7)';
  return 'var(--heat-0)';
}

// Generate demo progress data
function generateDemoProgress() {
  const data = [];
  for (let i = 0; i < 90; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const completed = Math.random() > 0.35 ? Math.floor(Math.random() * 5) + 1 : 0;
    data.push({
      date: d.toISOString(),
      tasksCompleted: completed,
      wasMoved: completed > 0 && Math.random() > 0.75,
    });
  }
  return data;
}

export default function Heatmap({ tasks, userId }) {
  const [streak, setStreak] = useState(0);
  const [prevStreak, setPrevStreak] = useState(0);
  const [progressData, setProgressData] = useState([]);

  useEffect(() => {
    fetchProgress();
  }, [userId]);

  const fetchProgress = async () => {
    if (!userId) {
      setProgressData(generateDemoProgress());
      setStreak(7);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/progress/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.progress?.length > 0) {
          setProgressData(data.progress);
          setPrevStreak(streak);
          setStreak(data.streak || 0);
          return;
        }
      }
    } catch { /* fallback */ }
    setProgressData(generateDemoProgress());
    setStreak(7);
  };

  const heatData = useMemo(() => {
    const data = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let w = WEEKS - 1; w >= 0; w--) {
      const week = [];
      for (let d = 0; d < DAYS_PER_WEEK; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (w * 7 + (6 - d)));
        const dateStr = date.toISOString().split('T')[0];

        // Check progress data first
        const prog = progressData.find(p => {
          const pDate = new Date(p.date).toISOString().split('T')[0];
          return pDate === dateStr;
        });

        if (prog) {
          week.push({ date: dateStr, count: prog.tasksCompleted, wasMoved: prog.wasMoved });
        } else {
          // Fall back to tasks data
          const completedTasks = (tasks || []).filter(t => t.status === 'COMPLETE');
          const count = completedTasks.filter(t => {
            const tDate = new Date(t.updatedAt || t.createdAt).toISOString().split('T')[0];
            return tDate === dateStr;
          }).length;
          const hasMoved = completedTasks.some(t => {
            const tDate = new Date(t.updatedAt || t.createdAt).toISOString().split('T')[0];
            return tDate === dateStr && t.moved;
          });
          week.push({ date: dateStr, count, wasMoved: hasMoved });
        }
      }
      data.push(week);
    }
    return data;
  }, [tasks, progressData]);

  return (
    <motion.div className="heatmap-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.5 }}>

      <div className="heatmap-header-row">
        <div className="heatmap-title">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="4" height="4" rx="1" fill="var(--accent)" />
            <rect x="6" y="1" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.6" />
            <rect x="11" y="1" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.3" />
            <rect x="1" y="6" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.5" />
            <rect x="6" y="6" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.8" />
            <rect x="11" y="6" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.2" />
            <rect x="1" y="11" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.7" />
            <rect x="6" y="11" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.4" />
            <rect x="11" y="11" width="4" height="4" rx="1" fill="var(--accent)" opacity="0.9" />
          </svg>
          Contribution Activity
        </div>

        {/* Streak Counter */}
        <div className="streak-counter">
          <span className="streak-fire">🔥</span>
          <AnimatePresence mode="wait">
            <motion.span key={streak} className="streak-number"
              initial={{ scale: 1.6, y: -5, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
              {streak}
            </motion.span>
          </AnimatePresence>
          <span className="streak-label">Day Streak</span>
        </div>
      </div>

      <div className="heatmap-grid">
        {heatData.map((week, wi) => (
          <div key={wi} className="heatmap-week">
            {week.map((day, di) => (
              <motion.div key={di} className="heatmap-cell"
                style={{ background: getHeatColor(day.count, day.wasMoved) }}
                title={`${day.date}: ${day.count} tasks${day.wasMoved ? ' (rolled over)' : ''}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.9 + (wi * 7 + di) * 0.003, duration: 0.2 }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="heatmap-legend-row">
        <div className="heatmap-legend">
          Less
          {[0, 1, 2, 4, 6].map(v => (
            <div key={v} className="heatmap-legend-cell" style={{ background: getHeatColor(v, false) }} />
          ))}
          More
        </div>
        <div className="heatmap-legend" style={{ marginLeft: 20 }}>
          <div className="heatmap-legend-cell" style={{ background: '#F59E0B' }} />
          <span>Rolled over</span>
        </div>
      </div>
    </motion.div>
  );
}
