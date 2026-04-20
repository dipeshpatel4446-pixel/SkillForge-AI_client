import Head from 'next/head';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import SkillInput from '../components/features/SkillInput';
import Button from '../components/ui/Button';
import { LoadingDots } from '../components/ui/Card';
import { useIdeas } from '../hooks/useIdeas';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const STATS = [
  { num: '12K+', label: 'Ideas Generated' },
  { num: '94%',  label: 'Accuracy Rate'   },
  { num: '850+', label: 'Skill Combos'    },
  { num: '3.2x', label: 'Avg. ROI Boost'  },
];

const TESTIMONIALS = [
  { name: 'Arjun M.', role: 'React Dev → SaaS Founder', text: 'Generated 6 hyper-specific ideas in 30 seconds. Launched my micro-SaaS in 3 weeks, now at $4K MRR.', avatar: 'AM' },
  { name: 'Sarah K.', role: 'Designer → Agency Owner',  text: 'The roadmap feature is insane. I had my first client within 10 days of following the Day 1–7 plan.', avatar: 'SK' },
  { name: 'Dev P.',   role: 'ML Engineer → AI Consultant', text: 'Every idea was tailored to my exact skill stack. Not generic at all. This is the tool I needed at 22.', avatar: 'DP' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Enter Your Skills', desc: 'Add what you know — tech, design, marketing, writing, anything. Our AI understands all skill domains.' },
  { step: '02', title: 'AI + Market Analysis', desc: 'Our engine combines GPT-4 with live market data to score each idea on demand, competition, and profitability.' },
  { step: '03', title: 'Get Your Roadmap',    desc: 'Each idea comes with a 3-phase execution plan, competitor analysis, tools, and an AI mentor to guide you.' },
];

export default function HomePage() {
  const router = useRouter();
  const { generate, loading } = useIdeas();
  const { user, isAuthenticated } = useAuth();

  const [skills, setSkills]         = useState([]);
  const [experience, setExperience] = useState('intermediate');
  const [budget, setBudget]         = useState('low');
  const [timeAvail, setTimeAvail]   = useState('parttime');
  const [loadMsg, setLoadMsg]       = useState('');

  const LOAD_MSGS = [
    'Scanning market demand signals...',
    'Analyzing skill combinations...',
    'Mapping competition landscape...',
    'Calculating earning potential...',
    'Generating personalized roadmaps...',
    'Finalizing your idea portfolio...',
  ];

  const handleGenerate = async () => {
    if (!isAuthenticated) {
      toast.error('Please login first to generate personalized ideas');
      router.push('/login');
      return;
    }
    if (skills.length === 0) return;

    let msgIdx = 0;
    setLoadMsg(LOAD_MSGS[0]);
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % LOAD_MSGS.length;
      setLoadMsg(LOAD_MSGS[msgIdx]);
    }, 1800);

    const result = await generate({
      skills,
      experienceLevel: experience,
      budget,
      timeAvailability: timeAvail,
    });

    clearInterval(interval);

    if (result?.ideas) {
      // Store in sessionStorage for results page
      sessionStorage.setItem('sf_ideas', JSON.stringify(result.ideas));
      sessionStorage.setItem('sf_market', JSON.stringify(result.marketInsights || {}));
      sessionStorage.setItem('sf_skills', JSON.stringify(skills));
      router.push('/results');
    }
  };

  return (
    <>
      <Head>
        <title>SkillForge — Turn Skills into Startups with AI</title>
      </Head>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center grid-bg">
        <div className="max-w-7xl mx-auto px-6 py-24 w-full">
          <div className="max-w-4xl mx-auto text-center">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-500/30 text-sm font-medium text-brand-300 mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-accent3 animate-pulse" />
              AI-Powered Startup Intelligence Engine · 2025
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-display font-extrabold mb-6"
            >
              Turn Your Skills Into<br />
              <span className="grad-text">Profitable Ventures</span><br />
              with <span className="grad-text-teal">AI Precision</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-muted max-w-xl mx-auto mb-10 font-light"
            >
              Enter what you know → get personalized startup ideas, freelance opportunities, and step-by-step execution roadmaps backed by real market data.
            </motion.p>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="flex flex-wrap justify-center gap-8 mb-12"
            >
              {STATS.map(({ num, label }) => (
                <div key={label} className="text-center">
                  <div className="font-display font-extrabold text-2xl grad-text">{num}</div>
                  <div className="text-xs text-muted mt-0.5">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── INPUT CARD ──────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="max-w-3xl mx-auto glass rounded-3xl p-8 shadow-brand"
          >
            <div className="text-xs font-bold uppercase tracking-widest text-accent mb-2">
              Skill Intelligence Engine
            </div>
            <h2 className="font-display text-2xl font-bold mb-6">What are you good at?</h2>

            <SkillInput skills={skills} onChange={setSkills} />

            {/* Config row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div>
                <label className="block text-xs text-muted font-medium mb-2">Experience Level</label>
                <select className="select-field" value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option value="beginner">Beginner (0–1 yr)</option>
                  <option value="intermediate">Intermediate (1–3 yr)</option>
                  <option value="advanced">Advanced (3–5 yr)</option>
                  <option value="expert">Expert (5+ yr)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted font-medium mb-2">Monthly Budget</label>
                <select className="select-field" value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="zero">$0 — Bootstrap</option>
                  <option value="low">$100–$500</option>
                  <option value="medium">$500–$2,000</option>
                  <option value="high">$2,000–$10,000</option>
                  <option value="enterprise">$10,000+</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted font-medium mb-2">Weekly Time</label>
                <select className="select-field" value={timeAvail} onChange={(e) => setTimeAvail(e.target.value)}>
                  <option value="minimal">1–5 hours</option>
                  <option value="parttime">5–20 hours</option>
                  <option value="fulltime">20–40 hours</option>
                  <option value="dedicated">40+ hours</option>
                </select>
              </div>
            </div>

            {/* Loading state */}
            {loading && (
              <div className="mt-6 flex flex-col items-center gap-3 py-2">
                <LoadingDots />
                <p className="text-sm text-muted">{loadMsg}</p>
              </div>
            )}

            <Button
              fullWidth
              size="lg"
              onClick={handleGenerate}
              loading={loading}
              disabled={skills.length === 0}
              className="mt-6 font-display tracking-wide"
            >
              ✦ Generate My Personalized Ideas
            </Button>

            {skills.length === 0 && (
              <p className="text-center text-xs text-muted mt-3">Add at least one skill to get started</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="text-xs font-bold uppercase tracking-widest text-accent mb-3">Process</div>
          <h2 className="font-display text-4xl font-extrabold">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="glass rounded-2xl p-8 relative overflow-hidden"
            >
              <div className="font-display font-extrabold text-5xl text-brand-500/20 absolute top-4 right-6 select-none">
                {step}
              </div>
              <div className="w-10 h-10 rounded-xl grad-bg flex items-center justify-center text-white font-bold text-sm mb-5">
                {['🎯','🧠','🗺️'][i]}
              </div>
              <h3 className="font-display font-bold text-xl mb-3">{title}</h3>
              <p className="text-muted text-sm leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="text-xs font-bold uppercase tracking-widest text-accent mb-3">Social Proof</div>
          <h2 className="font-display text-4xl font-extrabold">Builders Who Launched</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ name, role, text, avatar }, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl grad-bg flex items-center justify-center text-white text-sm font-bold">
                  {avatar}
                </div>
                <div>
                  <div className="font-semibold text-sm">{name}</div>
                  <div className="text-xs text-accent3">{role}</div>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {[...Array(5)].map((_, j) => (
                  <span key={j} className="text-amber-400 text-sm">★</span>
                ))}
              </div>
              <p className="text-sm text-muted leading-relaxed">"{text}"</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ──────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto glass rounded-3xl p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10 rounded-3xl"
            style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6584)' }} />
          <h2 className="font-display text-4xl font-extrabold mb-4 relative z-10">
            Your Next Venture Starts Here
          </h2>
          <p className="text-muted mb-8 relative z-10">
            Join 12,000+ builders who turned their skills into income streams.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
            <Button size="lg" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              ✦ Generate Ideas Free
            </Button>
            <Button size="lg" variant="secondary" onClick={() => router.push('/skill-plan')}>
              📚 Build Skill Plan
            </Button>
          </div>
        </motion.div>
      </section>
    </>
  );
}
