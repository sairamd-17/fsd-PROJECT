import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Send, ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function ChatPortfolio({ userId, onBack }) {
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hi! I'm the AI agent representing this portfolio. What would you like to know about the projects?" }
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
      const res = await fetch(`${API_URL}/portfolio/chat/${userId || 'demo'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await res.json();
      setMessages([...newMessages, { role: 'bot', content: data.reply }]);
    } catch {
      setMessages([...newMessages, { role: 'bot', content: "I'm having trouble connecting to my brain right now. Please try again later." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-color)' }}>
      <div className="page-header" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button onClick={onBack} className="btn" style={{ padding: '0.5rem', borderRadius: '50%' }}><ArrowLeft size={20} /></button>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>AI Agent Portfolio</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Chat with the AI representation of my skills.</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', gap: '1rem', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
            
            {msg.role === 'bot' && (
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={20} />
              </div>
            )}
            
            <div style={{ 
              background: msg.role === 'user' ? '#3b82f6' : 'var(--surface)', 
              color: msg.role === 'user' ? 'white' : 'var(--text)', 
              padding: '1rem 1.25rem', 
              borderRadius: '16px', 
              borderBottomRightRadius: msg.role === 'user' ? 0 : '16px',
              borderBottomLeftRadius: msg.role === 'bot' ? 0 : '16px',
              border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
              lineHeight: 1.5
            }}>
              {msg.content}
            </div>

            {msg.role === 'user' && (
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--surface)', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={20} />
              </div>
            )}
          </motion.div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '1rem', alignSelf: 'flex-start' }}>
             <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={20} />
             </div>
             <div style={{ background: 'var(--surface)', padding: '1rem 1.25rem', borderRadius: '16px', borderBottomLeftRadius: 0, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
               Agent is typing...
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div style={{ display: 'flex', gap: '0.75rem', maxWidth: '800px', margin: '0 auto' }}>
          <input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask about my projects, stack, or experience..." 
            className="onboarding-input"
            style={{ flex: 1, padding: '1rem' }} 
          />
          <button 
            onClick={handleSend} 
            disabled={!input.trim() || loading}
            className="btn btn-primary"
            style={{ padding: '0 1.5rem', borderRadius: '12px' }}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
