import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ideasAPI } from '../../lib/api';

const QUICK_SKILLS = [
  'React.js', 'Python', 'Node.js', 'UI/UX Design', 'Machine Learning',
  'TypeScript', 'Digital Marketing', 'SEO', 'Copywriting', 'Video Editing',
  'Graphic Design', 'Data Analysis', 'Next.js', 'Flutter', 'DevOps',
  'SQL', 'AWS', 'Docker', 'Content Writing', 'LangChain',
];

export default function SkillInput({ skills, onChange, maxSkills = 15 }) {
  const [inputValue, setInputValue]   = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDrop, setShowDrop]       = useState(false);
  const [focusIdx, setFocusIdx]       = useState(-1);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  // ─── Fetch suggestions ─────────────────────────────────────────────────────
  const fetchSuggestions = useCallback(async (query) => {
    if (!query) {
      setSuggestions(QUICK_SKILLS.filter((s) => !skills.includes(s)));
      return;
    }
    try {
      const { data } = await ideasAPI.getSuggestions(query);
      setSuggestions((data.suggestions || []).filter((s) => !skills.includes(s)));
    } catch {
      setSuggestions(
        QUICK_SKILLS.filter(
          (s) => s.toLowerCase().includes(query.toLowerCase()) && !skills.includes(s)
        )
      );
    }
  }, [skills]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (showDrop) fetchSuggestions(inputValue);
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [inputValue, showDrop, fetchSuggestions]);

  // ─── Add skill ─────────────────────────────────────────────────────────────
  const addSkill = (skill) => {
    const s = skill.trim();
    if (!s || skills.includes(s) || skills.length >= maxSkills) return;
    onChange([...skills, s]);
    setInputValue('');
    setShowDrop(false);
    setFocusIdx(-1);
    inputRef.current?.focus();
  };

  // ─── Remove skill ──────────────────────────────────────────────────────────
  const removeSkill = (idx) => {
    onChange(skills.filter((_, i) => i !== idx));
  };

  // ─── Keyboard navigation ───────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (focusIdx >= 0 && suggestions[focusIdx]) {
        addSkill(suggestions[focusIdx]);
      } else if (inputValue.trim()) {
        addSkill(inputValue);
      }
    } else if (e.key === 'Backspace' && !inputValue && skills.length > 0) {
      removeSkill(skills.length - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      setShowDrop(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Input box */}
      <div
        className="relative min-h-[52px] flex flex-wrap gap-2 items-center p-3 rounded-xl cursor-text"
        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Skill tags */}
        <AnimatePresence>
          {skills.map((skill, i) => (
            <motion.span
              key={skill}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="skill-tag text-xs"
            >
              {skill}
              <button
                onClick={(e) => { e.stopPropagation(); removeSkill(i); }}
                className="ml-1 hover:text-accent2 transition-colors text-brand-300/60"
                aria-label={`Remove ${skill}`}
              >
                ×
              </button>
            </motion.span>
          ))}
        </AnimatePresence>

        {/* Text input */}
        {skills.length < maxSkills && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => { setShowDrop(true); fetchSuggestions(inputValue); }}
            onBlur={() => setTimeout(() => setShowDrop(false), 150)}
            onKeyDown={handleKeyDown}
            placeholder={skills.length === 0 ? 'Type a skill (e.g. React, Python, UI/UX)...' : 'Add more...'}
            className="flex-1 min-w-[160px] bg-transparent outline-none text-sm text-white placeholder:text-muted"
          />
        )}

        {skills.length > 0 && (
          <span className="ml-auto text-xs text-muted shrink-0">
            {skills.length}/{maxSkills}
          </span>
        )}

        {/* Dropdown */}
        <AnimatePresence>
          {showDrop && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="absolute left-0 right-0 top-full mt-2 glass rounded-xl py-2 z-50 shadow-glass max-h-52 overflow-y-auto"
            >
              {suggestions.map((s, i) => (
                <button
                  key={s}
                  onMouseDown={() => addSkill(s)}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                    i === focusIdx ? 'bg-surface2 text-white' : 'text-muted hover:bg-surface hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick add chips */}
      <div>
        <p className="text-xs text-muted uppercase tracking-widest font-medium mb-2">Quick add</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_SKILLS.filter((s) => !skills.includes(s)).slice(0, 12).map((s) => (
            <button
              key={s}
              onClick={() => addSkill(s)}
              className="text-xs px-3 py-1.5 rounded-lg border border-glass2 text-muted hover:text-white hover:border-brand-500/50 hover:bg-brand-500/10 transition-all"
            >
              + {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}