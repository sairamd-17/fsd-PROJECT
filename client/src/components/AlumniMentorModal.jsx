import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, User, Send } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function AlumniMentorModal({ isOpen, onClose, nodeTitle, userId }) {
  const [messages, setMessages] = useState([
    { role: 'mentor', content: `Hey there! I see you're tackling the "${nodeTitle}" project. I actually built something very similar when I interviewed at Atlassian last year. Want some tips on what interviewers look for in this?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const newMessages = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/interview/mentor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, context: nodeTitle, history: newMessages, userId })
      });
      const data = await res.json();
      setMessages([...newMessages, { role: 'mentor', content: data.reply || "That's a great approach! Just remember to focus on edge cases." }]);
    } catch {
      // Fallback if API is not running
      setTimeout(() => {
        setMessages([...newMessages, { role: 'mentor', content: "That's a great approach! Just remember to focus on edge cases and make sure your code is modular. I got asked a lot about how I structured my components." }]);
      }, 1000);
    }
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          style={{ background: '#1e293b', width: '90%', maxWidth: '500px', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '80vh', border: '1px solid #334155' }}
        >
          {/* Header */}
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to right, #1e293b, #0f172a)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User color="white" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>Rahul (Alumni)</h3>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>SWE @ Atlassian</span>
              </div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={20} /></button>
          </div>

          {/* Chat Area */}
          <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#0f172a' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{ 
                  background: msg.role === 'user' ? '#3b82f6' : '#1e293b', 
                  color: 'white', 
                  padding: '0.75rem 1rem', 
                  borderRadius: '12px', 
                  maxWidth: '80%',
                  borderBottomRightRadius: msg.role === 'user' ? 0 : '12px',
                  borderBottomLeftRadius: msg.role === 'mentor' ? 0 : '12px',
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ background: '#1e293b', padding: '0.75rem 1rem', borderRadius: '12px', color: '#94a3b8' }}>Typing...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '1rem', borderTop: '1px solid #334155', background: '#1e293b', display: 'flex', gap: '0.5rem' }}>
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask about interview patterns..." 
              style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white', outline: 'none' }} 
            />
            <button 
              onClick={handleSend} 
              disabled={!input.trim() || loading}
              style={{ padding: '0 1.25rem', borderRadius: '8px', background: '#3b82f6', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={18} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
