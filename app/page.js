'use client';

import { useState, useRef, useEffect } from 'react';

const INITIAL_QA = [
  { q: "Best beaches in Southeast Asia?", a: "Bali, Phuket, Palawan, and Koh Samui are top picks!" },
  { q: "Visa requirements for Japan?", a: "Many countries get 90-day visa-free entry to Japan." },
  { q: "Budget tips for backpacking Europe?", a: "Use hostels, cook some meals, and travel by bus/train." },
  { q: "Best time to visit New Zealand?", a: "Dec–Feb (summer) for outdoor adventures and warm weather." },
];

const INITIAL_MESSAGES = [
  { from: "bot", text: "👋 Hi! I'm TravelBot. Ask me anything about your next adventure!", time: "10:00 AM" },
  { from: "user", text: "What's the best time to visit Bali?", time: "10:01 AM" },
  { from: "bot", text: "The best time to visit Bali is during the dry season (April–October). July and August are peak months with great weather for beaches and outdoor activities! ☀️", time: "10:01 AM" },
  { from: "user", text: "Do I need a visa for Thailand?", time: "10:02 AM" },
  { from: "bot", text: "Most nationalities get a free 30-day visa on arrival for Thailand. Make sure your passport is valid for at least 6 months before traveling. 🛂", time: "10:02 AM" },
];

function getTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function findAnswer(question, qaList) {
  const q = question.toLowerCase();
  for (const pair of qaList) {
    if (pair.q.toLowerCase().split(" ").some(word => word.length > 3 && q.includes(word))) {
      return pair.a;
    }
  }
  return null;
}

// ── Icons ──────────────────────────────────────────────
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
const UploadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="36" height="36">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);
const BookIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
  </svg>
);
const GearIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);
const EyeIcon = ({ show }) => show ? (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
) : (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </svg>
);
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

