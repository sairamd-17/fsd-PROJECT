import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Briefcase, GraduationCap, Target, Clock, Calendar, Flame, LogOut } from 'lucide-react';
import KineticText from './KineticText';

const API_URL = 'http://localhost:5000/api';

export default function ProfilePage({ userId, onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/users/${userId}`);
        if (!res.ok) throw new Error('Failed to load profile data');
        const data = await res.json();
        setUser(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchProfile();
  }, [userId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
        Loading your profile...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 0', textAlign: 'center' }}>
        <div style={{ color: '#ef4444', marginBottom: '2rem' }}>
          {error} (Your session might have expired or the database was reset)
        </div>
        <button 
          onClick={onLogout}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem', borderRadius: '8px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #ef4444', color: '#ef4444',
            cursor: 'pointer', fontWeight: 'bold'
          }}
        >
          <LogOut size={16} /> Disconnect & Login Again
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <KineticText text="Identity & Stats" className="text-4xl" />
        <button 
          onClick={onLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem', borderRadius: '8px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #ef4444', color: '#ef4444',
            cursor: 'pointer', fontWeight: 'bold'
          }}
        >
          <LogOut size={16} /> Disconnect
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* Main Info Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{
            padding: '2rem',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            display: 'flex', flexDirection: 'column', gap: '1.5rem'
          }}
        >
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Personal Details</h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <User style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Full Name</p>
              <p style={{ fontWeight: 'bold' }}>{user.name}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Mail style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email Address</p>
              <p style={{ fontWeight: 'bold' }}>{user.email || 'N/A'}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Briefcase style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Role</p>
              <p style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{user.role}</p>
            </div>
          </div>

          {user.college && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <GraduationCap style={{ color: 'var(--text-muted)' }} />
              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>University / College</p>
                <p style={{ fontWeight: 'bold' }}>{user.college}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Engine Stats Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{
            padding: '2rem',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            display: 'flex', flexDirection: 'column', gap: '1.5rem'
          }}
        >
          <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Engine Parameters</h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Target style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Goal</p>
              <p style={{ fontWeight: 'bold' }}>{user.goal || 'Not set'}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Calendar style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target Placement Date</p>
              <p style={{ fontWeight: 'bold' }}>
                {user.placementDate ? new Date(user.placementDate).toLocaleDateString() : 'Not set'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Clock style={{ color: 'var(--text-muted)' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily Bandwidth</p>
              <p style={{ fontWeight: 'bold' }}>{user.dailyHours} Hours / Day</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Flame style={{ color: '#f59e0b' }} />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Activity Streak</p>
              <p style={{ fontWeight: 'bold', color: '#f59e0b' }}>{user.streak} Days</p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
