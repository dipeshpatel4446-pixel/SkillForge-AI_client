import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import { authAPI, ideasAPI } from '../lib/api';
import Button from '../components/ui/Button';
import { IdeaTypeBadge, DifficultyBadge, LoadingSpinner, MetricCard, EmptyState, ProgressBar } from '../components/ui/Card';

export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setTab]     = useState('saved');

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { router.replace('/login'); return; }
    loadDashboard();
  }, [isAuthenticated, authLoading]);

  const loadDashboard = async () => {
    try {
      const { data } = await authAPI.getDashboard();
      if (data.success) setStats(data.stats);
    } catch (_) {}
    finally { setLoading(false); }
  };

  const removeSaved = async (ideaId) => {
    try {
      await ideasAPI.remove(ideaId);
      setStats((prev) => ({
        ...prev,
        savedIdeas: prev.savedIdeas.filter((i) => i._id !== ideaId),
      }));
    } catch (_) {}
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size={48} /></div>;
  }

  if (!stats) return null;

  const readiness = stats.readinessScore || 0;
  const readinessColor = readiness >= 70 ? '#43e8b0' : readiness >= 40 ? '#ffd166' : '#ff6584';

  return (
    <>
      <Head><title>Dashboard — SkillForge</title></Head>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* ── Welcome ───────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Your Dashboard</div>
              <h1 className="font-display text-4xl font-extrabold">
                Welcome back, <span className="grad-text">{user?.name?.split(' ')[0]}!</span>
              </h1>
              <p className="text-muted mt-2">Track your startup journey and saved ideas.</p>
            </div>
            <Button onClick={() => router.push('/')}>+ Generate New Ideas</Button>
          </div>
        </motion.div>

        {/* ── Stats ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          <MetricCard label="Saved Ideas"      value={stats.savedIdeasCount}    icon="📌" color="#6c63ff" />
          <MetricCard label="Ideas Generated"  value={stats.totalIdeasGenerated} icon="💡" color="#43e8b0" />
          <MetricCard label="Skills"           value={stats.totalUniqueSkills || user?.skills?.length || 0} icon="🎯" color="#ffd166" />
          <MetricCard label="Readiness Score"  value={`${readiness}/100`}       icon="🏆" color={readinessColor} />
        </div>

        {/* ── Readiness ─────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-lg">Founder Readiness Score</h2>
            <span className="font-display font-extrabold text-2xl" style={{ color: readinessColor }}>
              {readiness}/100
            </span>
          </div>
          <ProgressBar value={readiness} color={readinessColor} height={8} />
          <p className="text-xs text-muted mt-2">
            {readiness >= 70
              ? '🟢 Ready to launch! You have strong skills and commitment.'
              : readiness >= 40
              ? '🟡 Good progress. Add more skills and time commitment to boost your score.'
              : '🔴 Build your foundation first. Focus on skill development and market research.'}
          </p>
        </motion.div>

        {/* ── Tabs ──────────────────────────────────────────────────────── */}
        <div className="flex gap-1 p-1 bg-surface rounded-2xl mb-6 w-fit">
          {[['saved','📌 Saved Ideas'], ['activity','📊 Activity'], ['skills','🎯 Skills']].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === key ? 'grad-bg text-white' : 'text-muted hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Saved Ideas ───────────────────────────────────────────────── */}
        {activeTab === 'saved' && (
          <motion.div key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {stats.savedIdeas.length === 0 ? (
              <EmptyState
                icon="📌"
                title="No saved ideas yet"
                description="Generate ideas and bookmark the ones you love"
                action={<Button onClick={() => router.push('/')}>Generate Ideas</Button>}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {stats.savedIdeas.map((idea, i) => (
                  <motion.div
                    key={idea._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="glass rounded-2xl p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <IdeaTypeBadge type={idea.type} />
                      <button
                        onClick={() => removeSaved(idea._id)}
                        className="text-xs text-muted hover:text-accent2 transition-colors"
                        title="Remove"
                      >
                        ✕
                      </button>
                    </div>
                    <Link href={`/idea/${idea._id}`} className="font-display font-bold text-base leading-tight hover:text-brand-300 transition-colors">
                      {idea.title}
                    </Link>
                    <div className="flex items-center gap-2 flex-wrap">
                      <DifficultyBadge level={idea.difficulty} />
                      <span className="text-xs text-accent3">{idea.financials?.earningPotential || '—'}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted border-t border-glass pt-2">
                      <span>Demand: {idea.scores?.demand ?? idea.market?.demandScore ?? '—'}/100</span>
                      <span>Success: {idea.scores?.successPrediction ?? '—'}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Activity ──────────────────────────────────────────────────── */}
        {activeTab === 'activity' && (
          <motion.div key="activity" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {stats.recentActivity.length === 0 ? (
              <EmptyState icon="📊" title="No activity yet" description="Generate ideas to see your history" />
            ) : (
              <div className="space-y-3">
                {stats.recentActivity.map((act, i) => (
                  <div key={i} className="glass rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Generated {act.ideasCount} ideas</div>
                      <div className="text-xs text-muted mt-1">
                        Skills: {act.skills?.join(', ')}
                      </div>
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(act.generatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Skills ────────────────────────────────────────────────────── */}
        {activeTab === 'skills' && (
          <motion.div key="skills" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass rounded-2xl p-6">
              <h3 className="font-display font-bold text-lg mb-4">Your Skill Portfolio</h3>
              {user?.skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-6">
                  {user.skills.map((s, idx) => {
                    const skillName = typeof s === 'string' ? s : s?.name;
                    const skillLevel = typeof s === 'string' ? 'intermediate' : s?.level || 'intermediate';
                    if (!skillName) return null;
                    return (
                      <span key={skillName + idx} className="skill-tag text-sm flex items-center gap-2">
                        {skillName}
                        <span className="text-[10px] opacity-60 uppercase font-bold">{skillLevel}</span>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted text-sm mb-4">No skills added yet. Generate ideas to set your skills.</p>
              )}
              <Button variant="secondary" onClick={() => router.push('/skill-plan')}>
                📚 Create Skill Development Plan
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
}
