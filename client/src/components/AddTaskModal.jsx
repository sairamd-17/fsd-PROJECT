import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function AddTaskModal({ isOpen, onClose, onTaskAdded, userId, initialStatus }) {
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM', scheduledDate: '',
  });
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          status: initialStatus || 'TODO',
          userId: userId,
          scheduledDate: form.scheduledDate || new Date().toISOString(),
        }),
      });
      const task = await res.json();
      onTaskAdded(task);
      setForm({ title: '', description: '', priority: 'MEDIUM', scheduledDate: '' });
      onClose();
    } catch (err) {
      console.error('Error creating task:', err);
      // Create local fallback
      onTaskAdded({
        id: Date.now().toString(),
        ...form,
        status: initialStatus || 'TODO',
        userId,
        moved: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        scheduledDate: form.scheduledDate || new Date().toISOString(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}>
        <motion.div className="modal-content"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>New Task</h3>
            <button className="modal-close" onClick={onClose}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="onboarding-input-group">
              <label className="onboarding-label">Title</label>
              <input className="onboarding-input" placeholder="Task title..."
                value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="onboarding-input-group">
              <label className="onboarding-label">Description</label>
              <textarea className="onboarding-textarea" rows="3" placeholder="Optional description..."
                value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="onboarding-input-group" style={{ flex: 1 }}>
                <label className="onboarding-label">Priority</label>
                <select className="onboarding-input" value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div className="onboarding-input-group" style={{ flex: 1 }}>
                <label className="onboarding-label">Due Date</label>
                <input type="date" className="onboarding-input" value={form.scheduledDate}
                  onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))} />
              </div>
            </div>
            <div className="onboarding-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
