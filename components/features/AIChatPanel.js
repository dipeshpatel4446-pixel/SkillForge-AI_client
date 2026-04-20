import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ideasAPI } from '../../lib/api';
import { LoadingDots } from '../ui/Card';

const QUICK_PROMPTS = [
  'How do I validate this idea fast?',
  'What pricing strategy should I use?',
  'How do I find my first 10 customers?',
  'What are the biggest risks to avoid?',
  'How do I differentiate from competitors?',
  'What should I build in week 1?',
];

export default function AIChatPanel({ idea }) {
  const [messages, setMessages]   = useState([
    {
      role: 'assistant',
      content: `👋 I'm your AI Mentor for **${idea?.title || 'this idea'}**. I know this business model inside out — market dynamics, common pitfalls, and growth tactics. Ask me anything!`,
    },
  ]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const bottomRef                 = useRef(null);
  const inputRef                  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const history = messages.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

      const { data } = await ideasAPI.chat({
        message: msg,
        ideaContext: {
          title: idea?.title,
          type: idea?.type,
          description: idea?.description,
          market: idea?.market,
          financials: idea?.financials,
          competitors: idea?.competitors,
        },
        conversationHistory: history,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.response || 'Sorry, I had trouble responding. Please try again.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "I'm having connection issues right now. Please check your API configuration and try again." },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="glass rounded-2xl flex flex-col overflow-hidden" style={{ height: 520 }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-glass">
        <div className="w-9 h-9 rounded-xl grad-bg flex items-center justify-center text-white font-bold text-sm font-display">
          AI
        </div>
        <div>
          <div className="font-display font-bold text-sm">AI Mentor</div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-accent3 animate-pulse" />
            <span className="text-xs text-muted">Online · Context loaded</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg grad-bg flex items-center justify-center text-white text-xs font-bold shrink-0 mt-1">
                  AI
                </div>
              )}
              <div
                className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bubble-user text-white' : 'bubble-ai text-dark-50'
                }`}
                dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\n/g, '<br/>'),
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-start"
          >
            <div className="w-7 h-7 rounded-lg grad-bg flex items-center justify-center text-white text-xs font-bold shrink-0">
              AI
            </div>
            <div className="bubble-ai px-4 py-3 rounded-2xl">
              <LoadingDots />
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 pb-2 overflow-x-auto">
        <div className="flex gap-2 pb-1" style={{ minWidth: 'max-content' }}>
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-lg border border-glass2 text-muted hover:text-white hover:border-brand-500/50 hover:bg-brand-500/10 transition-all whitespace-nowrap shrink-0"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-2 px-4 py-3 border-t border-glass">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your AI mentor anything..."
          disabled={loading}
          rows={1}
          className="flex-1 input-field resize-none text-sm py-2.5 min-h-[42px] max-h-[120px]"
          style={{ overflow: 'hidden' }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
          }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-xl grad-bg flex items-center justify-center text-white shrink-0 transition-all hover:opacity-90 disabled:opacity-40 self-end"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M14 8L2 2l3 6-3 6 12-6z" fill="white"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
