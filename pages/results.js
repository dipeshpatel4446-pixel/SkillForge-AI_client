import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import IdeaCard from '../components/features/IdeaCard';
import Button from '../components/ui/Button';
import { EmptyState, MetricCard } from '../components/ui/Card';
import { useIdeas } from '../hooks/useIdeas';

const FILTERS = ['All', 'Startup', 'Freelance', 'Side Hustle', 'Business'];

export default function ResultsPage() {
  const router = useRouter();
  const { toggleSave, savedIds } = useIdeas();

  const [ideas, setIdeas]       = useState([]);
  const [market, setMarket]     = useState({});
  const [skills, setSkills]     = useState([]);
  const [filter, setFilter]     = useState('All');
  const [sort, setSort]         = useState('default');

  useEffect(() => {
    const storedIdeas  = sessionStorage.getItem('sf_ideas');
    const storedMarket = sessionStorage.getItem('sf_market');
    const storedSkills = sessionStorage.getItem('sf_skills');

    if (!storedIdeas) {
      router.replace('/');
      return;
    }

    try {
      setIdeas(JSON.parse(storedIdeas));
      setMarket(JSON.parse(storedMarket || '{}'));
      setSkills(JSON.parse(storedSkills || '[]'));
    } catch {
      router.replace('/');
    }
  }, [router]);

  // ─── Filter & sort ────────────────────────────────────────────────────────
  const filtered = ideas
    .filter((idea) => {
      if (filter === 'All') return true;
      return idea.type === filter.toLowerCase().replace(' ', '-');
    })
    .sort((a, b) => {
      if (sort === 'demand')   return (b.scores?.demand        || 0) - (a.scores?.demand        || 0);
      if (sort === 'earnings') return (b.scores?.profitability || 0) - (a.scores?.profitability || 0);
      if (sort === 'success')  return (b.scores?.successPrediction || 0) - (a.scores?.successPrediction || 0);
      return 0;
    });

  if (ideas.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          icon="💡"
          title="No ideas found"
          description="Generate ideas from the homepage first"
          action={<Button onClick={() => router.push('/')}>Generate Ideas</Button>}
        />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Your Ideas — SkillForge</title>
      </Head>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="mb-10">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
              ← Back
            </Button>
            <span className="text-muted text-sm">→</span>
            <span className="text-sm text-muted">Results for: {skills.join(', ')}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl font-extrabold mb-2"
          >
            {ideas.length} Ideas Generated <span className="grad-text">For You</span>
          </motion.h1>
          <p className="text-muted">Personalized to your skills, budget, and time availability.</p>
        </div>

        {/* ── Market Insights Bar ──────────────────────────────────────── */}
        {market.marketScore && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10"
          >
            <MetricCard label="Market Score"    value={`${market.marketScore}/100`} icon="📊" color="#6c63ff" />
            <MetricCard label="Avg Skill Growth" value={`+${market.avgGrowth || 0}%`} icon="📈" color="#43e8b0" />
            <MetricCard label="Ideas Generated" value={ideas.length} icon="💡" color="#ffd166" />
            <MetricCard label="Types Covered"   value={new Set(ideas.map((i) => i.type)).size} icon="🗂️" color="#ff6584" />
          </motion.div>
        )}

        {/* ── Filters & Sort ───────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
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

          <select
            className="select-field w-auto text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Sort: Default</option>
            <option value="demand">Sort: Demand</option>
            <option value="earnings">Sort: Earnings</option>
            <option value="success">Sort: Success Rate</option>
          </select>
        </div>

        {/* ── Ideas Grid ──────────────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <EmptyState
            icon="🔍"
            title={`No ${filter} ideas`}
            description="Try a different filter"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((idea, i) => (
              <IdeaCard
                key={idea.id || idea._id || i}
                idea={idea}
                index={i}
                isSaved={savedIds.has(idea.id) || savedIds.has(idea._id)}
                onSave={toggleSave}
              />
            ))}
          </div>
        )}

        {/* ── Action Bar ──────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button variant="secondary" onClick={() => router.push('/')}>
            ← Generate New Ideas
          </Button>
          <Button onClick={() => router.push('/skill-plan')}>
            📚 Build Skill Development Plan
          </Button>
          <Button variant="secondary" onClick={() => router.push('/trending')}>
            🔥 View Trending Ideas
          </Button>
        </motion.div>
      </div>
    </>
  );
}
