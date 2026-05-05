import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function UniversityHub({ userId }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [feed, setFeed] = useState([]);
  const [college, setCollege] = useState('VIT'); // Hardcoded default or fetch from user

  useEffect(() => {
    // Fetch Leaderboard
    fetch(`${API_URL}/hub/leaderboard?college=${college}`)
      .then(res => res.json())
      .then(data => setLeaderboard(data))
      .catch(err => console.error(err));

    // Fetch Feed
    fetch(`${API_URL}/hub/feed?college=${college}`)
      .then(res => res.json())
      .then(data => setFeed(data))
      .catch(err => console.error(err));
  }, [college]);

  return (
    <div className="hub-container" style={{ padding: '2rem 0' }}>
      <div className="page-header">
        <h1>University Hub</h1>
        <p>See what your peers at {college} are up to.</p>
      </div>

      <div className="hub-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div className="leaderboard-section">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.25rem' }}>
            <Trophy size={20} color="#f59e0b" /> Streak War
          </h2>
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderRadius: '12px', background: 'var(--surface)' }}>
            {leaderboard.length === 0 ? <p className="text-muted">No data available.</p> : leaderboard.map((user, idx) => (
              <div key={user.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span style={{ color: '#888', fontWeight: 'bold' }}>#{idx + 1}</span>
                  <span style={{ color: 'var(--text)' }}>{user.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ef4444', fontWeight: 'bold' }}>
                  <Flame size={16} /> {user.streak}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="feed-section">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.25rem' }}>
            <Zap size={20} color="#3b82f6" /> Hotline
          </h2>
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderRadius: '12px', background: 'var(--surface)' }}>
            {feed.length === 0 ? <p className="text-muted">No recent activity.</p> : feed.map(act => (
              <div key={act.id} style={{ padding: '1rem', borderLeft: '3px solid #3b82f6', background: 'rgba(255,255,255,0.03)', marginBottom: '0.5rem', borderRadius: '4px' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text)', margin: 0 }}>
                  <strong style={{ color: '#3b82f6' }}>{act.user?.name || 'Someone'}</strong> {act.message}
                </p>
                <small style={{ color: '#888', marginTop: '0.5rem', display: 'block' }}>
                  {new Date(act.createdAt).toLocaleString()}
                </small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
