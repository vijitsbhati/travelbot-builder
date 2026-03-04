'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function findAnswer(question, qaList) {
  const q = question.toLowerCase();
  for (const pair of qaList) {
    if (pair.q.toLowerCase().split(' ').some(word => word.length > 3 && q.includes(word))) {
      return pair.a;
    }
  }
  return null;
}

const PlaneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
  </svg>
);
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

export default function BotPage({ params }) {
  const { slug } = params;
  const [bot, setBot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  useEffect(() => {
    async function loadBot() {
      const { data, error } = await supabase
        .from('bots')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error || !data) { setNotFound(true); setLoading(false); return; }
      setBot(data);
      setMessages([{ from: 'bot', text: `👋 Hi! I'm TravelBot. Ask me anything about your next adventure!`, time: getTime() }]);
      setLoading(false);
    }
    loadBot();
  }, [slug]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || !bot) return;
    setMessages(m => [...m, { from: 'user', text, time: getTime() }]);
    setInput('');
    setIsTyping(true);

    try {
      let reply = findAnswer(text, bot.qa_list);

      if (!reply && bot.ai_enabled) {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug, question: text }),
        });
        const data = await res.json();
        reply = data.text || bot.fallback;
      }

      if (!reply) reply = bot.fallback;

      setTimeout(() => {
        setIsTyping(false);
        setMessages(m => [...m, { from: 'bot', text: reply, time: getTime() }]);
      }, 800);
    } catch {
      setIsTyping(false);
      setMessages(m => [...m, { from: 'bot', text: bot.fallback, time: getTime() }]);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f7ff', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center', color: '#64748b' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>✈️</div>
        <div>Loading your TravelBot…</div>
      </div>
    </div>
  );

  if (notFound) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f7ff', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center', color: '#64748b' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🗺️</div>
        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Bot not found</div>
        <div>This TravelBot link doesn't exist or has been removed.</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #e0f7fa 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: 480, background: 'white', borderRadius: 24, overflow: 'hidden', boxShadow: '0 8px 48px rgba(14,165,233,0.15)', border: '1px solid #e0f2fe', display: 'flex', flexDirection: 'column', height: '80vh', maxHeight: 680 }}>

        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <PlaneIcon />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'white', fontSize: 16 }}>TravelBot</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} />
              Online · Powered by AI
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: '#f8fafc' }}>
          {messages.map((m, i) => m.from === 'bot' ? (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}><PlaneIcon /></div>
              <div>
                <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '18px 18px 18px 4px', padding: '10px 14px', maxWidth: 320, fontSize: 14, color: '#334155', lineHeight: 1.5, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>{m.text}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3 }}>{m.time}</div>
              </div>
            </div>
          ) : (
            <div key={i} style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div>
                <div style={{ background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', color: 'white', borderRadius: '18px 18px 4px 18px', padding: '10px 14px', maxWidth: 320, fontSize: 14, lineHeight: 1.5 }}>{m.text}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3, textAlign: 'right' }}>{m.time}</div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}><PlaneIcon /></div>
              <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '18px 18px 18px 4px', padding: '10px 16px', display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#94a3b8', animation: `bounce 1s ${i * 0.2}s infinite` }} />)}
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '12px 16px', background: 'white', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 8 }}>
          <input
            style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 24, padding: '10px 16px', fontSize: 14, outline: 'none', color: '#334155', background: '#f8fafc' }}
            placeholder="Ask about your next trip…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
            <SendIcon />
          </button>
        </div>

        {/* Footer */}
        <div style={{ padding: '8px', textAlign: 'center', fontSize: 11, color: '#94a3b8', borderTop: '1px solid #f1f5f9' }}>
          Built with TravelBot Builder ✈️
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      `}</style>
    </div>
  );
}
