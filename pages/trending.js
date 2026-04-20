import Head from 'next/head';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { trendingAPI } from '../lib/api';
import IdeaCard from '../components/features/IdeaCard';
import { LoadingSpinner, EmptyState } from '../components/ui/Card';

const TYPE_FILTERS = ['All', 'Startup', 'Freelance', 'Side Hustle', 'Business'];

const DEMAND_SKILLS = [
  { skill: 'AI / LLM Development', growth: '+89%', demand: 'Critical',   color: '#ff6584' },
  { skill: 'Rust Programming',     growth: '+67%', demand: 'High',       color: '#ffd166' },
  { skill: 'No-Code Development',  growth: '+52%', demand: 'High',       color: '#43e8b0' },
  { skill: 'React.js',             growth: '+31%', demand: 'Very High',  color: '#6c63ff' },
  { skill: 'DevOps / Cloud',       growth: '+33%', demand: 'Very High',  color: '#6c63ff' },
  { skill: 'Cybersecurity',        growth: '+41%', demand: 'Critical',   color: '#ff6584' },
  { skill: 'Data Science',         growth: '+36%', demand: 'Very High',  color: '#43e8b0' },
  { skill: 'TypeScript',           growth: '+38%', demand: 'Very High',  color: '#6c63ff' },
];

export default function TrendingPage() {
  const [ideas, setIdeas]   = useState([]);
  const [loading, setLoad]  = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    trendingAPI.getAll()
      .then(({ data }) => { if (data.success) setIdeas(data.trending || []); })
      .catch(() => {})
      .finally(() => setLoad(false));
  }, []);

  const filtered = filter === 'All'
    ? ideas
    : (ideas || []).filter((i) => i.type === filter.toLowerCase().replace(' ', '-'));

  return (
    <>
      <Head><title>Trending Ideas — SkillForge</title></Head>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <div className="text-xs font-bold uppercase tracking-widest text-accent mb-3">Market Intelligence</div>
          <h1 className="font-display text-5xl font-extrabold mb-3">
            Daily Trending <span className="grad-text">Opportunities</span>
          </h1>
          <p className="text-muted max-w-xl">
            Real-time market demand analysis. These ideas are trending based on search volume, job postings, and freelancing demand.
          </p>
        </motion.div>

        {/* Skill Demand Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 mb-10"
        >
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xl">📊</span>
            <h2 className="font-display font-bold text-xl">Most In-Demand Skills Right Now</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DEMAND_SKILLS.map(({ skill, growth, demand, color }, i) => (
              <motion.div
                key={skill}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface rounded-xl p-3"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium leading-tight">{skill}</span>
                  <span className="text-xs font-bold shrink-0 ml-2" style={{ color }}>{growth}</span>
                </div>
                <div className="h-1.5 bg-surface2 rounded-full overflow-hidden mb-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, parseInt(growth) || 50)}%` }}
                    transition={{ duration: 1, delay: i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: color }}
                  />
                </div>
                <span className="text-[10px] text-muted">{demand}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm px-4 py-2 rounded-xl font-medium transition-all ${
                filter === f
                  ? 'grad-bg text-white shadow-brand'
                  : 'glass text-muted hover:text-white border border-glass2'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Ideas */}
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size={48} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="🔍" title="No ideas in this category" description="Try a different filter" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((idea, i) => (
              <IdeaCard key={idea.id || idea._id || i} idea={idea} index={i} showSave={false} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
