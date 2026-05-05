import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Briefcase, MapPin, Building2, Flame } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

const API_URL = 'http://localhost:5000/api';

const DEMO_MARKET = {
  domain: 'Full-Stack Developer', location: 'Bangalore',
  salaryRange: { min: 6, max: 18, currency: '₹', unit: 'LPA' },
  trending: true, jobOpenings: 12400, growthRate: '+23%',
  topCompanies: ['Google', 'Microsoft', 'Flipkart', 'Razorpay', 'Swiggy'],
  demandLevel: 'HIGH',
  skills: [
    { name: 'React', demand: 92 }, { name: 'Node.js', demand: 88 },
    { name: 'TypeScript', demand: 85 }, { name: 'PostgreSQL', demand: 78 },
    { name: 'AWS', demand: 75 }, { name: 'Docker', demand: 72 },
  ],
};

export default function MarketPulse({ userId }) {
  const [data, setData] = useState(DEMO_MARKET);
  const [domain, setDomain] = useState('Full-Stack Developer');
  const [loading, setLoading] = useState(false);

  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const fetchMarket = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/market/pulse`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, location: 'Bangalore' }),
      });
      if (res.ok) setData(await res.json());
    } catch { /* use demo */ }
    setLoading(false);
  };

  const handleSyncRoadmap = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${API_URL}/market/sync`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, domain }),
      });
      const resData = await res.json();
      setSyncResult(resData);
      setTimeout(() => setSyncResult(null), 5000);
    } catch (err) { console.error(err); }
    setSyncing(false);
  };

  useEffect(() => { fetchMarket(); }, []);

  const barColors = ['#6366F1', '#818CF8', '#A5B4FC', '#C7D2FE', '#DDD6FE', '#E0E7FF'];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Market Pulse</h1>
          <p>Real-time market insights and salary data for your domain.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleSyncRoadmap} disabled={syncing} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {syncing ? 'Syncing...' : <><TrendingUp size={16} /> Sync Roadmap</>}
        </button>
      </div>

      <AnimatePresence>
        {syncResult && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', borderRadius: '8px', marginBottom: '1rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Flame size={18} className="pulse-animation" /> 
            {syncResult.status === 'updated' 
              ? `New Industry Standard Detected! Added "Bonus: Learn ${syncResult.trendingTech}" to your roadmap.` 
              : `Your roadmap is up to date with the latest trend: ${syncResult.trendingTech}`}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
        <input className="onboarding-input" value={domain} onChange={e => setDomain(e.target.value)}
          placeholder="Your domain..." style={{ maxWidth: 280 }} />
        <button className="btn btn-primary" onClick={fetchMarket} disabled={loading}>
          {loading ? 'Loading...' : '📊 Get Pulse'}
        </button>
      </div>

      <div className="market-grid">
        {/* Salary Card — Glassmorphism */}
        <motion.div className="market-salary-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="salary-header">
            <Briefcase size={18} />
            <span>Potential Starting Salary</span>
            {data.trending && <span className="trending-tag"><Flame size={12} /> Trending</span>}
          </div>
          <div className="salary-range">
            <span className="salary-currency">{data.salaryRange.currency}</span>
            <motion.span className="salary-amount" key={data.salaryRange.min}
              initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
              {data.salaryRange.min}L — {data.salaryRange.max}L
            </motion.span>
            <span className="salary-unit">{data.salaryRange.unit}</span>
          </div>
          <div className="salary-meta">
            <span><MapPin size={12} /> {data.location}</span>
            <span><Building2 size={12} /> {data.jobOpenings?.toLocaleString()} openings</span>
            <span><TrendingUp size={12} /> {data.growthRate} growth</span>
          </div>
        </motion.div>

        {/* Companies */}
        <motion.div className="market-companies-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3>Top Hiring Companies</h3>
          <div className="company-list">
            {data.topCompanies?.map((c, i) => (
              <motion.div key={i} className="company-chip" initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.2 + i * 0.08, type: 'spring' }}>
                {c}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Skill Demand Chart */}
      <motion.div className="market-skills-chart" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h3>In-Demand Skills</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data.skills} layout="vertical" margin={{ left: 80 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 13, fill: '#4B5563', fontWeight: 500 }} width={75} />
            <Bar dataKey="demand" radius={[0, 6, 6, 0]} barSize={20}>
              {data.skills?.map((_, i) => <Cell key={i} fill={barColors[i % barColors.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