function Toggle({ checked, onChange }) {
  return (
    <div onClick={() => onChange(!checked)} style={{ width: 44, height: 24, borderRadius: 12, background: checked ? "#0ea5e9" : "#cbd5e1", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: checked ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </div>
  );
}

export default function TravelBotBuilder() {
  const [tab, setTab] = useState("knowledge");
  const [qaList, setQaList] = useState(INITIAL_QA);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [fallback, setFallback] = useState("I don't have information on that yet, but our travel team can help! 🌍 Contact us at hello@travelbot.app");
  const [personality, setPersonality] = useState("Friendly");
  const [botLink, setBotLink] = useState(null);
  const [botId, setBotId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [saved, setSaved] = useState({ knowledge: false, ai: false });
  const [dragOver, setDragOver] = useState(false);
  const [inputMode, setInputMode] = useState("file");
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState("");
  const [manualQ, setManualQ] = useState("");
  const [manualA, setManualA] = useState("");
  const chatEndRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages(m => [...m, { from: "user", text, time: getTime() }]);
    setInput("");
    setIsTyping(true);

    try {
      let reply = findAnswer(text, qaList);

      if (!reply && aiEnabled) {
        if (botLink) {
          // Use server-side API route (safe, key stays server-side)
          const slug = botLink.split('/bot/')[1];
          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug, question: text }),
          });
          const data = await res.json();
          reply = data.text || fallback;
        } else if (apiKey) {
          // Preview mode: call directly with user's key
          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
            body: JSON.stringify({
              model: 'claude-haiku-4-5-20251001',
              max_tokens: 300,
              system: `You are a ${personality} travel assistant. Answer using this knowledge base:\n${qaList.map(p => `Q: ${p.q}\nA: ${p.a}`).join('\n\n')}\nIf unknown, say: "${fallback}"`,
              messages: [{ role: 'user', content: text }],
            }),
          });
          const data = await res.json();
          reply = data.content?.[0]?.text || fallback;
        }
      }

      if (!reply) reply = fallback;
      setTimeout(() => {
        setIsTyping(false);
        setMessages(m => [...m, { from: "bot", text: reply, time: getTime() }]);
      }, 800);
    } catch {
      setIsTyping(false);
      setMessages(m => [...m, { from: "bot", text: fallback, time: getTime() }]);
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        let parsed = [];
        if (file.name.endsWith(".json")) {
          parsed = JSON.parse(text);
        } else {
          const lines = text.trim().split("\n").slice(1);
          parsed = lines.map(l => { const [q, ...rest] = l.split(","); return { q: q?.replace(/"/g, ""), a: rest.join(",").replace(/"/g, "") }; }).filter(p => p.q && p.a);
        }
        if (parsed.length) setQaList(parsed);
      } catch { alert("Could not parse file. Please use valid CSV or JSON."); }
    };
    reader.readAsText(file);
  };

  const parsePasteText = () => {
    setPasteError("");
    const text = pasteText.trim();
    if (!text) { setPasteError("Please paste some text first."); return; }
    const pairs = [];
    const blocks = text.split(/\n(?=Q:|Question:)/i);
    for (const block of blocks) {
      const qMatch = block.match(/^(?:Q|Question):\s*(.+?)(?:\n|$)/i);
      const aMatch = block.match(/(?:A|Answer):\s*([\s\S]+)/i);
      if (qMatch && aMatch) pairs.push({ q: qMatch[1].trim(), a: aMatch[1].trim() });
    }
    if (pairs.length === 0) { setPasteError("Couldn't parse any pairs. Use format:\nQ: question\nA: answer"); return; }
    setQaList(prev => {
      const existing = new Set(prev.map(p => p.q.toLowerCase()));
      return [...prev, ...pairs.filter(p => !existing.has(p.q.toLowerCase()))];
    });
    setPasteText("");
    setPasteError(`✓ Added ${pairs.length} pair${pairs.length > 1 ? "s" : ""}!`);
    setTimeout(() => setPasteError(""), 3000);
  };

  const addManualEntry = () => {
    if (!manualQ.trim() || !manualA.trim()) return;
    setQaList(prev => [...prev, { q: manualQ.trim(), a: manualA.trim() }]);
    setManualQ(""); setManualA("");
  };

  const removeEntry = (i) => setQaList(prev => prev.filter((_, idx) => idx !== i));

  const publishBot = async () => {
    setPublishing(true);
    setPublishError("");
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qaList, personality, fallback, aiEnabled, apiKey, botId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Publish failed');
      const link = `${window.location.origin}/bot/${data.slug}`;
      setBotLink(link);
      setBotId(data.botId);
      setTab("share");
    } catch (err) {
      setPublishError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const copyLink = () => {
    if (botLink) { navigator.clipboard.writeText(botLink); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  const s = {
    app: { fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: "#f0f7ff", display: "flex", flexDirection: "column" },
    header: { background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" },
    logoIcon: { width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#0ea5e9,#0284c7)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" },
    body: { display: "flex", flex: 1 },
    panel: { width: "50%", padding: 20, display: "flex", flexDirection: "column", gap: 12 },
    panelLabel: { fontSize: 12, fontWeight: 600, color: "#0ea5e9", textTransform: "uppercase", letterSpacing: "0.08em" },
    chatWindow: { flex: 1, background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 16px rgba(14,165,233,0.08)", display: "flex", flexDirection: "column", border: "1px solid #e0f2fe" },
    chatHeader: { background: "linear-gradient(135deg,#0ea5e9,#0284c7)", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    messages: { flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12, background: "#f8fafc" },
    bubbleBot: { background: "white", border: "1px solid #e2e8f0", borderRadius: "18px 18px 18px 4px", padding: "10px 14px", maxWidth: "78%", fontSize: 13, color: "#334155", lineHeight: 1.5, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
    bubbleUser: { background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "white", borderRadius: "18px 18px 4px 18px", padding: "10px 14px", maxWidth: "78%", fontSize: 13, lineHeight: 1.5 },
    msgTime: { fontSize: 10, color: "#94a3b8", marginTop: 3 },
    botAvatar: { width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#0ea5e9,#0284c7)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", flexShrink: 0 },
    inputArea: { padding: "12px 16px", background: "white", borderTop: "1px solid #f1f5f9", display: "flex", gap: 8 },
    chatInput: { flex: 1, border: "1px solid #e2e8f0", borderRadius: 24, padding: "9px 16px", fontSize: 13, outline: "none", color: "#334155", background: "#f8fafc" },
    sendBtn: { width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "white", flexShrink: 0 },
    configCard: { background: "white", borderRadius: 16, flex: 1, overflow: "hidden", boxShadow: "0 2px 16px rgba(14,165,233,0.08)", border: "1px solid #e0f2fe", display: "flex", flexDirection: "column" },
    configHeader: { padding: "18px 24px 0", borderBottom: "1px solid #f1f5f9" },
    tabBtn: (a) => ({ padding: "8px 14px", border: "none", borderRadius: "8px 8px 0 0", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 5, background: a ? "linear-gradient(135deg,#0ea5e9,#0284c7)" : "transparent", color: a ? "white" : "#64748b" }),
    configBody: { flex: 1, overflowY: "auto", padding: "20px 24px" },
    sectionTitle: { fontSize: 16, fontWeight: 700, color: "#0ea5e9", marginBottom: 4 },
    sectionSub: { fontSize: 12, color: "#94a3b8", marginBottom: 16 },
    dropzone: (over) => ({ border: `2px dashed ${over ? "#0ea5e9" : "#bfdbfe"}`, borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: over ? "#f0f9ff" : "#f8fafc", transition: "all 0.2s", marginBottom: 16 }),
    inputField: { width: "100%", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 12px", fontSize: 13, color: "#334155", background: "#f8fafc", outline: "none", boxSizing: "border-box" },
    textarea: { width: "100%", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 12px", fontSize: 13, color: "#334155", background: "#f8fafc", outline: "none", resize: "vertical", minHeight: 80, boxSizing: "border-box", fontFamily: "inherit" },
    label: { fontSize: 12, fontWeight: 600, color: "#334155", marginBottom: 6, display: "block" },
    saveBtn: { margin: "16px 24px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "white", border: "none", borderRadius: 10, padding: 12, fontWeight: 600, fontSize: 14, cursor: "pointer", width: "calc(100% - 48px)" },
    publishBtn: { background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "white", border: "none", borderRadius: 8, padding: "8px 20px", fontWeight: 600, fontSize: 13, cursor: "pointer", opacity: publishing ? 0.7 : 1 },
    th: { background: "#f0f9ff", padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#0284c7", borderBottom: "1px solid #e0f2fe", fontSize: 12 },
    td: { padding: "8px 12px", borderBottom: "1px solid #f1f5f9", color: "#475569", verticalAlign: "top", fontSize: 12 },
    linkInput: { flex: 1, border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 12px", fontSize: 12, color: "#0ea5e9", background: "#f0f9ff", outline: "none" },
    copyBtn: { background: "#0ea5e9", color: "white", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" },
    whatsappBtn: { background: "#25D366", color: "white", border: "none", borderRadius: 10, padding: "12px 20px", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", marginBottom: 14 },
    embedCode: { background: "#1e293b", color: "#7dd3fc", borderRadius: 10, padding: "12px 16px", fontSize: 11, fontFamily: "monospace", overflowX: "auto", lineHeight: 1.5, wordBreak: "break-all" },
    personalityBtn: (a) => ({ padding: "8px 16px", borderRadius: 20, border: `2px solid ${a ? "#0ea5e9" : "#e2e8f0"}`, background: a ? "#f0f9ff" : "white", fontWeight: 600, fontSize: 12, cursor: "pointer", color: a ? "#0284c7" : "#64748b" }),
    toggleRow: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px", marginBottom: 16 },
    keyWrapper: { position: "relative", marginBottom: 4 },
    keyInput: { width: "100%", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 40px 9px 12px", fontSize: 13, color: "#334155", background: "#f8fafc", outline: "none", boxSizing: "border-box" },
    eyeBtn: { position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" },
  };

  return (
    <div style={s.app}>
      <header style={s.header}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={s.logoIcon}><PlaneIcon /></div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>TravelBot Builder</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Build your AI travel assistant</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#334155" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
            Bot Active
          </div>
          {publishError && <span style={{ fontSize: 12, color: "#dc2626" }}>{publishError}</span>}
          <button style={s.publishBtn} onClick={publishBot} disabled={publishing}>
            {publishing ? "Publishing…" : botId ? "Update Bot" : "Publish Bot"}
          </button>
        </div>
      </header>

      <div style={s.body}>
        {/* ── Chat Preview ── */}
        <div style={s.panel}>
          <div style={s.panelLabel}>Live Preview</div>
          <div style={s.chatWindow}>
            <div style={s.chatHeader}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}><PlaneIcon /></div>
                <div>
                  <div style={{ fontWeight: 700, color: "white", fontSize: 14 }}>TravelBot</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }} /> Online
                  </div>
                </div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.2)", color: "white", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>Live Preview</div>
            </div>

            <div style={s.messages}>
              {messages.map((m, i) => m.from === "bot" ? (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <div style={s.botAvatar}><PlaneIcon /></div>
                  <div>
                    <div style={s.bubbleBot}>{m.text}</div>
                    <div style={s.msgTime}>{m.time}</div>
                  </div>
                </div>
              ) : (
                <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div>
                    <div style={s.bubbleUser}>{m.text}</div>
                    <div style={{ ...s.msgTime, textAlign: "right" }}>{m.time}</div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <div style={s.botAvatar}><PlaneIcon /></div>
                  <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "18px 18px 18px 4px", padding: "10px 16px", display: "flex", gap: 4, alignItems: "center" }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#94a3b8", animation: `bounce 1s ${i * 0.2}s infinite` }} />)}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div style={s.inputArea}>
              <input style={s.chatInput} placeholder="Ask about your next trip…" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} />
              <button style={s.sendBtn} onClick={sendMessage}><SendIcon /></button>
            </div>
          </div>
        </div>

        {/* ── Config ── */}
        <div style={s.panel}>
          <div style={s.panelLabel}>Configuration</div>
          <div style={s.configCard}>
            <div style={s.configHeader}>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a", marginBottom: 14 }}>Bot Configuration</div>
              <div style={{ display: "flex", gap: 4 }}>
                {[["knowledge", "Knowledge Base", <BookIcon />], ["ai", "AI Settings", <GearIcon />], ["share", "Share", <ShareIcon />]].map(([id, label, icon]) => (
                  <button key={id} style={s.tabBtn(tab === id)} onClick={() => setTab(id)}>{icon}{label}</button>
                ))}
              </div>
            </div>

            <div style={s.configBody}>

              {/* ── Knowledge Base ── */}
              {tab === "knowledge" && (<>
                <div style={s.sectionTitle}>Knowledge Base</div>
                <div style={s.sectionSub}>Add Q&A pairs to train your bot</div>

                <div style={{ display: "flex", gap: 4, background: "#f1f5f9", borderRadius: 10, padding: 4, marginBottom: 16 }}>
                  {[["file", "📁 Upload File"], ["paste", "📋 Paste Text"], ["manual", "✏️ Add Manually"]].map(([mode, label]) => (
                    <button key={mode} onClick={() => setInputMode(mode)} style={{ flex: 1, padding: "7px 4px", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", background: inputMode === mode ? "white" : "transparent", color: inputMode === mode ? "#0284c7" : "#64748b", boxShadow: inputMode === mode ? "0 1px 4px rgba(0,0,0,0.1)" : "none" }}>
                      {label}
                    </button>
                  ))}
                </div>

                {inputMode === "file" && (
                  <div style={s.dropzone(dragOver)} onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }} onClick={() => fileRef.current.click()}>
                    <input ref={fileRef} type="file" accept=".csv,.json" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
                    <div style={{ color: "#0ea5e9" }}><UploadIcon /></div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#334155", marginTop: 8 }}>Drop your file here or click to browse</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>Supports CSV, JSON</div>
                  </div>
                )}

                {inputMode === "paste" && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, color: "#64748b", background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 8, padding: "8px 12px", marginBottom: 10, lineHeight: 1.6 }}>
                      <strong>Format:</strong><br />
                      <code style={{ fontSize: 11 }}>Q: Your question here</code><br />
                      <code style={{ fontSize: 11 }}>A: Your answer here</code><br />
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>Separate pairs with a blank line.</span>
                    </div>
                    <textarea style={{ ...s.textarea, minHeight: 140, fontFamily: "monospace", fontSize: 12 }} placeholder={"Q: Best time to visit Bali?\nA: April to October.\n\nQ: Visa for Thailand?\nA: 30 days on arrival."} value={pasteText} onChange={e => { setPasteText(e.target.value); setPasteError(""); }} />
                    {pasteError && <div style={{ fontSize: 12, marginTop: 6, color: pasteError.startsWith("✓") ? "#15803d" : "#dc2626", background: pasteError.startsWith("✓") ? "#dcfce7" : "#fef2f2", padding: "6px 10px", borderRadius: 6 }}>{pasteError}</div>}
                    <button onClick={parsePasteText} style={{ marginTop: 10, width: "100%", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "white", border: "none", borderRadius: 8, padding: 10, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Parse & Add to Knowledge Base</button>
                  </div>
                )}

                {inputMode === "manual" && (
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#334155", marginBottom: 8 }}>Add a new Q&A pair</div>
                    <div style={{ marginBottom: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#0284c7", marginBottom: 4 }}>Question</div>
                      <input style={s.inputField} placeholder="e.g. Best beach in Bali?" value={manualQ} onChange={e => setManualQ(e.target.value)} />
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#0284c7", marginBottom: 4 }}>Answer</div>
                      <textarea style={{ ...s.textarea, minHeight: 60 }} placeholder="e.g. Seminyak and Nusa Dua are popular." value={manualA} onChange={e => setManualA(e.target.value)} />
                    </div>
                    <button onClick={addManualEntry} disabled={!manualQ.trim() || !manualA.trim()} style={{ width: "100%", background: manualQ.trim() && manualA.trim() ? "linear-gradient(135deg,#0ea5e9,#0284c7)" : "#e2e8f0", color: manualQ.trim() && manualA.trim() ? "white" : "#94a3b8", border: "none", borderRadius: 8, padding: 9, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>+ Add Entry</button>
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>Preview</span>
                  <span style={{ fontSize: 11, color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: 20 }}>{qaList.length} entries</span>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr><th style={s.th}>Question</th><th style={s.th}>Answer</th><th style={{ ...s.th, width: 32 }}></th></tr></thead>
                  <tbody>
                    {qaList.map((p, i) => (
                      <tr key={i}>
                        <td style={s.td}>{p.q}</td>
                        <td style={s.td}>{p.a}</td>
                        <td style={{ ...s.td, textAlign: "center" }}>
                          <button onClick={() => removeEntry(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#fca5a5", fontSize: 14, padding: 2 }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>)}

              {/* ── AI Settings ── */}
              {tab === "ai" && (<>
                <div style={s.sectionTitle}>AI Settings</div>
                <div style={s.sectionSub}>Configure your bot's AI capabilities</div>

                <label style={s.label}>Claude Haiku API Key</label>
                <div style={s.keyWrapper}>
                  <input type={showKey ? "text" : "password"} style={s.keyInput} placeholder="sk-ant-api03-…" value={apiKey} onChange={e => setApiKey(e.target.value)} />
                  <button style={s.eyeBtn} onClick={() => setShowKey(v => !v)}><EyeIcon show={showKey} /></button>
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 14 }}>Stored in your published bot. Use a scoped key.</div>

                <div style={s.toggleRow}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#334155" }}>Enable AI Responses</div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{aiEnabled ? "Using Claude Haiku for fallback" : "Using pre-set responses only"}</div>
                  </div>
                  <Toggle checked={aiEnabled} onChange={setAiEnabled} />
                </div>

                <label style={s.label}>Fallback Message</label>
                <textarea style={s.textarea} value={fallback} onChange={e => setFallback(e.target.value.slice(0, 200))} />
                <div style={{ fontSize: 11, color: "#94a3b8", textAlign: "right", marginTop: 2, marginBottom: 14 }}>{fallback.length} / 200</div>

                <label style={s.label}>Bot Personality</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[["Friendly", "😊"], ["Professional", "🏢"], ["Adventure", "🏔️"]].map(([p, emoji]) => (
                    <button key={p} style={s.personalityBtn(personality === p)} onClick={() => setPersonality(p)}>{emoji} {p}</button>
                  ))}
                </div>
              </>)}

              {/* ── Share ── */}
              {tab === "share" && (<>
                <div style={s.sectionTitle}>Share Your Bot</div>
                <div style={s.sectionSub}>Let the world chat with your TravelBot</div>

                {!botLink ? (
                  <div style={{ textAlign: "center", padding: "32px 20px", color: "#64748b" }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Your bot isn't published yet</div>
                    <div style={{ fontSize: 13, marginBottom: 20 }}>Click <strong>Publish Bot</strong> in the header to generate your shareable link.</div>
                    <button style={{ background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "white", border: "none", borderRadius: 8, padding: "10px 24px", fontWeight: 600, fontSize: 13, cursor: "pointer" }} onClick={publishBot} disabled={publishing}>
                      {publishing ? "Publishing…" : "Publish Now"}
                    </button>
                    {publishError && <div style={{ marginTop: 10, fontSize: 12, color: "#dc2626" }}>{publishError}</div>}
                  </div>
                ) : (<>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, border: "1px solid #e2e8f0", borderRadius: 10, padding: "14px 16px", marginBottom: 16 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 0 3px rgba(34,197,94,0.2)" }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: "#334155" }}>Bot is Live</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>Your bot is ready to receive visitors</div>
                    </div>
                  </div>

                  <label style={s.label}>🔗 Your Bot Link</label>
                  <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                    <input readOnly style={s.linkInput} value={botLink} />
                    <button style={s.copyBtn} onClick={copyLink}><CopyIcon /> {copied ? "Copied!" : "Copy"}</button>
                  </div>

                  <button style={s.whatsappBtn} onClick={() => window.open(`https://wa.me/?text=Chat with my TravelBot: ${botLink}`, "_blank")}>
                    <WhatsAppIcon /> Share on WhatsApp
                  </button>

                  <div style={{ fontSize: 13, fontWeight: 600, color: "#334155", marginBottom: 6 }}>{"<>"} Embed on Website</div>
                  <div style={s.embedCode}>{`<script src="${window.location.origin}/embed.js" data-bot="${botLink.split('/bot/')[1]}"></script>`}</div>
                </>)}
              </>)}
            </div>

            {tab !== "share" && (
              <button style={s.saveBtn} onClick={() => { setSaved(p => ({ ...p, [tab]: true })); setTimeout(() => setSaved(p => ({ ...p, [tab]: false })), 2500); }}>
                {saved[tab] ? "✓ Saved!" : tab === "knowledge" ? "Save Knowledge Base" : "Save AI Settings"}
              </button>
            )}
          </div>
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
