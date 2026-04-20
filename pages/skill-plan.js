import Head from 'next/head';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { skillPlanAPI } from '../lib/api';
import SkillInput from '../components/features/SkillInput';
import SkillGapAnalyzer from '../components/features/SkillGapAnalyzer';
import Button from '../components/ui/Button';
import { LoadingDots, ProgressBar } from '../components/ui/Card';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useRouter } from 'next/router';

const TABS = ['Overview', 'Weekly Plan', 'Skill Gaps', 'Courses'];

export default function SkillPlanPage() {
  const [skills, setSkills]       = useState([]);
  const [goal, setGoal]           = useState('');
  const [level, setLevel]         = useState('beginner');
  const [timePerDay, setTimePerDay] = useState('2 hours');
  const [plan, setPlan]           = useState(null);
  const [loading, setLoading]     = useState(false);
  const [activeTab, setTab]       = useState('Overview');
  const [completedTasks, setCompleted] = useState(new Set());
  const [loadMsg, setLoadMsg]     = useState('');

  const LOAD_MSGS = [
    'Analyzing skill gaps...',
    'Mapping learning pathways...',
    'Curating course recommendations...',
    'Building weekly milestones...',
    'Generating your personalized plan...',
  ];

  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const generatePlan = async () => {
    if (!isAuthenticated) {
      toast.error('Please login first to build a skill development plan');
      router.push('/login');
      return;
    }
    if (skills.length === 0 || !goal.trim()) {
      toast.error('Please add skills and a target goal');
      return;
    }

    setLoading(true);
    let i = 0;
    setLoadMsg(LOAD_MSGS[0]);
    const interval = setInterval(() => {
      i = (i + 1) % LOAD_MSGS.length;
      setLoadMsg(LOAD_MSGS[i]);
    }, 2000);

    try {
      const { data } = await skillPlanAPI.generate({
        currentSkills: skills,
        targetGoal: goal,
        experienceLevel: level,
        timePerDay,
      });
      if (data.success) {
        setPlan(data.plan);
        setTab('Overview');
        toast.success('Skill plan generated! 🎉');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate plan. Check API configuration.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const toggleTask = (weekIdx, taskIdx) => {
    const key = `${weekIdx}-${taskIdx}`;
    setCompleted((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const totalTasks = plan?.weeklyPlan?.reduce((a, w) => a + w.dailyTasks.length, 0) || 0;
  const doneCount  = completedTasks.size;
  const progress   = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <>
      <Head><title>Skill Development Plan — SkillForge</title></Head>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-xs font-bold uppercase tracking-widest text-accent mb-3">
              AcademyOcean-Style Planner
            </div>
            <h1 className="font-display text-5xl font-extrabold mb-4">
              Build Your <span className="grad-text">Skill Development</span> Plan
            </h1>
            <p className="text-muted max-w-xl mx-auto">
              Enter your current skills and target goal. Get a personalized week-by-week learning roadmap with curated courses, daily tasks, and milestones.
            </p>
          </motion.div>
        </div>

        {/* ── Input Form ──────────────────────────────────────────────── */}
        {!plan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-2xl mx-auto glass rounded-3xl p-8 mb-12"
          >
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-3">Your Current Skills</label>
                <SkillInput skills={skills} onChange={setSkills} />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Target Goal</label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Become a full-stack developer and launch a SaaS product..."
                  rows={3}
                  className="input-field resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted font-medium mb-2">Experience Level</label>
                  <select className="select-field" value={level} onChange={(e) => setLevel(e.target.value)}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted font-medium mb-2">Daily Learning Time</label>
                  <select className="select-field" value={timePerDay} onChange={(e) => setTimePerDay(e.target.value)}>
                    <option value="1 hour">1 hour/day</option>
                    <option value="2 hours">2 hours/day</option>
                    <option value="3 hours">3 hours/day</option>
                    <option value="4+ hours">4+ hours/day</option>
                  </select>
                </div>
              </div>

              {loading && (
                <div className="flex flex-col items-center gap-3 py-2">
                  <LoadingDots />
                  <p className="text-sm text-muted">{loadMsg}</p>
                </div>
              )}

              <Button fullWidth size="lg" loading={loading} onClick={generatePlan} className="font-display">
                ✦ Generate My Skill Development Plan
              </Button>
            </div>
          </motion.div>
        )}

        {/* ── Plan Output ──────────────────────────────────────────────── */}
        <AnimatePresence>
          {plan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Plan header */}
              <div className="glass rounded-3xl p-8 mb-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div>
                    <div className="text-xs text-accent font-bold uppercase tracking-widest mb-2">Your Plan</div>
                    <h2 className="font-display text-3xl font-extrabold mb-2">{plan.targetGoal}</h2>
                    <p className="text-muted text-sm max-w-2xl">{plan.summary}</p>
                  </div>
                  <Button variant="secondary" onClick={() => setPlan(null)}>
                    ← New Plan
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Duration',         value: plan.totalDuration,            color: '#6c63ff' },
                    { label: 'Est. Salary Boost', value: plan.estimatedSalaryIncrease, color: '#43e8b0' },
                    { label: 'Skill Gaps',        value: plan.gapAnalysis?.criticalGaps?.length || 0,  color: '#ffd166' },
                    { label: 'Weekly Sessions',   value: plan.weeklyPlan?.length || 0, color: '#ff6584' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-surface rounded-xl p-3 text-center">
                      <div className="font-display font-bold text-lg" style={{ color }}>{value}</div>
                      <div className="text-xs text-muted mt-0.5 uppercase tracking-wide">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Progress tracker */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold">Overall Progress</span>
                    <span className="font-bold text-accent3">{doneCount}/{totalTasks} tasks · {progress}%</span>
                  </div>
                  <ProgressBar value={progress} color="linear-gradient(135deg,#6c63ff,#43e8b0)" height={8} />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 p-1 bg-surface rounded-2xl mb-6 overflow-x-auto">
                {TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`flex-1 min-w-max px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === t ? 'grad-bg text-white' : 'text-muted hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* OVERVIEW TAB */}
              {activeTab === 'Overview' && (
                <motion.div key="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="glass rounded-2xl p-6">
                    <h3 className="font-display font-bold text-lg mb-4">🎯 Key Outcomes</h3>
                    <ul className="space-y-2">
                      {(plan.keyOutcomes || []).map((o, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted">
                          <span className="text-accent3 mt-0.5 shrink-0">✓</span> {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass rounded-2xl p-6">
                    <h3 className="font-display font-bold text-lg mb-4">🚀 Career Paths Unlocked</h3>
                    <div className="flex flex-wrap gap-2">
                      {(plan.careerPaths || []).map((p) => (
                        <span key={p} className="text-sm px-3 py-1.5 rounded-lg"
                          style={{ background: 'rgba(108,99,255,0.15)', color: '#a89cff', border: '1px solid rgba(108,99,255,0.25)' }}>
                          {p}
                        </span>
                      ))}
                    </div>
                    {plan.strengthAreas?.length > 0 && (
                      <div className="mt-4">
                        <div className="text-sm font-semibold text-accent3 mb-2">Your Strengths</div>
                        <div className="flex flex-wrap gap-2">
                          {plan.strengthAreas.map((s) => (
                            <span key={s} className="text-xs px-2.5 py-1 rounded-lg"
                              style={{ background: 'rgba(67,232,176,0.1)', color: '#43e8b0', border: '1px solid rgba(67,232,176,0.2)' }}>
                              ✓ {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* WEEKLY PLAN TAB */}
              {activeTab === 'Weekly Plan' && (
                <motion.div key="wk" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="space-y-5">
                  {(plan.weeklyPlan || []).map((week, wIdx) => {
                    const weekDone  = week.dailyTasks.filter((_, ti) => completedTasks.has(`${wIdx}-${ti}`)).length;
                    const weekPct   = week.dailyTasks.length > 0 ? Math.round((weekDone / week.dailyTasks.length) * 100) : 0;

                    return (
                      <motion.div
                        key={wIdx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: wIdx * 0.05 }}
                        className="glass rounded-2xl overflow-hidden"
                      >
                        {/* Week header */}
                        <div className="p-5 border-b border-glass flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="timeline-dot grad-bg text-white shrink-0">
                              {week.week}
                            </div>
                            <div>
                              <div className="text-xs text-muted uppercase tracking-widest font-bold mb-0.5">
                                Week {week.week}
                              </div>
                              <div className="font-display font-bold text-lg">{week.title}</div>
                              <div className="text-sm text-muted mt-0.5">{week.focus}</div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold text-accent3">{weekPct}%</div>
                            <div className="w-20 mt-1">
                              <ProgressBar value={weekPct} color="#43e8b0" height={4} />
                            </div>
                          </div>
                        </div>

                        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Daily tasks */}
                          <div>
                            <div className="text-sm font-semibold mb-3">📅 Daily Tasks</div>
                            <ul className="space-y-2">
                              {week.dailyTasks.map((task, tIdx) => {
                                const key  = `${wIdx}-${tIdx}`;
                                const done = completedTasks.has(key);
                                return (
                                  <li
                                    key={tIdx}
                                    onClick={() => toggleTask(wIdx, tIdx)}
                                    className="flex items-start gap-2.5 cursor-pointer group/t"
                                  >
                                    <div
                                      className="w-4 h-4 rounded shrink-0 mt-0.5 flex items-center justify-center border transition-all"
                                      style={{
                                        borderColor: done ? '#43e8b0' : 'rgba(255,255,255,0.2)',
                                        background:  done ? '#43e8b0' : 'transparent',
                                      }}
                                    >
                                      {done && (
                                        <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                                          <path d="M1 3l2 2 4-4" stroke="#050810" strokeWidth="1.5" strokeLinecap="round"/>
                                        </svg>
                                      )}
                                    </div>
                                    <span className={`text-xs leading-relaxed transition-colors ${done ? 'line-through text-muted' : 'text-dark-50 group-hover/t:text-white'}`}>
                                      {task}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>

                          {/* Milestone + resources */}
                          <div>
                            {week.milestone && (
                              <div className="mb-4 p-3 rounded-xl"
                                style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)' }}>
                                <div className="text-xs font-bold text-brand-300 mb-1">🏆 Week Milestone</div>
                                <div className="text-sm text-muted">{week.milestone}</div>
                              </div>
                            )}

                            {week.resources?.length > 0 && (
                              <div>
                                <div className="text-sm font-semibold mb-2">📚 Resources</div>
                                <div className="space-y-2">
                                  {week.resources.map((r, ri) => (
                                    <a
                                      key={ri}
                                      href={r.url || '#'}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2.5 text-xs text-muted hover:text-white transition-colors group/r"
                                    >
                                      <span className="w-6 h-6 rounded flex items-center justify-center shrink-0 text-[11px]"
                                        style={{ background: 'rgba(108,99,255,0.15)', color: '#a89cff' }}>
                                        {r.isFree ? '🆓' : '💳'}
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        <div className="truncate group-hover/r:text-white">{r.title}</div>
                                        <div className="text-[10px] text-muted">{r.platform} · {r.duration}</div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}

              {/* SKILL GAPS TAB */}
              {activeTab === 'Skill Gaps' && (
                <motion.div key="sg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="glass rounded-2xl p-6">
                  <SkillGapAnalyzer
                    skillGaps={plan.gapAnalysis?.criticalGaps || []}
                    strengthAreas={plan.strengthAreas || []}
                  />
                </motion.div>
              )}

              {/* COURSES TAB */}
              {activeTab === 'Courses' && (
                <motion.div key="cr" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(plan.courses || []).map((course, ci) => (
                        <motion.a
                          key={`course-${ci}`}
                          href={course.url || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="glass rounded-xl p-5 flex items-start gap-4 hover:border-brand-500/40 transition-all group"
                        >
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                            style={{ background: 'rgba(108,99,255,0.15)' }}>
                            {course.isFree ? '🆓' : '📖'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm group-hover:text-brand-300 transition-colors truncate">
                              {course.title}
                            </div>
                            <div className="text-xs text-muted mt-1 flex items-center gap-2">
                              <span>{course.platform}</span>
                              <span>·</span>
                              <span>{course.duration}</span>
                              <span>·</span>
                              <span className={course.isFree ? 'text-accent3' : 'text-accent4'}>
                                {course.isFree ? 'Free' : 'Paid'}
                              </span>
                            </div>
                            <div className="text-xs mt-1" style={{ color: '#a89cff' }}>
                              Priority: {course.priority || 'Medium'}
                            </div>
                          </div>
                        </motion.a>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
