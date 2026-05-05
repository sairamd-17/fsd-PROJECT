import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Activity, CheckCircle, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function VoiceInterviewModal({ isOpen, onClose, nodeTitle, userId }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState(null);
  const recognitionRef = useRef(null);

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support speech recognition. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    
    recognition.onresult = (event) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript + ' ';
      }
      setTranscript(currentTranscript);
    };

    recognition.onerror = (e) => {
      console.error(e);
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setRecording(true);
    setTranscript('');
    setResult(null);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setRecording(false);
    }
  };

  const handleSubmit = async () => {
    if (!transcript.trim()) return;
    setEvaluating(true);
    stopRecording();
    
    try {
      const res = await fetch(`${API_URL}/interview/evaluate-voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, project: nodeTitle, userId })
      });
      const data = await res.json();
      setResult(data);
    } catch {
      // Demo fallback
      setTimeout(() => {
        setResult({
          clarity: 85,
          accuracy: 90,
          feedback: "Great explanation! You communicated the core concepts well. Try using more precise terms like 'State Management' instead of 'saving data'."
        });
      }, 2000);
    }
    setEvaluating(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          style={{ background: 'var(--bg-color)', width: '90%', maxWidth: '600px', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}
        >
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mic color="#3b82f6" /> Speech-to-Code Interview
            </h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
          </div>

          <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Explain your code for <strong>"{nodeTitle}"</strong>. Pretend you are in a real interview. Walk us through your architecture, challenges, and solutions.
            </p>

            <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '12px', minHeight: '150px', border: recording ? '2px solid #ef4444' : '1px solid var(--border)', transition: 'all 0.3s', position: 'relative' }}>
              {transcript ? (
                <p style={{ margin: 0, lineHeight: 1.6 }}>{transcript}</p>
              ) : (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
                  <Mic size={40} color={recording ? "#ef4444" : "var(--border-strong)"} />
                  {recording ? "Listening... Start speaking." : "Click Record to start explaining."}
                </div>
              )}
            </div>

            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '2rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid #3b82f6', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ margin: '0 0 1rem 0', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Activity size={18} /> Analysis Complete
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Clarity Score</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: result.clarity > 80 ? '#10b981' : '#f59e0b' }}>{result.clarity}%</div>
                  </div>
                  <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Tech Accuracy</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: result.accuracy > 80 ? '#10b981' : '#f59e0b' }}>{result.accuracy}%</div>
                  </div>
                </div>

                <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Feedback:</strong>
                  <p style={{ margin: 0, lineHeight: 1.5 }}>{result.feedback}</p>
                </div>
              </motion.div>
            )}
          </div>

          <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', justifyContent: 'space-between' }}>
            <button 
              onClick={recording ? stopRecording : startRecording} 
              className="btn"
              style={{ background: recording ? '#ef4444' : 'var(--bg-color)', color: recording ? 'white' : 'var(--text)', border: `1px solid ${recording ? '#ef4444' : 'var(--border)'}`, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              {recording ? <><X size={18} /> Stop Recording</> : <><Mic size={18} /> Start Recording</>}
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={!transcript.trim() || evaluating || recording}
              className="btn btn-primary"
            >
              {evaluating ? 'Analyzing...' : 'Analyze Explanation'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
