import { useState } from 'react';
import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';
import { Upload, FileText, AlertTriangle, TrendingUp } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const DEMO_REPORT = {
  userSkills: [
    { skill: 'HTML/CSS', level: 75 }, { skill: 'JavaScript', level: 65 },
    { skill: 'React', level: 50 }, { skill: 'Node.js', level: 40 },
    { skill: 'SQL', level: 55 }, { skill: 'System Design', level: 20 },
    { skill: 'Testing', level: 15 }, { skill: 'DevOps', level: 10 },
  ],
  marketStandard: [
    { skill: 'HTML/CSS', level: 85 }, { skill: 'JavaScript', level: 90 },
    { skill: 'React', level: 85 }, { skill: 'Node.js', level: 80 },
    { skill: 'SQL', level: 75 }, { skill: 'System Design', level: 70 },
    { skill: 'Testing', level: 65 }, { skill: 'DevOps', level: 60 },
  ],
  gaps: [
    { skill: 'System Design', gap: 50, priority: 'HIGH' },
    { skill: 'DevOps', gap: 50, priority: 'HIGH' },
    { skill: 'Testing', gap: 50, priority: 'HIGH' },
    { skill: 'Node.js', gap: 40, priority: 'MEDIUM' },
    { skill: 'React', gap: 35, priority: 'MEDIUM' },
  ],
  summary: 'You have strong fundamentals in HTML/CSS and SQL. Focus on System Design, DevOps, and Testing to match top product company standards.',
};

export default function ResumeAnalysis({ userId }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');

  const analyzeResume = async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      if (file) formData.append('resume', file);
      else formData.append('resumeText', resumeText);
      formData.append('userId', userId || 'demo');

      const res = await fetch(`${API_URL}/resume/analyze`, { method: 'POST', body: formData });
      if (res.ok) { setReport(await res.json()); setLoading(false); return; }
    } catch { /* fallback */ }
    setReport(DEMO_REPORT);
    setLoading(false);
  };

  const chartData = report ? report.userSkills.map((s, i) => ({
    skill: s.skill,
    You: s.level,
    Market: report.marketStandard[i]?.level || 70,
  })) : [];

  const priorityColors = { HIGH: '#DC2626', MEDIUM: '#D97706', LOW: '#059669' };

  return (
    <div>
      <div className="page-header">
        <h1>Resume Gap Analysis</h1>
        <p>Compare your skills against top product company requirements.</p>
      </div>

      {!report ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="resume-upload-section">
          <div className="resume-upload-card">
            <div className="upload-icon-wrap"><Upload size={28} /></div>
            <h3>Upload Your Resume</h3>
            <p>Upload a PDF or paste your resume text below.</p>

            <label className="btn btn-primary" style={{ marginTop: 16 }}>
              <FileText size={14} /> Choose PDF
              <input type="file" accept=".pdf" hidden onChange={e => e.target.files[0] && analyzeResume(e.target.files[0])} />
            </label>

            <div className="resume-divider"><span>or paste text</span></div>

            <textarea className="onboarding-textarea" rows="5" placeholder="Paste your resume content here..."
              value={resumeText} onChange={e => setResumeText(e.target.value)} />

            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => analyzeResume(null)}
              disabled={!resumeText.trim() && !loading}>
              {loading ? 'Analyzing...' : '🔍 Analyze Resume'}
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Radar Chart */}
          <div className="radar-chart-card">
            <h3 style={{ marginBottom: 4 }}>Skills Comparison</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>Your skills vs market standard</p>
            <ResponsiveContainer width="100%" height={360}>
              <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="rgba(0,0,0,0.06)" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: '#4B5563' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                <Radar name="You" dataKey="You" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} strokeWidth={2} />
                <Radar name="Market Standard" dataKey="Market" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.1} strokeWidth={2} strokeDasharray="5 5" />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary */}
          <div className="gap-summary-card">
            <TrendingUp size={18} style={{ color: 'var(--accent)' }} />
            <p>{report.summary}</p>
          </div>

          {/* Gap list */}
          <div className="gap-list">
            <h3 style={{ marginBottom: 12 }}>Priority Gaps</h3>
            {report.gaps.map((g, i) => (
              <motion.div key={i} className="gap-item"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}>
                <div className="gap-item-info">
                  <AlertTriangle size={14} style={{ color: priorityColors[g.priority] }} />
                  <span className="gap-skill-name">{g.skill}</span>
                  <span className="gap-priority-tag" style={{ background: `${priorityColors[g.priority]}15`, color: priorityColors[g.priority] }}>{g.priority}</span>
                </div>
                <div className="gap-bar-wrap">
                  <motion.div className="gap-bar-fill" initial={{ width: 0 }} animate={{ width: `${g.gap}%` }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                    style={{ background: priorityColors[g.priority] }} />
                </div>
                <span className="gap-value">{g.gap}%</span>
              </motion.div>
            ))}
          </div>

          <button className="btn btn-secondary" style={{ marginTop: 20 }} onClick={() => setReport(null)}>
            ← Re-analyze
          </button>
        </motion.div>
      )}
    </div>
  );
}
