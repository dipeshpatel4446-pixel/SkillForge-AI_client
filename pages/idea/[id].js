import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { ideasAPI } from '../../lib/api';
import Button from '../../components/ui/Button';
import { IdeaTypeBadge, DifficultyBadge, ScoreBadge, LoadingSpinner } from '../../components/ui/Card';
import RoadmapTimeline from '../../components/features/RoadmapTimeline';
import AIChatPanel from '../../components/features/AIChatPanel';
import { ValidationScore } from '../../components/features/MarketChart';
import { MarketChart } from '../../components/features/MarketChart';

const TABS = ['Overview', 'Roadmap', 'Market', 'Competitors', 'AI Mentor'];

export default function IdeaDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [idea, setIdea]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('Overview');
  const [saved, setSaved]     = useState(false);
  const [saving, setSaving]   = useState(false);
  const [isPublic, setIsPublic]= useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Try sessionStorage first (fast, avoids DB round-trip for anonymous)
    const stored = sessionStorage.getItem('sf_ideas');
    if (stored) {
      try {
        const ideas = JSON.parse(stored);
        const found = ideas.find((i) => (i.id === id || i._id === id || i.dbId === id));
        if (found) { setIdea(found); setLoading(false); return; }
      } catch (_) {}
    }

    // Fall back to API
    ideasAPI.getOne(id)
      .then(({ data }) => { 
        if (data.success) {
          setIdea(data.idea); 
          setSaved(data.idea.isSaved);
          setIsPublic(data.idea.isPublic);
        }
      })
      .catch(() => router.push('/'))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await ideasAPI.save(idea.dbId || idea._id || 'new', idea);
      setSaved((s) => !s);
    } catch (err) {
      if (err.response?.status === 401) router.push('/login');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async () => {
    setPublishing(true);
    try {
      const res = await ideasAPI.togglePublish(idea._id);
      setIsPublic(res.data.isPublic);
    } catch (err) {
      console.error(err);
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size={48} />
      </div>
    );
  }

  if (!idea) return null;

  const scores     = idea.scores     || {};
  const financials = idea.financials || idea.businessDetails || {};
  const market     = idea.market     || idea.marketIntelligence || {};

  return (
    <>
      <Head>
        <title>{idea.title} — SkillForge</title>
      </Head>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* ── Back ─────────────────────────────────────────────────────── */}
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-6">
          ← Back to Ideas
        </Button>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 mb-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <IdeaTypeBadge type={idea.type} />
              <h1 className="font-display text-4xl font-extrabold mt-3 mb-2 leading-tight">
                {idea.title}
              </h1>
              <p className="text-muted text-lg leading-relaxed max-w-2xl">{idea.tagline || idea.description}</p>
            </div>
            <div className="flex gap-3">
              {idea._id && (
                <Button
                  variant={isPublic ? 'primary' : 'outline'}
                  size="sm"
                  loading={publishing}
                  onClick={handlePublishToggle}
                  icon={isPublic ? '🌍' : '🔒'}
                  className={isPublic ? 'grad-bg border-none' : ''}
                >
                  {isPublic ? 'Public' : 'Make Public'}
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                loading={saving}
                onClick={handleSave}
                icon={saved ? '★' : '☆'}
              >
                {saved ? 'Saved' : 'Save Idea'}
              </Button>
              <DifficultyBadge level={idea.difficulty} />
            </div>
          </div>

          {/* Score row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <ScoreBadge score={scores.demand           ?? market.demandScore ?? '—'} label="Demand"       color="purple" />
            <ScoreBadge score={scores.profitability    ?? '—'} label="Profitability" color="teal"   />
            <ScoreBadge score={scores.scalability      ?? '—'} label="Scalability"   color="amber"  />
            <ScoreBadge score={`${scores.successPrediction ?? '—'}%`} label="Success" color="red"   />
          </div>

          {/* Financial highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Earning Potential',   value: financials.earningPotential    || '—', emoji: '💰' },
              { label: 'Time to Revenue',     value: financials.timeToFirstRevenue  || financials.timeToFirstDollar || '—', emoji: '⏱️' },
              { label: 'Startup Cost',        value: financials.startupCost         || financials.initialInvestment || '—', emoji: '💳' },
              { label: 'Market Size',         value: market.size                    || market.marketSize || '—', emoji: '📊' },
            ].map(({ label, value, emoji }) => (
              <div key={label} className="bg-surface rounded-xl p-3">
                <div className="text-xs text-muted mb-1">{emoji} {label}</div>
                <div className="font-display font-bold text-sm text-accent3">{value}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Tabs ──────────────────────────────────────────────────────── */}
        <div className="flex gap-1 p-1 bg-surface rounded-2xl mb-6 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 min-w-max px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t
                  ? 'grad-bg text-white shadow-sm'
                  : 'text-muted hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Tab Content ───────────────────────────────────────────────── */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* OVERVIEW */}
          {tab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6">
                <h3 className="font-display font-bold text-lg mb-4">About This Idea</h3>
                <p className="text-muted text-sm leading-relaxed">{idea.description}</p>

                {idea.mvpFeatures?.length > 0 && (
                  <div className="mt-5">
                    <div className="text-sm font-semibold mb-3">🎯 MVP Features</div>
                    <ul className="space-y-2">
                      {idea.mvpFeatures.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted">
                          <span className="text-accent3 mt-0.5">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="glass rounded-2xl p-6">
                <h3 className="font-display font-bold text-lg mb-4">Revenue Models</h3>
                <div className="space-y-2 mb-5">
                  {(financials.revenueModels || idea.revenueModels || []).map((r, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-muted py-2 border-b border-glass">
                      <span className="text-brand-300">💰</span> {r}
                    </div>
                  ))}
                </div>

                <h4 className="font-semibold text-sm mb-3">🛠 Required Tools</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {(idea.tools || []).map((t) => (
                    <span key={t} className="text-xs px-3 py-1 rounded-lg bg-surface border border-glass2 text-muted">{t}</span>
                  ))}
                </div>

                <h4 className="font-semibold text-sm mb-3">⚙️ Tech Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {(idea.techStack || []).map((t) => (
                    <span key={t} className="text-xs px-3 py-1 rounded-lg"
                      style={{ background: 'rgba(108,99,255,0.15)', color: '#a89cff', border: '1px solid rgba(108,99,255,0.25)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing skills */}
              {idea.missingSkills?.length > 0 && (
                <div className="glass rounded-2xl p-6 lg:col-span-2">
                  <h3 className="font-display font-bold text-lg mb-4">⚠️ Skills to Develop</h3>
                  <div className="flex flex-wrap gap-3">
                    {idea.missingSkills.map((s) => (
                      <div key={s} className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl"
                        style={{ background: 'rgba(255,209,102,0.1)', border: '1px solid rgba(255,209,102,0.25)', color: '#ffd166' }}>
                        📚 {s}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ROADMAP */}
          {tab === 'Roadmap' && (
            <div className="glass rounded-2xl p-6">
              <RoadmapTimeline roadmap={idea.roadmap || []} />
              {/* Domain ideas */}
              {idea.domainIdeas?.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-display font-bold text-lg mb-4">🌐 Domain Name Ideas</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {idea.domainIdeas.map((d) => (
                      <div key={d} className="bg-surface rounded-xl p-3 flex items-center justify-between">
                        <span className="font-semibold text-sm text-accent3">{d}</span>
                        <span className="text-xs text-muted">Check →</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MARKET */}
          {tab === 'Market' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6">
                <MarketChart market={market} />
              </div>
              <div className="glass rounded-2xl p-6">
                <ValidationScore scores={scores} />
              </div>
              {market.insight && (
                <div className="glass rounded-2xl p-6 lg:col-span-2">
                  <h3 className="font-display font-bold text-lg mb-3">📊 Market Insight</h3>
                  <p className="text-muted text-sm leading-relaxed">{market.insight}</p>
                </div>
              )}
            </div>
          )}

          {/* COMPETITORS */}
          {tab === 'Competitors' && (
            <div className="space-y-4">
              {(idea.competitors || []).map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass rounded-2xl p-6 flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="font-display font-bold text-lg mb-1">{c.name}</div>
                    <div className="text-xs text-muted mb-2">Market share: {c.marketShare || 'Unknown'}</div>
                    <div className="text-sm text-muted">
                      <span className="text-accent2 font-semibold">Weakness: </span>{c.weakness}
                    </div>
                  </div>
                  <div className="font-display font-bold text-xl text-accent3">{c.pricing}</div>
                </motion.div>
              ))}

              {idea.differentiationStrategy && (
                <div className="glass rounded-2xl p-6"
                  style={{ border: '1px solid rgba(67,232,176,0.2)' }}>
                  <h3 className="font-display font-bold text-lg mb-3 text-accent3">🏆 Your Strategy to Win</h3>
                  <p className="text-muted text-sm leading-relaxed">{idea.differentiationStrategy}</p>
                </div>
              )}
            </div>
          )}

          {/* AI MENTOR */}
          {tab === 'AI Mentor' && (
            <div>
              <AIChatPanel idea={idea} />
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}
